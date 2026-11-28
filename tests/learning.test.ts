import {test} from 'node:test';
import assert from 'node:assert/strict';
import {diagnosticEvidence,analyzeOnboarding} from '../server/ai';
import {refract,tracePrism} from '../shared/optics';
import {bulbStateAfter} from '../shared/logic';
import {reviewReasoning} from '../server/reasoning';
import {lessonById} from '../shared/content';
const answers={alias:'Alumno de prueba',stage:'Secundaria' as const,interests:['Ciencias'],preference:'Con experimentos visuales',readingConfidence:'A veces necesito releer',mathAnswer:0,readingAnswer:1,reasoning:'Comparé las partes y busqué qué idea relacionaba todo el párrafo.'};
test('el diagnóstico distingue un error observado de las preferencias del estudiante',()=>{const e=diagnosticEvidence(answers);assert.equal(e.mathCorrect,false);assert.equal(e.readingCorrect,true);assert.equal(e.mathResponse,'1/3');});
test('el análisis usa Responses API, excluye el apodo y mantiene la ruta coherente con el error matemático',async()=>{const fetcher:typeof fetch=async(_url,request)=>{const body=JSON.parse(String(request?.body));assert.equal(body.store,false);assert.equal(body.text.format.type,'json_schema');assert.equal(body.text.format.strict,true);assert.ok(!body.input.includes(answers.alias));return new Response(JSON.stringify({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify({welcome:'Vamos a descubrir.',strengths:['Relacionaste las ideas del texto.'],focus:['Explorar equivalencias.'],nextLesson:'venus',explanation:'Practiquemos con piezas iguales.',evidence:'Una respuesta de fracciones necesita revisión.'})}]}]}));};const plan=await analyzeOnboarding(answers,'test-key','gpt-4.1-mini',fetcher);assert.equal(plan.nextLesson,'fracciones');assert.equal(plan.source,'openai');});
test('un error de OpenAI no se presenta como análisis generado',async()=>{const fetcher:typeof fetch=async()=>new Response('{}',{status:429});await assert.rejects(()=>analyzeOnboarding(answers,'test-key','gpt-4.1-mini',fetcher),/limitado/);});
test('la refracción respeta Snell y detecta reflexión interna total',()=>{const angle=Math.PI/6;const d={x:Math.sin(angle),y:-Math.cos(angle)};const n={x:0,y:1};const r=refract(d,n,1/1.52)!;assert.ok(Math.abs(Math.hypot(r.x,r.y)-1)<1e-10);assert.ok(Math.abs(r.x-Math.sin(angle)/1.52)<1e-10);assert.equal(refract({x:Math.sin(Math.PI/3),y:-.5},n,1.52),null);});
test('el prisma mantiene rayos finitos al cambiar ángulo y material',()=>{for(const a of [10,25,38,65])for(const n of [1.33,1.52,2.42]){const ray=tracePrism(a,n);for(const p of [ray.entry,ray.incoming,ray.inside,ray.exit,...(ray.outgoing?[ray.outgoing]:[])])assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.y));}});
test('el foco recuperado de V1 invierte estado por toque y conserva la paridad',()=>{assert.equal(bulbStateAfter(false,3),true);assert.equal(bulbStateAfter(false,2),false);assert.equal(bulbStateAfter(true,3),false);assert.equal(bulbStateAfter(true,8),true);});
test('la revisión de una explicación acepta razonamiento breve y distingue la conexión lógica de la redacción',async()=>{
 const fetcher:typeof fetch=async(_url,request)=>{const body=JSON.parse(String(request?.body));assert.equal(body.store,false);assert.equal(body.text.format.strict,true);assert.ok(body.instructions.includes('Nunca quites'));assert.equal(JSON.parse(body.input).studentExplanation,'0,1,0,1');return new Response(JSON.stringify({output:[{content:[{type:'output_text',text:JSON.stringify({status:'clear',feedback:'Recorriste los tres cambios y terminaste en 1.'})}]}]}));};
 const feedback=await reviewReasoning(lessonById('foco')!,'0,1,0,1','test-key',undefined,fetcher);assert.equal(feedback.status,'clear');assert.equal(feedback.source,'openai');
});
test('una explicación vacía recibe una invitación a explicar y un fallo de IA no se disfraza de evaluación',async()=>{
 const exercise=lessonById('foco')!;const empty=await reviewReasoning(exercise,'');assert.equal(empty.status,'developing');assert.equal(empty.source,'guide');
 const unavailable=await reviewReasoning(exercise,'porque sí','test-key',undefined,async()=>new Response('{}',{status:429}));assert.equal(unavailable.status,'unavailable');assert.equal(unavailable.source,'guide');
});
