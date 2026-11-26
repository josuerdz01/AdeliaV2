import express from 'express';
import type {Request,Response,NextFunction} from 'express';
import {createServer} from 'node:http';
import {randomUUID,scryptSync,timingSafeEqual,randomBytes} from 'node:crypto';
import {WebSocketServer,WebSocket} from 'ws';
import {z} from 'zod';
import {openStore,createUser,getProfile,updateProfile,sessionFor,newSession,getProgress,hash} from './store';
import {analyzeOnboarding,onboardingSchema,AiAnalysisError} from './ai';
import {reviewReasoning} from './reasoning';
import {accessibilitySchema} from './accessibility';
import {buildLearningPath} from '../shared/accessibility';
import {discoveryPage} from '../shared/discovery';
import type {DiscoveryActivity} from '../shared/discovery';
import {naturalSpeech,SpeechError} from './speech';
import type {SpeechConnector} from './speech';
import {createClassroom,demoClassroom,getClassroom,code} from './classrooms';
import {LESSONS,lessonById,transferFor} from '../shared/content';
import type {ProjectionState,Profile} from '../shared/types';
type UserRequest=Request&{userId:string};
type InternalProjection={lessonIds:string[];index:number;revealed:boolean;phase:ProjectionState['phase'];title:string;scores:{id:string;alias:string;points:number}[];actions:string[]};
export function publicProjection(roomCode:string,state:InternalProjection):ProjectionState{
 const lesson=lessonById(state.lessonIds[state.index])!;
 return {code:roomCode,title:state.title,questionIndex:state.index,revealed:state.revealed,phase:state.phase,question:{title:lesson.question,options:lesson.options,image:lesson.image,category:lesson.category,...(state.revealed?{answer:lesson.correct,explanation:lesson.why}:{})},participants:state.scores.length,total:state.lessonIds.length,scores:state.scores.map(({alias,points})=>({alias,points}))};
}
export function createApplication(options:{dbPath?:string;apiKey?:string;model?:string;speechModel?:string;speechVoice?:string;speechConnector?:SpeechConnector;fetcher?:typeof fetch;secureCookies?:boolean}={}){
 const db=openStore(options.dbPath??'.local/adelia.sqlite');const app=express();const server=createServer(app);const wss=new WebSocketServer({noServer:true,maxPayload:4096});
 const rooms=new Map<string,Set<WebSocket>>();const parseCookie=(req:Request)=>{const value=req.headers.cookie?.split(';').map(v=>v.trim()).find(v=>v.startsWith('adelia_session='))?.slice(15);return value??'';};
 const setCookie=(res:Response,token:string)=>res.setHeader('Set-Cookie',`adelia_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=7776000${options.secureCookies?'; Secure':''}`);
 app.disable('x-powered-by');app.use(express.json({limit:'16kb'}));
 const limits=new Map<string,{count:number;until:number}>();
 app.use('/api',(req,res,next)=>{if(req.method!=='POST'||!['/auth/login','/auth/register','/onboarding','/attempts'].includes(req.path)){next();return;}const now=Date.now();for(const [k,v]of limits)if(v.until<now)limits.delete(k);const key=`${req.ip}:${req.path}`,limit=req.path==='/onboarding'?80:req.path==='/attempts'?60:12;const bucket=limits.get(key)??{count:0,until:now+300000};bucket.count++;limits.set(key,bucket);if(bucket.count>limit){res.setHeader('Retry-After','300');res.status(429).json({error:'Hagamos una pausa breve antes de volver a intentarlo.'});return;}next();});
 app.use((req,res,next)=>{res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','same-origin');res.setHeader('X-Frame-Options','SAMEORIGIN');if(req.path.startsWith('/api/'))res.setHeader('Cache-Control','no-store');next();});
 app.get('/api/health',(_req,res)=>res.json({ok:true,aiAvailable:!!options.apiKey,runtime:'node'}));
 // Invitados y cuentas usan la misma sesión de servidor: nunca se confía en un userId enviado por el navegador.
 app.use('/api',(req,res,next)=>{
  if(!['GET','HEAD','OPTIONS'].includes(req.method)){const origin=req.headers.origin;if(origin&&new URL(origin).host!==req.headers.host){res.status(403).json({error:'Esta solicitud no pertenece a ADELia.'});return;}}
  let userId=sessionFor(db,parseCookie(req));if(!userId){if(req.path!=='/bootstrap'){res.status(401).json({error:'Abre ADELia para recuperar tu sesión.'});return;}userId=createUser(db).id;setCookie(res,newSession(db,userId));}
  (req as UserRequest).userId=userId;next();
 });
 const route=(fn:(req:UserRequest,res:Response)=>unknown)=>async(req:Request,res:Response,next:NextFunction)=>{try{await fn(req as UserRequest,res);}catch(e){next(e);}};
 const speechCache=new Map<string,Buffer>(),speaking=new Set<string>();let cachedBytes=0;
 const speechUsage=new Map<string,{characters:number;requests:number;until:number}>();
 app.post('/api/speech',route(async(req,res)=>{
  const {text}=z.object({text:z.string().trim().min(1).max(3500)}).parse(req.body);
  if(!options.apiKey){res.status(503).json({error:'La voz de OpenAI no está disponible. Puedes usar la voz del dispositivo.'});return;}
  const cacheKey=hash(`${req.userId}:${options.speechModel}:${options.speechVoice}:${text}`);const cached=speechCache.get(cacheKey);
  if(cached){res.type('audio/wav').send(cached);return;}
  const now=Date.now();for(const [key,value]of speechUsage)if(value.until<now)speechUsage.delete(key);
  const usage=speechUsage.get(req.userId)??{characters:0,requests:0,until:now+300000};
  if(usage.requests>=30||usage.characters+text.length>20000||speaking.has(req.userId)||speaking.size>=4){res.setHeader('Retry-After','30');res.status(429).json({error:'La voz necesita una pausa breve. Puedes usar la voz del dispositivo.'});return;}
  usage.requests++;usage.characters+=text.length;speechUsage.set(req.userId,usage);speaking.add(req.userId);
  const controller=new AbortController();const cancel=()=>controller.abort();res.on('close',cancel);
  try{
   const audio=await naturalSpeech(text,options.apiKey,{model:options.speechModel,voice:options.speechVoice,connect:options.speechConnector,signal:controller.signal,userId:req.userId});
   while(cachedBytes+audio.length>24*1024*1024&&speechCache.size){const oldest=speechCache.keys().next().value!;cachedBytes-=speechCache.get(oldest)!.length;speechCache.delete(oldest);}
   speechCache.set(cacheKey,audio);cachedBytes+=audio.length;
   if(!res.destroyed)res.type('audio/wav').send(audio);
  }catch(error){usage.characters=Math.max(0,usage.characters-text.length);if(!controller.signal.aborted)throw error;}
  finally{res.off('close',cancel);speaking.delete(req.userId);}
 }));
 app.get('/api/discover',route((req,res)=>{
  const query=z.object({topic:z.string().max(60).default(''),previous:z.string().max(300).default('')}).parse(req.query);
  const activity=db.prepare('SELECT lesson_id AS lessonId,views,opens,last_seen AS lastSeen FROM discovery_activity WHERE user_id=?').all(req.userId) as DiscoveryActivity[];
  res.json(discoveryPage(getProfile(db,req.userId),getProgress(db,req.userId),activity,randomUUID(),query.topic,query.previous.split(',').filter(Boolean)));
 }));
 app.post('/api/discover/events',route((req,res)=>{
  const data=z.object({batchId:z.uuid(),lessonId:z.string().refine(id=>!!lessonById(id)),kind:z.enum(['view','open'])}).parse(req.body);const time=new Date().toISOString();
  const inserted=db.prepare('INSERT OR IGNORE INTO discovery_events VALUES (?,?,?,?,?)').run(req.userId,data.batchId,data.lessonId,data.kind,time);
  if(inserted.changes){db.prepare('INSERT INTO discovery_activity VALUES (?,?,?,?,?) ON CONFLICT(user_id,lesson_id) DO UPDATE SET views=views+excluded.views,opens=opens+excluded.opens,last_seen=excluded.last_seen').run(req.userId,data.lessonId,data.kind==='view'?1:0,data.kind==='open'?1:0,time);db.prepare('DELETE FROM discovery_events WHERE user_id=? AND rowid NOT IN (SELECT rowid FROM discovery_events WHERE user_id=? ORDER BY rowid DESC LIMIT 200)').run(req.userId,req.userId);}
  res.status(204).end();
 }));
 app.get('/api/bootstrap',route((req,res)=>{const enrollment=db.prepare('SELECT c.code FROM classes c JOIN enrollments e ON e.class_id=c.id WHERE e.user_id=? AND c.is_demo=0 LIMIT 1').get(req.userId) as {code:string}|undefined;res.json({profile:getProfile(db,req.userId),progress:getProgress(db,req.userId),aiAvailable:!!options.apiKey,classCode:enrollment?.code??null});}));
 app.patch('/api/profile',route((req,res)=>{const data=z.object({alias:z.string().trim().min(1).max(35).optional(),textScale:z.number().min(0.9).max(1.6).optional(),accessibility:accessibilitySchema.optional()}).parse(req.body);const p={...getProfile(db,req.userId),...data};if(data.accessibility&&p.assessment?.observed){const learningPath=buildLearningPath(p.accessibility,p.assessment.observed.mathCorrect,p.assessment.observed.readingCorrect);p.assessment={...p.assessment,learningPath,nextLesson:learningPath[0].lessonId,explanation:learningPath[0].support};}updateProfile(db,p);res.json(p);}));
 app.post('/api/onboarding',route(async(req,res)=>{
  const data=onboardingSchema.parse(req.body);data.accessibility??=getProfile(db,req.userId).accessibility;if(!options.apiKey){res.status(503).json({error:'El análisis con OpenAI todavía no está disponible. Puedes reintentar o continuar explorando.',code:'AI_UNAVAILABLE'});return;}
  const day=new Date().toISOString().slice(0,10);const usage=db.prepare('SELECT count FROM usage WHERE user_id=? AND day=?').get(req.userId,day) as {count:number}|undefined;if((usage?.count??0)>=12){res.status(429).json({error:'Ya realizaste los análisis disponibles hoy. Tu ruta anterior sigue guardada.'});return;}
  // Reservar antes de esperar evita sobrepasar el límite con solicitudes simultáneas.
  // Un fallo del servicio libera la reserva para que el estudiante pueda reintentar.
  db.prepare('INSERT INTO usage VALUES (?,?,1) ON CONFLICT(user_id,day) DO UPDATE SET count=count+1').run(req.userId,day);
  let assessment:Awaited<ReturnType<typeof analyzeOnboarding>>;
  try{assessment=await analyzeOnboarding(data,options.apiKey,options.model,options.fetcher);}catch(error){db.prepare('UPDATE usage SET count=MAX(0,count-1) WHERE user_id=? AND day=?').run(req.userId,day);throw error;}
  const profile:Profile={...getProfile(db,req.userId),alias:data.alias,stage:data.stage,interests:data.interests,preference:data.preference,readingEnjoyment:data.readingEnjoyment,readingConfidence:data.readingConfidence,accessibility:data.accessibility,onboarded:true,assessment};updateProfile(db,profile);res.json({profile,assessment});
 }));
 app.post('/api/onboarding/skip',route((req,res)=>{const data=z.object({alias:z.string().trim().min(1).max(35),stage:z.string().max(50),interests:z.array(z.string().max(40)).max(9),accessibility:accessibilitySchema.optional()}).parse(req.body);const profile={...getProfile(db,req.userId),...data,accessibility:data.accessibility??getProfile(db,req.userId).accessibility,onboarded:true};updateProfile(db,profile);res.json({profile});}));
 app.post('/api/attempts',route(async(req,res)=>{
  const data=z.object({lessonId:z.string(),answer:z.number().int().min(0).max(3),explanation:z.string().trim().min(1,'Cuéntanos cómo llegaste a tu idea.').max(1500),hints:z.number().int().min(0).max(4),clientId:z.string().min(8).max(100),phase:z.enum(['practice','transfer']).default('practice')}).parse(req.body);const lesson=lessonById(data.lessonId);if(!lesson){res.status(404).json({error:'No encontramos esa lección.'});return;}
  const transfer=transferFor(lesson.id);if(transfer&&data.phase==='transfer'&&!db.prepare('SELECT id FROM attempts WHERE user_id=? AND lesson_id=? AND correct=1 LIMIT 1').get(req.userId,lesson.id)){res.status(400).json({error:'Primero completa la exploración del laboratorio.'});return;}
  const exercise=transfer&&data.phase==='transfer'?transfer:lesson;const correct=data.answer===exercise.correct;const completed=correct&&(!transfer||data.phase==='transfer');db.prepare('INSERT INTO attempts VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(user_id,client_id) DO NOTHING').run(randomUUID(),req.userId,lesson.id,lesson.skill,correct?1:0,data.hints,data.explanation,completed?1:0,new Date().toISOString(),data.clientId);
  const reasoning=correct?await reviewReasoning(exercise,data.explanation,options.apiKey,options.model,options.fetcher):null;
  res.json({correct,completed,reasoning,feedback:correct?exercise.why:'Revisa qué representa cada opción. Puedes pedir una pista y volver a intentarlo.',progress:getProgress(db,req.userId)});
 }));
 app.put('/api/saved/:lessonId',route((req,res)=>{if(!lessonById(String(req.params.lessonId))){res.status(404).json({error:'No encontramos esa lección.'});return;}const saved=z.boolean().parse(req.body.saved);if(saved)db.prepare('INSERT OR IGNORE INTO saved VALUES (?,?)').run(req.userId,String(req.params.lessonId));else db.prepare('DELETE FROM saved WHERE user_id=? AND lesson_id=?').run(req.userId,String(req.params.lessonId));res.json({progress:getProgress(db,req.userId)});}));
 app.post('/api/auth/register',route((req,res)=>{const data=z.object({email:z.email().max(200),password:z.string().min(10).max(200),alias:z.string().trim().min(1).max(35)}).parse(req.body);const email=data.email.toLowerCase();if(db.prepare('SELECT id FROM users WHERE email=?').get(email)){res.status(409).json({error:'Ya existe una cuenta con ese correo. Puedes iniciar sesión.'});return;}const salt=randomBytes(16).toString('hex');const password=`${salt}:${scryptSync(data.password,salt,64).toString('hex')}`;db.prepare('UPDATE users SET email=?,password_hash=?,alias=? WHERE id=?').run(email,password,data.alias,req.userId);res.json({profile:getProfile(db,req.userId)});}));
 app.post('/api/auth/login',route((req,res)=>{const data=z.object({email:z.email().max(200),password:z.string().min(1).max(200)}).parse(req.body);const row=db.prepare('SELECT id,password_hash FROM users WHERE email=?').get(data.email.toLowerCase()) as {id:string;password_hash:string}|undefined;const salt=row?.password_hash?.split(':')[0]??'invalid-account-salt';const computed=scryptSync(data.password,salt,64);const expected=Buffer.from(row?.password_hash?.split(':')[1]??'00'.repeat(64),'hex');if(!row||expected.length!==computed.length||!timingSafeEqual(expected,computed)){res.status(401).json({error:'Revisa el correo y la contraseña.'});return;}db.prepare('DELETE FROM sessions WHERE token_hash=?').run(hash(parseCookie(req)));setCookie(res,newSession(db,row.id));res.json({profile:getProfile(db,row.id),progress:getProgress(db,row.id)});}));
 app.post('/api/auth/logout',route((req,res)=>{db.prepare('DELETE FROM sessions WHERE token_hash=?').run(hash(parseCookie(req)));const profile=createUser(db);setCookie(res,newSession(db,profile.id));res.json({profile,progress:getProgress(db,profile.id)});}));
 app.get('/api/classrooms',route((req,res)=>{const rows=db.prepare('SELECT id,name,code,is_demo FROM classes WHERE owner_id=? ORDER BY is_demo,name').all(req.userId);res.json({classrooms:rows});}));
 app.post('/api/classrooms',route((req,res)=>{const {name}=z.object({name:z.string().trim().min(2).max(80)}).parse(req.body);const id=createClassroom(db,req.userId,name);res.status(201).json(getClassroom(db,id,req.userId));}));
 app.post('/api/classrooms/demo',route((req,res)=>res.json(getClassroom(db,demoClassroom(db,req.userId),req.userId))));
 app.get('/api/classrooms/:id',route((req,res)=>{const group=getClassroom(db,String(req.params.id),req.userId);if(!group){res.status(404).json({error:'No encontramos ese grupo en tu aula.'});return;}res.json(group);}));
 app.post('/api/classrooms/join',route((req,res)=>{const {classCode}=z.object({classCode:z.string().trim().min(6).max(6)}).parse(req.body);const group=db.prepare('SELECT id,name,owner_id FROM classes WHERE code=? AND is_demo=0').get(classCode.toUpperCase()) as {id:string;name:string;owner_id:string}|undefined;if(!group){res.status(404).json({error:'Revisa el código de seis caracteres que te compartió tu profesor.'});return;}if(group.owner_id===req.userId){res.status(400).json({error:'Ese grupo es tuyo. Puedes administrarlo desde ADELia Aula.'});return;}db.prepare('INSERT OR IGNORE INTO enrollments VALUES (?,?)').run(group.id,req.userId);res.json({classCode:classCode.toUpperCase(),name:group.name});}));
 const projectionRow=(room:string)=>db.prepare('SELECT * FROM projections WHERE code=?').get(room.toUpperCase()) as {code:string;owner_id:string;class_id:string;state:string}|undefined;
 const broadcast=(room:string,state:ProjectionState)=>{for(const client of rooms.get(room)??[])if(client.readyState===WebSocket.OPEN)client.send(JSON.stringify(state));};
 app.post('/api/projections',route((req,res)=>{const data=z.object({classroomId:z.string(),lessonIds:z.array(z.string()).min(1).max(10),title:z.string().max(80)}).parse(req.body);const group=getClassroom(db,data.classroomId,req.userId);if(!group){res.status(404).json({error:'No encontramos tu grupo.'});return;}if(data.lessonIds.some(id=>!lessonById(id))){res.status(400).json({error:'Una de las lecciones ya no está disponible.'});return;}const room=code();const state:InternalProjection={lessonIds:data.lessonIds,index:0,revealed:false,phase:'question',title:data.title||group.name,scores:group.students.map(s=>({id:s.id,alias:s.alias,points:0})),actions:[]};db.prepare('INSERT INTO projections VALUES (?,?,?,?,?)').run(room,req.userId,group.id,JSON.stringify(state),new Date().toISOString());res.status(201).json({projection:publicProjection(room,state),studentIds:state.scores.map(s=>({id:s.id,alias:s.alias}))});}));
 // La pantalla de proyección recibe solo el estado público. La respuesta se incorpora después de revelarla.
 app.get('/api/projections/:code',route((req,res)=>{const row=projectionRow(String(req.params.code));if(!row){res.status(404).json({error:'No encontramos esa presentación.'});return;}res.json(publicProjection(row.code,JSON.parse(row.state)));}));
 app.get('/api/projections/:code/control',route((req,res)=>{const row=projectionRow(String(req.params.code));if(!row||row.owner_id!==req.userId){res.status(403).json({error:'Esta presentación pertenece a otra sesión docente.'});return;}const state=JSON.parse(row.state) as InternalProjection;res.json({projection:publicProjection(row.code,state),studentIds:state.scores.map(s=>({id:s.id,alias:s.alias})),privateAnswer:lessonById(state.lessonIds[state.index])!.correct});}));
 app.post('/api/projections/:code',route((req,res)=>{const data=z.object({action:z.enum(['reveal','hide','next','previous','discuss','finish','score','reset']),studentId:z.string().optional(),points:z.union([z.literal(0),z.literal(50),z.literal(100)]).optional(),actionId:z.string().max(100).optional()}).parse(req.body);const row=projectionRow(String(req.params.code));if(!row||row.owner_id!==req.userId){res.status(403).json({error:'Solo quien abrió la dinámica puede controlarla.'});return;}const state=JSON.parse(row.state) as InternalProjection;
  if(data.action==='reveal'){state.revealed=true;state.phase='answer';}if(data.action==='hide'){state.revealed=false;state.phase='question';}if(data.action==='discuss'){state.phase='discussion';state.revealed=false;}if(data.action==='finish')state.phase='finished';
  if(data.action==='next'||data.action==='previous'){if(data.action==='next'&&state.index===state.lessonIds.length-1)state.phase='finished';else {state.index=Math.max(0,Math.min(state.lessonIds.length-1,state.index+(data.action==='next'?1:-1)));state.phase='question';state.revealed=false;}}
  if(data.action==='score'){const student=state.scores.find(s=>s.id===data.studentId);if(!student||!data.actionId){res.status(400).json({error:'Selecciona un participante.'});return;}if(!state.actions.includes(data.actionId)){student.points+=data.points??0;state.actions.push(data.actionId);}}
  if(data.action==='reset'){state.index=0;state.phase='question';state.revealed=false;state.actions=[];for(const s of state.scores)s.points=0;}
  db.prepare('UPDATE projections SET state=?,updated_at=? WHERE code=?').run(JSON.stringify(state),new Date().toISOString(),row.code);const result=publicProjection(row.code,state);broadcast(row.code,result);res.json(result);
 }));
 server.on('upgrade',(request,socket,head)=>{const match=request.url?.match(/^\/ws\/projection\/([A-Z0-9]{6})$/i);if(!match){if(request.url?.startsWith('/ws/projection/'))socket.destroy();return;}const origin=request.headers.origin;if(origin&&new URL(origin).host!==request.headers.host){socket.destroy();return;}const row=projectionRow(match[1]);if(!row){socket.destroy();return;}wss.handleUpgrade(request,socket,head,ws=>{const set=rooms.get(row.code)??new Set<WebSocket>();set.add(ws);rooms.set(row.code,set);ws.send(JSON.stringify(publicProjection(row.code,JSON.parse(row.state))));ws.on('close',()=>{set.delete(ws);if(!set.size)rooms.delete(row.code);});ws.on('error',()=>ws.close());});});
 app.use('/api',(_req,res)=>res.status(404).json({error:'Esta operación no existe.'}));
 app.use((error:unknown,_req:Request,res:Response,_next:NextFunction)=>{if(error instanceof SpeechError){res.status(error.status).json({error:error.message});return;}if(error instanceof AiAnalysisError){console.warn('[adelia:ai]',{code:error.code,...error.diagnostics});res.status(error.status).json({error:error.message,code:error.code});return;}if(error instanceof z.ZodError){res.status(400).json({error:'Revisa los datos antes de continuar.',fields:error.issues.map(i=>i.path.join('.'))});return;}if((error as {type?:string}).type==='entity.too.large'){res.status(413).json({error:'El texto es demasiado largo.'});return;}const e=error as Error&{status?:number};res.status(e.status??500).json({error:e.status||e.message?.includes('OpenAI')?e.message:'No pudimos completar la operación. Intenta de nuevo.'});});
 return {app,server,db,wss,close:async()=>{for(const set of rooms.values())for(const ws of set)ws.terminate();await new Promise<void>(resolve=>wss.close(()=>resolve()));await new Promise<void>(resolve=>server.listening?server.close(()=>resolve()):resolve());db.close();}};
}
