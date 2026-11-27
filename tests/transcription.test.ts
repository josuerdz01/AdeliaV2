import {test} from 'node:test';
import assert from 'node:assert/strict';
import type {AddressInfo} from 'node:net';
import {createApplication} from '../server/app';
import {transcribeAudio} from '../server/transcription';
import {recordDictation} from '../src/lib/audio-dictation';
import type {DictationState} from '../src/lib/audio-dictation';
import {dictatedText} from '../src/lib/speech';

test('la transcripción exige sesión y preferencia, admite el audio de Safari y no expone errores del proveedor',async()=>{
 let calls=0;const fetcher:typeof fetch=async(url,request)=>{calls++;assert.equal(url,'https://api.openai.com/v1/audio/transcriptions');const form=request!.body as FormData;assert.equal(form.get('model'),'gpt-transcribe');assert.equal(form.get('languages[]'),'es');assert.equal((form.get('file') as File).name,'explicacion.mp4');return new Response(JSON.stringify({text:'Comparé las partes iguales.'}));};
 const f=createApplication({dbPath:':memory:',apiKey:'test-key',fetcher});await new Promise<void>(r=>f.server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${(f.server.address() as AddressInfo).port}/api`;
 const request=(cookie:string,type='audio/mp4;codecs=mp4a.40.2',body=Buffer.alloc(200))=>fetch(base+'/transcription',{method:'POST',headers:{cookie,'Content-Type':type},body});
 try{
  assert.equal((await request('')).status,401);const initial=await fetch(base+'/bootstrap'),cookie=initial.headers.get('set-cookie')!.split(';')[0];assert.equal((await request(cookie)).status,403);
  await fetch(base+'/profile',{method:'PATCH',headers:{cookie,'Content-Type':'application/json'},body:JSON.stringify({accessibility:{vision:'standard',dictation:true,readAloud:false}})});
  assert.equal((await request(cookie,'text/plain')).status,415);assert.equal((await request(cookie,'audio/mp4',Buffer.alloc(20))).status,400);assert.equal(calls,0);
  const result=await request(cookie);assert.equal(result.status,200);assert.equal((await result.json()).text,'Comparé las partes iguales.');assert.equal(calls,1);
  assert.equal((await request(cookie,'audio/mp4',Buffer.alloc(6*1024*1024+1))).status,413);
  await assert.rejects(transcribeAudio(Buffer.alloc(200),'audio/mp4','test-key',{fetcher:async()=>new Response('{"error":"secret provider message"}',{status:500})}),e=>e instanceof Error&&!e.message.includes('secret'));
 }finally{await f.close();}
});

function fakeRecorder(){
 let instance:Recorder;let stops=0;
 class Recorder{
  static isTypeSupported(type:string){return type==='audio/mp4';}
  state='inactive';mimeType='audio/mp4';ondataavailable:((e:{data:Blob})=>void)|null=null;onstop:(()=>void)|null=null;onerror:(()=>void)|null=null;
  constructor(){instance=this;}
  start(){this.state='recording';}
  stop(){this.state='inactive';queueMicrotask(()=>{this.ondataavailable?.({data:new Blob([new Uint8Array(200)],{type:this.mimeType})});this.onstop?.();});}
 }
 const stream={getTracks:()=>[{stop:()=>stops++}]} as unknown as MediaStream;
 return {Recorder:Recorder as unknown as typeof MediaRecorder,stream,get stops(){return stops;},get instance(){return instance!;}};
}
const tick=()=>new Promise<void>(r=>setTimeout(r,0));
test('detener antes de permitir el micrófono y salir durante la grabación libera las pistas sin enviar audio',async()=>{
 const fake=fakeRecorder(),states:DictationState[]=[];let resolve!:(s:MediaStream)=>void,calls=0;
 const callbacks={state:(s:DictationState)=>states.push(s),text:()=>assert.fail('No debe escribir'),error:()=>assert.fail('No debe fallar')};
 const dependencies={Recorder:fake.Recorder,getStream:()=>new Promise<MediaStream>(r=>resolve=r),fetcher:(async()=>{calls++;return new Response('{}');}) as typeof fetch};
 const pending=recordDictation(callbacks,dependencies);pending.stop();assert.equal(states.at(-1),'idle');resolve(fake.stream);await tick();assert.equal(fake.stops,1);assert.equal(calls,0);
 const running=recordDictation(callbacks,{...dependencies,getStream:async()=>fake.stream});await tick();assert.equal(states.at(-1),'listening');running.cancel();await tick();assert.equal(calls,0);assert.ok(fake.stops>=2);
});
test('un fallo permite reintentar el mismo audio y una transcripción cancelada no escribe en otra pantalla',async()=>{
 const fake=fakeRecorder(),states:DictationState[]=[],texts:string[]=[];let calls=0,retry=false;
 const session=recordDictation({state:s=>states.push(s),text:t=>texts.push(t),error:(_,r)=>retry=r},{Recorder:fake.Recorder,getStream:async()=>fake.stream,fetcher:async()=>{calls++;return calls===1?new Response('{"error":"Reintenta"}',{status:503}):new Response('{"text":"Comparé las partes."}');}});
 await tick();session.stop();await tick();assert.equal(states.at(-1),'idle');assert.equal(retry,true);session.retry();await tick();assert.deepEqual(texts,['Comparé las partes.']);assert.equal(calls,2);session.cancel();
 let finish!:(r:Response)=>void;const next=recordDictation({state:()=>{},text:()=>assert.fail('Petición cancelada'),error:()=>assert.fail('Petición cancelada')},{Recorder:fake.Recorder,getStream:async()=>fake.stream,fetcher:()=>new Promise(r=>finish=r)});await tick();next.stop();await tick();next.cancel();finish(new Response('{"text":"Tarde"}'));await tick();
});
test('las palabras provisionales se conservan y se sustituyen sin duplicarse',()=>{
 const results={length:1,0:{isFinal:false,0:{transcript:'comparé las parte'}}};assert.equal(dictatedText('Primero',results,1500,true),'Primero comparé las parte');results[0]={isFinal:true,0:{transcript:'comparé las partes'}};assert.equal(dictatedText('Primero',results,1500,true),'Primero comparé las partes');
});
