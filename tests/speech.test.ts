import {test} from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import type {AddressInfo} from 'node:net';
import {naturalSpeech,pcmWave} from '../server/speech';
import type {SpeechConnector,SpeechSocket} from '../server/speech';
import {createApplication} from '../server/app';

function connector({fail=false,hang=false}:{fail?:boolean;hang?:boolean}={}){
 let calls=0,closed=0;const sent:Record<string,any>[]=[];
 const connect:SpeechConnector=()=>{calls++;const events=new EventEmitter();const socket={readyState:1,on:events.on.bind(events),close:()=>{closed++;events.emit('close');},terminate:()=>{closed++;events.emit('close');},send:(raw:unknown)=>{const event=JSON.parse(String(raw));sent.push(event);queueMicrotask(()=>{if(event.type==='session.update')events.emit('message',JSON.stringify({type:'session.updated'}));else if(fail)events.emit('message',JSON.stringify({type:'error',error:{message:'provider detail'}}));else if(!hang){events.emit('message',JSON.stringify({type:'response.output_audio.delta',delta:Buffer.alloc(4800).toString('base64')}));events.emit('message',JSON.stringify({type:'response.done',response:{status:'completed'}}));}});}};queueMicrotask(()=>events.emit('message',JSON.stringify({type:'session.created'})));return socket as unknown as SpeechSocket;};
 return {connect,sent,get calls(){return calls;},get closed(){return closed;}};
}
test('la voz usa Realtime con voz natural y genera un WAV PCM válido sin capturar micrófono',async()=>{
 const fake=connector();const audio=await naturalSpeech('Hola, ¿qué descubriremos hoy?','test-key',{connect:fake.connect});assert.equal(audio.toString('ascii',0,4),'RIFF');assert.equal(audio.toString('ascii',8,12),'WAVE');assert.equal(audio.readUInt32LE(24),24000);assert.equal(audio.length,4844);assert.equal(fake.sent[0].session.audio.output.voice,'marin');assert.equal(fake.sent[0].session.audio.input.turn_detection,null);assert.equal(fake.sent[1].response.conversation,'none');assert.ok(fake.sent[1].response.input[0].content[0].text.includes('Hola'));assert.equal(fake.closed,1);assert.equal(pcmWave(Buffer.alloc(10)).readUInt32LE(40),10);
});
test('detener lectura cierra el proveedor y los errores no filtran información interna',async()=>{
 const fake=connector({hang:true});const controller=new AbortController();const promise=naturalSpeech('Un texto','test-key',{connect:fake.connect,signal:controller.signal});controller.abort();await assert.rejects(promise,/detenida/);assert.equal(fake.closed,1);await assert.rejects(naturalSpeech('Un texto','test-key',{connect:connector({fail:true}).connect}),error=>error instanceof Error&&!error.message.includes('provider detail'));
});
test('el endpoint exige sesión, reutiliza audio por usuario y valida el texto',async()=>{
 const fake=connector();const f=createApplication({dbPath:':memory:',apiKey:'test-key',speechConnector:fake.connect});await new Promise<void>(r=>f.server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${(f.server.address() as AddressInfo).port}/api`;
 const speak=(cookie:string,text:string)=>fetch(base+'/speech',{method:'POST',headers:{cookie,'Content-Type':'application/json'},body:JSON.stringify({text})});
 try{assert.equal((await speak('','Hola')).status,401);const bootstrap=await fetch(base+'/bootstrap');const cookie=bootstrap.headers.get('set-cookie')!.split(';')[0];const first=await speak(cookie,'Hola');assert.equal(first.status,200);assert.match(first.headers.get('content-type')!,/audio\/wav/);assert.match(first.headers.get('cache-control')!,/no-store/);assert.equal((await first.arrayBuffer()).byteLength,4844);assert.equal((await speak(cookie,'Hola')).status,200);assert.equal(fake.calls,1);const other=await fetch(base+'/bootstrap');await speak(other.headers.get('set-cookie')!.split(';')[0],'Hola');assert.equal(fake.calls,2);assert.equal((await speak(cookie,'  ')).status,400);assert.equal((await speak(cookie,'a'.repeat(3501))).status,400);}finally{await f.close();}
});
