import {test} from 'node:test';
import assert from 'node:assert/strict';
import type {AddressInfo} from 'node:net';
import {createApplication} from '../server/app';
import {analyzeOnboarding,AiAnalysisError} from '../server/ai';
import {CATEGORIES} from '../shared/activities';
import {TOPIC_DIAGNOSTICS} from '../shared/diagnostics';
import {lessonById} from '../shared/content';

const answers={alias:'Prueba de análisis',stage:'Secundaria' as const,interests:['Ciencia','Matemáticas'],preference:'Con experimentos visuales',readingConfidence:'A veces necesito releer',mathAnswer:1,readingAnswer:1,reasoning:'Comparé las partes iguales y relacioné las ideas del texto.'};
const plan={welcome:'Vamos a descubrir.',strengths:['Relacionaste las ideas de este texto.'],focus:['Comprueba tu procedimiento en un reto nuevo.'],nextLesson:'fracciones',explanation:'Explora las piezas de una misma unidad.',evidence:'Acertaste dos reactivos; falta comprobar estas ideas en otro contexto.'};
const generated=(value:unknown=plan)=>new Response(JSON.stringify({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify(value)}]}]}));

async function fixture(fetcher:typeof fetch){
 const app=createApplication({dbPath:':memory:',apiKey:'test-key',fetcher});
 await new Promise<void>(resolve=>app.server.listen(0,'127.0.0.1',resolve));
 const base=`http://127.0.0.1:${(app.server.address() as AddressInfo).port}/api`;
 const bootstrap=await fetch(`${base}/bootstrap`);
 const cookie=bootstrap.headers.get('set-cookie')!.split(';')[0];
 async function request(path:string,body?:unknown,method=body?'POST':'GET'){
  const response=await fetch(`${base}${path}`,{method,headers:{Cookie:cookie,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});
  return {status:response.status,data:await response.json()};
 }
 return {...app,request};
}

test('el contrato enviado a OpenAI limita los textos y exige una orientación incluso con dos aciertos',async()=>{
 const fetcher:typeof fetch=async(_url,request)=>{
  const schema=JSON.parse(String(request?.body)).text.format.schema;
  assert.equal(schema.properties.welcome.maxLength,350);
  assert.equal(schema.properties.explanation.maxLength,400);
  assert.equal(schema.properties.evidence.maxLength,400);
  assert.equal(schema.properties.focus.minItems,1);
  for(const field of ['focus','strengths']){
   assert.equal(schema.properties[field].maxItems,3);
   assert.equal(schema.properties[field].items.maxLength,140);
  }
  return generated({...plan,nextLesson:'patrones',explanation:'a'.repeat(400)});
 };
 const result=await analyzeOnboarding(answers,'test-key',undefined,fetcher);
 assert.equal(result.source,'openai');
 assert.equal(result.explanation.length,400);
 assert.equal(result.strengths.length,2);
});

test('una explicación generada de 401 caracteres es un error de IA y conserva la ruta anterior',async()=>{
 let invalid=false;
 const f=await fixture(async()=>generated(invalid?{...plan,explanation:'a'.repeat(401)}:plan));
 try{
  const first=await f.request('/onboarding',answers);
  assert.equal(first.status,200);
  invalid=true;
  const failed=await f.request('/onboarding',{...answers,alias:'Este cambio no debe guardarse'});
  assert.equal(failed.status,502);
  assert.equal(failed.data.code,'AI_INVALID_RESPONSE');
  assert.match(failed.data.error,/OpenAI/);
  assert.equal(failed.data.fields,undefined);
  const state=await f.request('/bootstrap');
  assert.deepEqual(state.data.profile.assessment,first.data.assessment);
  assert.equal(state.data.profile.alias,answers.alias);
  assert.equal((f.db.prepare('SELECT count FROM usage').get() as {count:number}).count,1);
 }finally{await f.close();}
});

test('los fallos del proveedor no agotan los doce análisis y las respuestas se pueden reenviar',async()=>{
 let available=false;
 const f=await fixture(async()=>available?generated():new Response('{}',{status:503}));
 try{
  for(let i=0;i<12;i++)assert.equal((await f.request('/onboarding',answers)).status,502);
  assert.equal((f.db.prepare('SELECT count FROM usage').get() as {count:number}).count,0);
  assert.equal((await f.request('/bootstrap')).data.profile.onboarded,false);
  available=true;
  const retry=await f.request('/onboarding',answers);
  assert.equal(retry.status,200);
  assert.equal(retry.data.assessment.source,'openai');
  for(let i=1;i<12;i++)assert.equal((await f.request('/onboarding',answers)).status,200);
  assert.equal((await f.request('/onboarding',answers)).status,429);
  assert.equal((f.db.prepare('SELECT count FROM usage').get() as {count:number}).count,12);
 }finally{await f.close();}
});

test('un dato de entrada inválido sigue devolviendo 400 sin consultar OpenAI',async()=>{
 let calls=0;const f=await fixture(async()=>{calls++;return generated();});
 try{
  const invalid=await f.request('/onboarding',{...answers,reasoning:''});
  assert.equal(invalid.status,400);
  assert.deepEqual(invalid.data.fields,['reasoning']);
  assert.equal(calls,0);
 }finally{await f.close();}
});

test('la API distingue saldo agotado, límite temporal, autenticación y errores de transporte',async t=>{
 const cases=[
  {name:'saldo',fetcher:async()=>new Response(JSON.stringify({error:{code:'insufficient_quota'}}),{status:429}),status:503,code:'AI_QUOTA_EXCEEDED'},
  {name:'límite temporal',fetcher:async()=>new Response(JSON.stringify({error:{code:'rate_limit_exceeded'}}),{status:429}),status:429,code:'AI_RATE_LIMITED'},
  {name:'clave inválida',fetcher:async()=>new Response('{}',{status:401}),status:503,code:'AI_AUTHENTICATION_FAILED'},
  {name:'modelo sin acceso',fetcher:async()=>new Response('{}',{status:404}),status:503,code:'AI_CONFIGURATION_ERROR'},
  {name:'tiempo agotado',fetcher:async()=>{throw new DOMException('timeout','TimeoutError');},status:504,code:'AI_TIMEOUT'},
  {name:'conexión',fetcher:async()=>{throw new TypeError('fetch failed');},status:502,code:'AI_CONNECTION_FAILED'},
 ];
 for(const c of cases)await t.test(c.name,async()=>{
  const f=await fixture(c.fetcher);
  try{const result=await f.request('/onboarding',answers);assert.equal(result.status,c.status);assert.equal(result.data.code,c.code);}finally{await f.close();}
 });
});

test('una respuesta incompleta, rechazada o mal formada nunca se confunde con una ruta válida',async()=>{
 const cases=[
  {response:{status:'incomplete',output:[{content:[{type:'output_text',text:'{"welcome":'}]}]},code:'AI_INCOMPLETE_RESPONSE'},
  {response:{status:'completed',output:[{content:[{type:'refusal',refusal:'No puedo responder.'}]}]},code:'AI_REFUSED'},
  {response:{status:'completed',output:[{content:[{type:'output_text',text:'esto no es JSON'}]}]},code:'AI_INVALID_RESPONSE'},
  {response:{status:'completed',output:[]},code:'AI_INCOMPLETE_RESPONSE'},
 ];
 for(const c of cases)await assert.rejects(()=>analyzeOnboarding(answers,'test-key',undefined,async()=>new Response(JSON.stringify(c.response))),error=>error instanceof AiAnalysisError&&error.status===502&&error.code===c.code);
});

test('cada materia evalúa sus propias preguntas y recomienda una actividad de ese tema',async()=>{
 const {mathAnswer,readingAnswer,...preferences}=answers;
 for(const topic of CATEGORIES){
  const questions=TOPIC_DIAGNOSTICS[topic].questions;
  const input={...preferences,interests:[topic],diagnostic:{topic,answers:questions.map(question=>question.correct) as [number,number]}};
  const route=await analyzeOnboarding(input,'test-key',undefined,async(_url,request)=>{
   const sent=JSON.parse(JSON.parse(String(request?.body)).input);
   assert.equal(sent.evidence.topic,topic);
   assert.equal(sent.evidence.mathQuestion,undefined);
   assert.equal(sent.evidence.readingQuestion,undefined);
   assert.deepEqual(sent.evidence.questions.map((question:{question:string})=>question.question),questions.map(question=>question.question));
   assert.ok(sent.evidence.questions.every((question:{correct:boolean})=>question.correct));
   return generated();
  });
  assert.deepEqual(route.observed,{diagnostic:{topic,correct:[true,true]}});
  assert.deepEqual(route.strengths,questions.map(question=>question.strength));
  assert.ok(TOPIC_DIAGNOSTICS[topic].lessons.some(id=>id===route.nextLesson));
  assert.ok(lessonById(route.nextLesson));
 }
});

test('los errores de una materia no se convierten en dificultades de otra',async()=>{
 const {mathAnswer,readingAnswer,...preferences}=answers;
 const topic='Ciencia' as const;
 const route=await analyzeOnboarding({...preferences,interests:[topic],diagnostic:{topic,answers:[0,0]}},'test-key',undefined,async()=>generated());
 assert.deepEqual(route.observed,{diagnostic:{topic,correct:[false,false]}});
 assert.deepEqual(route.strengths,[]);
 assert.equal(lessonById(route.nextLesson)?.category,topic);
});

test('la API rechaza evaluaciones ajenas a los intereses, incompletas o ambiguas antes de consultar IA',async()=>{
 let calls=0;const f=await fixture(async()=>{calls++;return generated();});
 const {mathAnswer,readingAnswer,...preferences}=answers;
 try{
  for(const diagnostic of [{topic:'Historia',answers:[0,1]},{topic:'Matemáticas',answers:[1]},{topic:'Desconocido',answers:[0,1]},{topic:'Matemáticas',answers:[1,4]}])assert.equal((await f.request('/onboarding',{...preferences,interests:['Matemáticas'],diagnostic})).status,400);
  assert.equal((await f.request('/onboarding',{...answers,diagnostic:{topic:'Matemáticas',answers:[1,1]}})).status,400);
  assert.equal(calls,0);
 }finally{await f.close();}
});

test('cambiar los apoyos conserva la materia evaluada y el avance',async()=>{
 const f=await fixture(async()=>generated());
 const {mathAnswer,readingAnswer,...preferences}=answers;
 try{
  const analysis=await f.request('/onboarding',{...preferences,interests:['Tecnología'],diagnostic:{topic:'Tecnología',answers:[0,2]}});
  assert.equal(analysis.status,200);
  assert.equal(analysis.data.assessment.nextLesson,'robot');
  const bootstrap=await f.request('/bootstrap');
  assert.equal(bootstrap.data.profile.assessment.observed.diagnostic.topic,'Tecnología');
  await f.request('/attempts',{lessonId:'robot',answer:0,explanation:'Seguí dos pasos a la derecha y uno hacia arriba.',hints:0,clientId:'topic-keeps-progress'});
  const response=await f.request('/profile',{accessibility:{vision:'nonvisual',dictation:true,readAloud:false}},'PATCH');
  assert.equal(response.status,200);
  assert.equal(response.data.assessment.nextLesson,'robot');
  assert.deepEqual(response.data.assessment.observed,analysis.data.assessment.observed);
  assert.ok(response.data.assessment.learningPath[0].support.includes('teclado'));
  assert.deepEqual((await f.request('/bootstrap')).data.progress.completed,['robot']);
 }finally{await f.close();}
});
