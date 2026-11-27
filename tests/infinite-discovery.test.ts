import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {resolve} from 'node:path';
import type {AddressInfo} from 'node:net';
import {createApplication} from '../server/app';
import {DISCOVERY_FACTS,factById} from '../shared/facts';
import {DAILY_FACTS,DISCOVERY_PLACEHOLDER} from '../shared/daily-facts';
import {appendDiscoveries} from '../src/lib/discovery-stream';
import type {DiscoveryStream} from '../src/lib/discovery-stream';
import type {DiscoveryPage} from '../shared/discovery';
async function fixture(){const f=createApplication({dbPath:':memory:'});await new Promise<void>(r=>f.server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${(f.server.address() as AddressInfo).port}/api`;async function client(){const initial=await fetch(base+'/bootstrap'),cookie=initial.headers.get('set-cookie')!.split(';')[0],data=await initial.json();return {id:data.profile.id,async call(path:string,body?:unknown,method=body?'POST':'GET'){const r=await fetch(base+path,{method,headers:{cookie,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});return {status:r.status,data:r.status===204?null:await r.json()};}};}return {...f,client};}
test('el banco tiene 65 curiosidades independientes, 48 nuevas con imágenes propias y fuentes consultables',()=>{
 assert.equal(DISCOVERY_FACTS.length,65);assert.equal(DAILY_FACTS.length,48);assert.equal(new Set(DISCOVERY_FACTS.map(f=>f.id)).size,65);assert.equal(new Set(DISCOVERY_FACTS.map(f=>f.title)).size,65);assert.equal(new Set(DAILY_FACTS.map(f=>f.image)).size,48);assert.ok(DAILY_FACTS.every(f=>f.image!==DISCOVERY_PLACEHOLDER));
 for(const fact of DISCOVERY_FACTS){assert.ok(existsSync(resolve('public/assets',fact.image)));assert.ok(fact.related.every(id=>!!DISCOVERY_FACTS.find(f=>f.lessonId===id)));if(fact.id.startsWith('daily-'))assert.ok(fact.source?.url.startsWith('https://'));}
});
test('los cursores son privados e idempotentes, recorren el banco sin duplicados y continúan en una nueva vuelta',async()=>{
 const f=await fixture();try{const a=await f.client(),b=await f.client();let page=(await a.call('/discover')).data as DiscoveryPage;const ids:string[]=[];const batch=page.batchId;let last:DiscoveryPage=page;
 while(page.batchId===batch){ids.push(...page.cards.map(c=>c.factId));const result=await a.call('/discover?cursor='+encodeURIComponent(page.nextCursor));assert.equal(result.status,200);assert.deepEqual((await a.call('/discover?cursor='+encodeURIComponent(page.nextCursor))).data,result.data);last=page;page=result.data;}
 assert.equal(ids.length,65);assert.equal(new Set(ids).size,65);assert.equal(page.cycle,1);assert.ok(page.cards.length>0);assert.ok(!ids.slice(-8).includes(page.cards[0].factId));assert.notEqual(page.batchId,batch);
 assert.equal((await b.call('/discover?cursor='+encodeURIComponent(last.nextCursor))).status,410);assert.equal((await a.call('/discover?cursor=invalid')).status,400);assert.equal((await a.call('/discover?cursor='+batch+'.99999')).status,410);
 assert.equal((f.db.prepare('SELECT COUNT(*) AS n FROM discovery_fact_activity').get() as {n:number}).n,0);assert.equal((await a.call('/bootstrap')).data.progress.attempts.length,0);
 f.db.prepare('UPDATE discovery_feeds SET created_at=? WHERE id=?').run('2020-01-01T00:00:00Z',batch);assert.equal((await a.call('/discover?cursor='+batch+'.6')).status,410);
 }finally{await f.close();}
});
test('la ventana deduplica reintentos y limita las tarjetas sin perder la posición absoluta de la actual',async()=>{
 const f=await fixture();try{
 const a=await f.client();let page=(await a.call('/discover')).data as DiscoveryPage;
 let state:DiscoveryStream=appendDiscoveries(null,page).stream;
 for(let i=0;i<20;i++){
  page=(await a.call('/discover?cursor='+encodeURIComponent(page.nextCursor))).data;
  const active=state.cards.length-2,key=state.cards[active].key,position=state.firstIndex+active;
  const result=appendDiscoveries(state,page,active);
  assert.equal(result.stream.cards[active-result.removed].key,key);assert.equal(result.stream.firstIndex+active-result.removed,position);
  state=result.stream;assert.ok(state.cards.length<=72);assert.equal(new Set(state.cards.map(c=>c.key)).size,state.cards.length);
  const duplicate=appendDiscoveries(state,page,state.cards.length-2);assert.equal(duplicate.stream.cards.length,state.cards.length);
 }
 assert.ok(state.firstIndex>0);
 }finally{await f.close();}
});
test('cada curiosidad registra su propia actividad y guardado, sin duplicar señales ni alterar resultados',async()=>{
 const f=await fixture();try{const a=await f.client(),b=await f.client();const page=(await a.call('/discover')).data as DiscoveryPage;const order=JSON.parse((f.db.prepare('SELECT cards FROM discovery_feeds WHERE id=?').get(page.batchId) as {cards:string}).cards) as DiscoveryPage['cards'];const first=order[0],second=order.find(c=>c.lessonId===first.lessonId&&c.factId!==first.factId)!;assert.ok(second);
 for(const card of [first,second]){const event={batchId:page.batchId,factId:card.factId,lessonId:card.lessonId,kind:'view'};assert.equal((await a.call('/discover/events',event)).status,204);await a.call('/discover/events',event);assert.equal((await b.call('/discover/events',event)).status,400);}
 const activity=f.db.prepare('SELECT views FROM discovery_fact_activity WHERE user_id=?').all(a.id) as {views:number}[];assert.equal(activity.length,2);assert.ok(activity.every(a=>a.views===1));assert.equal((f.db.prepare('SELECT views FROM discovery_activity WHERE user_id=? AND lesson_id=?').get(a.id,first.lessonId) as {views:number}).views,2);
 assert.equal((await a.call('/saved/'+first.factId,{saved:true},'PUT')).status,200);const saved=(await a.call('/bootstrap')).data.progress.saved;assert.ok(saved.includes(first.factId));assert.ok(!saved.includes(second.factId));assert.equal((await b.call('/bootstrap')).data.progress.saved.length,0);assert.equal((await a.call('/discover?item='+first.factId)).data.cards[0].factId,first.factId);
 await a.call('/saved/'+first.factId,{saved:false},'PUT');assert.equal((await a.call('/bootstrap')).data.progress.saved.length,0);assert.equal((await a.call('/bootstrap')).data.progress.attempts.length,0);assert.ok(factById(first.factId));
 }finally{await f.close();}
});
