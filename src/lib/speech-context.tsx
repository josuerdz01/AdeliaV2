import {createContext,useCallback,useContext,useEffect,useMemo,useRef,useState} from 'react';
import type {ReactNode} from 'react';
import {useLocation} from 'react-router-dom';
import {spokenText} from './speech';
import {useApp} from './app-context';
import {storedAudio,storeAudio} from './audio-cache';
type Clip={text:string;label:string};
type SpeechState={enabled:boolean;available:boolean;active:string|null;loading:boolean;source:'ai'|'device';error:string;say:(id:string,text:string)=>void;stop:()=>void;register:(id:string,clip:Clip)=>()=>void;preload:(texts:string[])=>void;current:()=>{id:string;text:string;label:string}|null};
const Context=createContext<SpeechState|null>(null);
export function SpeechProvider({children}:{children:ReactNode}){
 const {pathname}=useLocation(),{data}=useApp();const enabled=!!data?.profile.accessibility.readAloud,userId=data?.profile.id??'';
 const enabledRef=useRef(enabled);enabledRef.current=enabled;const userRef=useRef(userId);userRef.current=userId;
 const [active,setActive]=useState<string|null>(null),[loading,setLoading]=useState(false),[source,setSource]=useState<'ai'|'device'>('ai'),[error,setError]=useState('');
 const utterance=useRef<SpeechSynthesisUtterance|null>(null),context=useRef<AudioContext|null>(null),player=useRef<AudioBufferSourceNode|null>(null),generation=useRef(0),cache=useRef(new Map<string,ArrayBuffer>()),clips=useRef(new Map<string,Clip>());
 const requests=useRef(new Map<string,{promise:Promise<ArrayBuffer>;id:number}>()),serial=useRef(0),previousUser=useRef(userId),queue=useRef<{id:number;text:string;userId:string;resolve:(bytes:ArrayBuffer)=>void;reject:(e:Error)=>void}[]>([]),running=useRef(false),controller=useRef<AbortController|null>(null);
 const AudioEngine=typeof window==='undefined'?undefined:(window.AudioContext??(window as Window&{webkitAudioContext?:typeof AudioContext}).webkitAudioContext);
 const native=typeof window!=='undefined'&&'speechSynthesis'in window&&'SpeechSynthesisUtterance'in window,available=enabled&&(!!AudioEngine||native);
 const stop=useCallback(()=>{generation.current++;if(player.current){player.current.onended=null;try{player.current.stop();}catch{}player.current.disconnect();player.current=null;}utterance.current=null;if('speechSynthesis'in window)window.speechSynthesis.cancel();setActive(null);setLoading(false);setError('');},[]);
 const pump=useCallback(async()=>{
  if(running.current)return;running.current=true;
  try{while(queue.current.length&&enabledRef.current){const task=queue.current.shift()!;if(task.userId!==userRef.current){task.reject(new Error('El perfil cambió.'));continue;}const abort=new AbortController();controller.current=abort;
   try{let bytes=await storedAudio(task.userId,task.text);if(!bytes){const response=await fetch('/api/speech',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:task.text}),signal:abort.signal});if(!response.ok)throw new Error('Voz temporalmente no disponible');bytes=await response.arrayBuffer();void storeAudio(task.userId,task.text,bytes);}if(task.userId!==userRef.current||!enabledRef.current)throw new Error('La lectura se desactivó.');while(cache.current.size>=24)cache.current.delete(cache.current.keys().next().value!);cache.current.set(task.text,bytes);task.resolve(bytes);
   }catch(e){task.reject(e as Error);}finally{if(requests.current.get(task.text)?.id===task.id)requests.current.delete(task.text);controller.current=null;}
  }}finally{running.current=false;}
 },[]);
 const load=useCallback((text:string,priority=false)=>{const input=spokenText(text).slice(0,3500);if(!enabledRef.current)return Promise.reject(new Error('La lectura no está activada.'));const bytes=cache.current.get(input);if(bytes)return Promise.resolve(bytes);const pending=requests.current.get(input);if(pending){if(priority){const i=queue.current.findIndex(q=>q.text===input);if(i>0)queue.current.unshift(queue.current.splice(i,1)[0]);}return pending.promise;}const id=++serial.current;const promise=new Promise<ArrayBuffer>((resolve,reject)=>{const item={id,text:input,userId:userRef.current,resolve,reject};if(priority)queue.current.unshift(item);else queue.current.push(item);});requests.current.set(input,{promise,id});void pump();return promise;},[pump]);
 const preload=useCallback((texts:string[])=>{if(enabledRef.current)for(const text of texts.filter(Boolean))void load(text).catch(()=>{});},[load]);
 const register=useCallback((id:string,clip:Clip)=>{clips.current.set(id,clip);preload([clip.text]);return()=>{clips.current.delete(id);};},[preload]);
 const current=useCallback(()=>{
  const scope=document.querySelector('.modal[open]')??document.querySelector('.discovery-slide.is-active')??document.querySelector('main');if(!scope)return null;
  const markers=[...scope.querySelectorAll<HTMLElement>('[data-speech-id]')];let best:{id:string;text:string;label:string}|null=null,distance=Infinity;
  for(const marker of markers){const id=marker.dataset.speechId!,clip=clips.current.get(id);if(!clip)continue;const rect=marker.parentElement!.getBoundingClientRect();const delta=rect.bottom<80?Infinity:Math.abs(Math.max(80,rect.top)-100);if(delta<distance){distance=delta;best={id,...clip};}}
  if(!best){const text=[...scope.querySelectorAll('h1,.page-intro p,.teacher-intro p')].map(el=>el.textContent?.trim()).filter(Boolean).join('. ');if(text)best={id:'page',text,label:'Escuchar esta pantalla'};}
  return best;
 },[]);
 useEffect(()=>{stop();return stop;},[pathname,stop]);
 useEffect(()=>{if(!enabled)return;const frame=requestAnimationFrame(()=>{const clip=current();if(clip)preload([clip.text]);});return()=>cancelAnimationFrame(frame);},[pathname,enabled,current,preload]);
 useEffect(()=>{if(!enabled){stop();controller.current?.abort();for(const task of queue.current)task.reject(new Error('Lectura desactivada.'));queue.current=[];requests.current.clear();}else preload([...clips.current.values()].map(c=>c.text));},[enabled,preload,stop]);
 useEffect(()=>{cache.current.clear();if(previousUser.current&&previousUser.current!==userId){controller.current?.abort();for(const task of queue.current)task.reject(new Error('El perfil cambió.'));queue.current=[];requests.current.clear();}previousUser.current=userId;stop();},[userId,stop]);
 useEffect(()=>()=>{controller.current?.abort();void context.current?.close();},[]);
 const say=useCallback((id:string,text:string)=>{
  if(!enabled)return;stop();const token=generation.current,input=spokenText(text).slice(0,3500);setActive(id);setSource('ai');setLoading(true);
  const deviceVoice=()=>{if(token!==generation.current)return;setLoading(false);setSource('device');if(!native){setActive(null);setError('No pudimos iniciar la lectura. Puedes reintentar.');return;}const speech=new SpeechSynthesisUtterance(input);speech.lang='es-MX';speech.rate=.95;const voice=window.speechSynthesis.getVoices().find(v=>v.lang.toLowerCase()==='es-mx')??window.speechSynthesis.getVoices().find(v=>v.lang.startsWith('es'));if(voice)speech.voice=voice;utterance.current=speech;speech.onend=()=>{if(token===generation.current)setActive(null);};speech.onerror=()=>{if(token===generation.current){setActive(null);setError('No pudimos iniciar la voz.');}};window.speechSynthesis.speak(speech);};
  if(!AudioEngine){deviceVoice();return;}try{if(!context.current||context.current.state==='closed')context.current=new AudioEngine();}catch{deviceVoice();return;}
  const engine=context.current,resumed=engine.resume();void(async()=>{try{await resumed;const bytes=await load(input,true);const buffer=await engine.decodeAudioData(bytes.slice(0));if(token!==generation.current)return;const node=engine.createBufferSource();node.buffer=buffer;node.connect(engine.destination);player.current=node;setLoading(false);node.onended=()=>{node.disconnect();if(token===generation.current){player.current=null;setActive(null);}};node.start();}catch{deviceVoice();}})();
 },[enabled,AudioEngine,native,stop,load]);
 const value=useMemo(()=>({enabled,available,active,loading,source,error,say,stop,register,preload,current}),[enabled,available,active,loading,source,error,say,stop,register,preload,current]);
 return <Context value={value}>{children}</Context>;
}
export function useSpeech(){const state=useContext(Context);if(!state)throw new Error('Falta SpeechProvider');return state;}
