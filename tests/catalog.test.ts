import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import type {AddressInfo} from 'node:net';
import {ACTIVITY_LESSONS,CATEGORIES} from '../shared/activities';
import {LESSONS} from '../shared/content';
import {searchLabs} from '../shared/lab-search';
import {bridgeIsOpen,mixPaints,moveOnMap,PARK_GOAL,ROBOT_GOAL,runRobot} from '../shared/activity-models';
import {createApplication} from '../server/app';

test('cada una de las diez categorías tiene un ejercicio nuevo completo y con imagen disponible',()=>{
 assert.equal(new Set(LESSONS.map(l=>l.id)).size,LESSONS.length);
 for(const category of CATEGORIES){
  const lesson=ACTIVITY_LESSONS.find(l=>l.category===category)!;
  assert.ok(lesson,category);assert.equal(lesson.options.length,4);assert.ok(lesson.options[lesson.correct]);
  assert.ok(lesson.hints.length>=3&&lesson.hints.length<=4);assert.ok(lesson.text&&lesson.why);
  assert.ok(existsSync(new URL(`../public/assets/${lesson.image}`,import.meta.url)),lesson.image);
 }
});
test('la búsqueda encuentra títulos, categorías y temas sin depender de tildes o mayúsculas',()=>{
 assert.ok(searchLabs('MISTERIO DE LA CAJA').lessons.some(l=>l.id==='balanza'));
 assert.deepEqual(searchLabs('tecnologia').lessons.map(l=>l.id),['robot']);
 assert.ok(searchLabs('arcoiris').lessons.some(l=>l.id==='optica'));
 assert.deepEqual(searchLabs('','Lectura').lessons.map(l=>l.id),['pistas-lectura']);
 assert.equal(searchLabs('','Todos').lessons.length,13);
 assert.ok(!searchLabs('','Todos').lessons.some(l=>['rios','venus','arte','independencia','patrones'].includes(l.id)));
});
test('las sugerencias conectan sinónimos, IA y errores de escritura sin inventar coincidencias',()=>{
 for(const q of ['ia','inteligencia artificial','programacion']){
  const result=searchLabs(q);assert.equal(result.kind,'related');assert.equal(result.lessons[0].id,'robot');
 }
 assert.equal(searchLabs('fútbol').lessons[0].id,'tiros');
 assert.equal(searchLabs('fracsiones').lessons[0].id,'fracciones');
 assert.equal(searchLabs('zzzzzzzz').kind,'empty');
 assert.equal(searchLabs('zzzzzzzz').lessons.length,0);
 assert.ok(searchLabs('fútbol','Ciencia').lessons.every(l=>l.category==='Ciencia'));
});
test('los recorridos correctos del robot y del mapa llegan a sus metas y respetan los bordes',()=>{
 assert.deepEqual(runRobot([2,2,0]),ROBOT_GOAL);
 assert.notDeepEqual(runRobot([0,0,1]),ROBOT_GOAL);
 assert.deepEqual(moveOnMap(moveOnMap([1,1],0),2),PARK_GOAL);
 assert.deepEqual(moveOnMap([0,0],1),[0,0]);
 assert.deepEqual(moveOnMap([2,2],3),[2,2]);
});
test('las dos condiciones del puente y las mezclas coinciden con los ejercicios',()=>{
 for(const keys of [[false,false],[true,false],[false,true]])assert.equal(bridgeIsOpen(keys),false);
 assert.equal(bridgeIsOpen([true,true]),true);
 assert.equal(mixPaints(0,1).name,'verde');assert.deepEqual(mixPaints(0,1),mixPaints(1,0));
 assert.equal(mixPaints(0,2).name,'naranja');assert.equal(mixPaints(1,2).name,'violeta');
 for(let i=0;i<3;i++)assert.ok(mixPaints(i,i));
});
test('los diez intereses se guardan y los nuevos ejercicios validan respuestas y conservan el progreso',async()=>{
 const f=createApplication({dbPath:':memory:'});
 await new Promise<void>(resolve=>f.server.listen(0,'127.0.0.1',resolve));
 const base=`http://127.0.0.1:${(f.server.address() as AddressInfo).port}/api`;
 const bootstrap=await fetch(base+'/bootstrap'),cookie=bootstrap.headers.get('set-cookie')!.split(';')[0];
 const post=async(path:string,body:unknown)=>{const r=await fetch(base+path,{method:'POST',headers:{Cookie:cookie,'Content-Type':'application/json'},body:JSON.stringify(body)});return {status:r.status,data:await r.json()};};
 try{
  const onboarding=await post('/onboarding/skip',{alias:'Explorador de prueba',stage:'Secundaria',interests:CATEGORIES});
  assert.equal(onboarding.status,200);assert.deepEqual(onboarding.data.profile.interests,CATEGORIES);
  for(const lesson of ACTIVITY_LESSONS){
   const attempt={lessonId:lesson.id,answer:(lesson.correct+1)%4,explanation:'Comparé lo que cambia al probar.',hints:1,clientId:`wrong-${lesson.id}`};
   const wrong=await post('/attempts',attempt);assert.equal(wrong.status,200);assert.equal(wrong.data.correct,false,lesson.id);
   const right=await post('/attempts',{...attempt,answer:lesson.correct,explanation:lesson.why,clientId:`right-${lesson.id}`});
   assert.equal(right.status,200);assert.equal(right.data.correct,true,lesson.id);assert.equal(right.data.completed,true,lesson.id);assert.ok(right.data.progress.completed.includes(lesson.id));
  }
  const saved=await fetch(base+'/bootstrap',{headers:{Cookie:cookie}}).then(r=>r.json());
  assert.equal(saved.progress.completed.length,10);assert.equal(saved.progress.attempts.length,20);
 }finally{await f.close();}
});
