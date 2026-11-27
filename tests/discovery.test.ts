import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createApplication} from '../server/app';
import {createUser} from '../server/store';
import {discoveryPage} from '../shared/discovery';
import {lessonById} from '../shared/content';
import {DISCOVERY_FACTS,factById} from '../shared/facts';
import type {Attempt,Progress} from '../shared/types';
import type {AddressInfo} from 'node:net';

function setup(){const app=createApplication({dbPath:':memory:'});return {...app,profile:createUser(app.db)};}
const empty:Progress={attempts:[],completed:[],saved:[]};
function attempt(lessonId:string,correct:boolean,time:string,hints=0):Attempt{return {id:time,lessonId,skill:lessonById(lessonId)!.skill,correct,hints,explanation:'Una idea',createdAt:time,completed:correct};}
test('el feed refuerza errores recientes y un acierto posterior sustituye la señal de error',async()=>{
 const f=setup();try{const wrong=attempt('fracciones',false,'2026-11-26T10:00:00Z');const first=discoveryPage(f.profile,{...empty,attempts:[wrong]},[],'batch');assert.equal(first.cards[0].lessonId,'fracciones');assert.equal(first.cards[0].reason,'reinforce');const correct=attempt('fracciones',true,'2026-11-26T11:00:00Z');const recovered=discoveryPage(f.profile,{...empty,attempts:[correct,wrong],completed:['fracciones']},[],'batch');assert.notEqual(recovered.cards.find(c=>c.lessonId==='fracciones')?.reason,'reinforce');assert.notEqual(recovered.cards[0].lessonId,'fracciones');}finally{await f.close();}
});
test('la selección incluye curiosidad, evita duplicados y no altera los aciertos por accesibilidad',async()=>{
 const f=setup();try{const activity=[{lessonId:'fracciones',factId:'curiosity-fracciones-1',views:20,opens:4,lastSeen:'2026-11-26T11:00:00Z'}];const progress={...empty,attempts:[attempt('fracciones',false,'2026-11-26T10:00:00Z')]};const first=discoveryPage(f.profile,progress,activity,'curiosity');assert.equal(new Set(first.cards.map(c=>c.factId)).size,6);assert.ok(first.cards.slice(0,3).some(c=>c.reason==='curiosity'));assert.deepEqual(discoveryPage({...f.profile,accessibility:{vision:'nonvisual',dictation:true}},progress,activity,'curiosity'),first);const categories=first.cards.map(c=>factById(c.factId)!.category);for(let i=2;i<categories.length;i++)assert.ok(!(categories[i]===categories[i-1]&&categories[i]===categories[i-2]));}finally{await f.close();}
});
test('actualizar incorpora temas menos vistos y conserva un filtro de materia',async()=>{
 const f=setup();try{const first=discoveryPage(f.profile,empty,[],'first');const seen=first.cards.map(c=>({lessonId:c.lessonId,factId:c.factId,views:1,opens:0,lastSeen:new Date().toISOString()}));const second=discoveryPage(f.profile,empty,seen,'next','',first.cards.map(c=>c.factId));assert.ok(second.cards.slice(0,3).some(c=>!first.cards.some(p=>p.factId===c.factId)));assert.notEqual(second.cards[0].factId,first.cards.at(-1)!.factId);const science=discoveryPage(f.profile,empty,[],'science','Ciencia');assert.ok(science.cards.length>0);assert.ok(science.cards.every(c=>`${factById(c.factId)!.category} ${lessonById(c.lessonId)!.category}`.toLowerCase().includes('ciencia')));assert.equal(new Set(science.cards.map(c=>c.factId)).size,science.cards.length);}finally{await f.close();}
});
test('las señales de actividad son privadas, idempotentes y no crean intentos de aprendizaje',async()=>{
 const f=setup();await new Promise<void>(r=>f.server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${(f.server.address() as AddressInfo).port}/api`;
 async function client(){const r=await fetch(`${base}/bootstrap`);const cookie=r.headers.get('set-cookie')!.split(';')[0];const bootstrap=await r.json();return {id:bootstrap.profile.id,call:async(path:string,body?:unknown)=>{const r=await fetch(base+path,{method:body?'POST':'GET',headers:{cookie,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});return {status:r.status,data:r.status===204?null:await r.json()};}};}
 try{const a=await client(),b=await client();const page=(await a.call('/discover')).data;const event={batchId:page.batchId,lessonId:page.cards[0].lessonId,kind:'view'};assert.equal((await a.call('/discover/events',event)).status,204);await a.call('/discover/events',event);await a.call('/discover/events',{...event,kind:'open'});const activity=f.db.prepare('SELECT * FROM discovery_activity WHERE user_id=?').all(a.id) as {views:number;opens:number}[];assert.equal(activity[0].views,1);assert.equal(activity[0].opens,1);assert.equal(f.db.prepare('SELECT * FROM discovery_activity WHERE user_id=?').all(b.id).length,0);assert.equal((await a.call('/bootstrap')).data.progress.attempts.length,0);assert.equal((await a.call('/discover/events',{...event,lessonId:'unknown'})).status,400);assert.equal((await a.call('/discover/events',{...event,batchId:'invalid'})).status,400);assert.equal((await fetch(base+'/discover')).status,401);}finally{await f.close();}
});
