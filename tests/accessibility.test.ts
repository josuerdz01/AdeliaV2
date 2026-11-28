import {test} from 'node:test';
import assert from 'node:assert/strict';
import type {AddressInfo} from 'node:net';
import {createApplication} from '../server/app';
import {openStore,createUser,getProfile} from '../server/store';
import {buildLearningPath,DEFAULT_ACCESSIBILITY,nextLearningLesson} from '../shared/accessibility';
import {dictatedText,spokenText} from '../src/lib/speech';

const input={alias:'Prueba accesible',stage:'Secundaria',interests:['Ciencias'],preference:'Explorando',readingConfidence:'Prefiero contenido visual o interactivo',mathAnswer:0,readingAnswer:1,reasoning:'Conté las partes.'};
const result={welcome:'Tu aventura continúa.',strengths:[],focus:['Relacionar partes de una misma unidad.'],nextLesson:'optica',explanation:'Una ruta sugerida.',evidence:'El reactivo de fracciones requiere una nueva exploración.'};
async function fixture(){
 let sent:Record<string,unknown>|undefined;
 const f=createApplication({dbPath:':memory:',apiKey:'test-key',fetcher:async(_url,request)=>{sent=JSON.parse(JSON.parse(String(request?.body)).input);return new Response(JSON.stringify({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify(result)}]}]}));}});
 await new Promise<void>(resolve=>f.server.listen(0,'127.0.0.1',resolve));
 const base=`http://127.0.0.1:${(f.server.address() as AddressInfo).port}/api`;
 const bootstrap=await fetch(base+'/bootstrap');const cookie=bootstrap.headers.get('set-cookie')!.split(';')[0];
 async function request(path:string,body?:unknown,method=body?'POST':'GET'){const response=await fetch(base+path,{method,headers:{Cookie:cookie,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});return {status:response.status,data:await response.json()};}
 return {...f,request,sent:()=>sent};
}

test('los perfiles anteriores conservan datos y reciben preferencias de accesibilidad por defecto',()=>{
 const db=openStore(':memory:');try{const p=createUser(db);const {accessibility,...legacy}=p;db.prepare('UPDATE users SET profile=? WHERE id=?').run(JSON.stringify(legacy),p.id);const loaded=getProfile(db,p.id);assert.deepEqual(loaded.accessibility,DEFAULT_ACCESSIBILITY);assert.equal(loaded.alias,p.alias);assert.equal(loaded.id,p.id);}finally{db.close();}
});

test('un perfil anterior adapta sus materias y pide una etapa válida sin perder su orientación guardada',()=>{
 const db=openStore(':memory:');
 try{
  const profile=createUser(db,'Mi apodo');
  const assessment={welcome:'Una ruta guardada.',strengths:['Una idea observada.'],focus:['Seguir practicando.'],nextLesson:'rios',explanation:'Conecta las ideas.',evidence:'Evidencia anterior.',source:'openai',model:'test',observed:{diagnostic:{topic:'Lectura',correct:[true,false]}}};
  db.prepare('UPDATE users SET profile=? WHERE id=?').run(JSON.stringify({...profile,stage:'Universidad',interests:['Ciencia','Lectura','Tecnología'],assessment}),profile.id);
  const loaded=getProfile(db,profile.id);
  assert.equal(loaded.id,profile.id);assert.equal(loaded.alias,'Mi apodo');assert.equal(loaded.stage,'');
  assert.deepEqual(loaded.interests,['Ciencias','Español','Matemáticas']);
  assert.equal(loaded.assessment?.observed?.diagnostic?.topic,'Español');
  assert.equal(loaded.assessment?.evidence,assessment.evidence);assert.equal(loaded.assessment?.nextLesson,'rios');
 }finally{db.close();}
});

test('las rutas con apoyo visual o no visual crecen en complejidad y mantienen todos los temas',()=>{
 for(const vision of ['low-vision','nonvisual'] as const){
  for(const [math,reading]of [[false,true],[true,false],[true,true],[false,false]]){
   const path=buildLearningPath({vision,dictation:true},math,reading);
   assert.equal(path[0].lessonId,!math?'patrones':!reading?'rios':'foco');
   assert.equal(new Set(path.map(step=>step.lessonId)).size,8);
   assert.equal(path.at(-1)?.lessonId,'optica');
   assert.ok(path.every((step,i)=>!i||step.level>=path[i-1].level));
   assert.ok(path.every(step=>step.support.includes('dictar')));
  }
 }
});

test('los apoyos se guardan antes del análisis, guían la ruta y se pueden actualizar sin perder progreso',async()=>{
 const f=await fixture();try{
  const supports={vision:'nonvisual',dictation:true,readAloud:true};
  assert.equal((await f.request('/profile',{accessibility:supports},'PATCH')).status,200);
  assert.deepEqual((await f.request('/bootstrap')).data.profile.accessibility,supports);
  const analysis=await f.request('/onboarding',input);assert.equal(analysis.status,200);
  assert.deepEqual(analysis.data.profile.accessibility,supports);
  assert.equal(analysis.data.assessment.nextLesson,'patrones');
  assert.ok(analysis.data.assessment.explanation.includes('matemáticas'));
  assert.deepEqual(f.sent()?.learningSupports,{presentation:'audio-and-text',dictation:true});
  assert.equal(f.sent()?.alias,undefined);
  const attempt=await f.request('/attempts',{lessonId:'patrones',answer:1,explanation:'Tres sextos cubren la mitad.',hints:0,clientId:'accessible-first-step'});
  assert.equal(attempt.data.completed,true);
  assert.equal(nextLearningLesson(analysis.data.profile,attempt.data.progress),'foco');
  const changed=await f.request('/profile',{accessibility:DEFAULT_ACCESSIBILITY},'PATCH');
  assert.equal(changed.data.assessment.nextLesson,'fracciones');
  assert.deepEqual((await f.request('/bootstrap')).data.progress.completed,['patrones']);
 }finally{await f.close();}
});

test('la explicación es obligatoria en práctica y transferencia y una frase breve conserva el acierto',async()=>{
 const f=await fixture();try{
  const body={lessonId:'foco',answer:1,explanation:' ',hints:0,clientId:'required-practice'};
  assert.equal((await f.request('/attempts',body)).status,400);
  assert.equal((await f.request('/bootstrap')).data.progress.attempts.length,0);
  // Este fixture comprueba persistencia sin una llamada real al proveedor.
  const practice=await f.request('/attempts',{...body,explanation:'1'});
  assert.equal(practice.data.correct,true);
  assert.equal((await f.request('/attempts',{...body,answer:0,phase:'transfer',clientId:'required-transfer'})).status,400);
  assert.equal((await f.request('/bootstrap')).data.progress.attempts.length,1);
 }finally{await f.close();}
});

test('el dictado no duplica frases al recibir el historial y no envía palabras provisionales',()=>{
 const first={length:2,0:{isFinal:true,0:{transcript:'comparé las partes'}},1:{isFinal:false,0:{transcript:'y luego'}}};
 assert.equal(dictatedText('Primero',first,1500),'Primero comparé las partes');
 const second={...first,1:{isFinal:true,0:{transcript:'y luego sumé'}}};
 assert.equal(dictatedText('Primero',second,1500),'Primero comparé las partes y luego sumé');
 assert.equal(dictatedText('Primero',second,12).length,12);
 assert.equal(spokenText('3/4 → 9/12'),'3 sobre 4 , después,  9 sobre 12');
});
