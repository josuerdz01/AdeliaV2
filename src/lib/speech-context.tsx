import {createContext,useCallback,useContext,useEffect,useRef,useState} from 'react';
import type {ReactNode} from 'react';
import {useLocation} from 'react-router-dom';
import {spokenText} from './speech';
type SpeechState={available:boolean;active:string|null;loading:boolean;source:'ai'|'device';error:string;say:(id:string,text:string)=>void;stop:()=>void};
const Context=createContext<SpeechState|null>(null);
export function SpeechProvider({children}:{children:ReactNode}){
 const {pathname}=useLocation();const [active,setActive]=useState<string|null>(null),[loading,setLoading]=useState(false),[source,setSource]=useState<'ai'|'device'>('ai'),[error,setError]=useState('');
 const utterance=useRef<SpeechSynthesisUtterance|null>(null),context=useRef<AudioContext|null>(null),player=useRef<AudioBufferSourceNode|null>(null),request=useRef<AbortController|null>(null),generation=useRef(0),cache=useRef(new Map<string,ArrayBuffer>());
 const AudioEngine=typeof window==='undefined'?undefined:(window.AudioContext??(window as Window&{webkitAudioContext?:typeof AudioContext}).webkitAudioContext);
 const native=typeof window!=='undefined'&&'speechSynthesis'in window&&'SpeechSynthesisUtterance'in window,available=!!AudioEngine||native;
 const stop=useCallback(()=>{generation.current++;request.current?.abort();request.current=null;if(player.current){player.current.onended=null;try{player.current.stop();}catch{/* La fuente ya terminó. */}player.current.disconnect();player.current=null;}utterance.current=null;if('speechSynthesis'in window)window.speechSynthesis.cancel();setActive(null);setLoading(false);setError('');},[]);
 useEffect(()=>{stop();return stop;},[pathname,stop]);
 useEffect(()=>()=>{void context.current?.close();},[]);
 const say=useCallback((id:string,text:string)=>{
  stop();const token=generation.current,input=spokenText(text);setActive(id);setSource('ai');setLoading(true);
  const deviceVoice=()=>{
   if(token!==generation.current)return;setLoading(false);setSource('device');
   if(!native){setActive(null);setError('No pudimos iniciar la lectura. Puedes intentarlo de nuevo.');return;}
   const speech=new SpeechSynthesisUtterance(input);speech.lang='es-MX';speech.rate=.95;
   const voices=window.speechSynthesis.getVoices();const voice=voices.find(v=>v.lang.toLowerCase()==='es-mx')??voices.find(v=>v.lang.startsWith('es'));if(voice)speech.voice=voice;
   utterance.current=speech;speech.onend=()=>{if(token===generation.current){utterance.current=null;setActive(null);}};
   speech.onerror=()=>{if(token===generation.current){setActive(null);setError('No pudimos iniciar la voz. Puedes reintentar o usar tu lector de pantalla.');}};
   try{window.speechSynthesis.speak(speech);}catch{setActive(null);setError('No pudimos iniciar la lectura.');}
  };
  if(!AudioEngine){deviceVoice();return;}
  // Activar el contexto en el toque del usuario permite reproducir en Safari
  // aunque el audio llegue después de una solicitud a la API.
  try{if(!context.current||context.current.state==='closed')context.current=new AudioEngine();}catch{deviceVoice();return;}
  const engine=context.current;const resumed=engine.resume();const controller=new AbortController();request.current=controller;
  void (async()=>{
   try{
    await resumed;let bytes=cache.current.get(input);
    if(!bytes){const response=await fetch('/api/speech',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:input}),signal:controller.signal});if(!response.ok)throw new Error('Voz temporalmente no disponible');bytes=await response.arrayBuffer();if(token!==generation.current)return;while(cache.current.size>=8)cache.current.delete(cache.current.keys().next().value!);cache.current.set(input,bytes);}
    const buffer=await engine.decodeAudioData(bytes.slice(0));if(token!==generation.current)return;
    const node=engine.createBufferSource();node.buffer=buffer;node.connect(engine.destination);player.current=node;request.current=null;setLoading(false);
    node.onended=()=>{node.disconnect();if(token===generation.current){player.current=null;setActive(null);}};node.start();
   }catch{if(!controller.signal.aborted)deviceVoice();}
  })();
 },[AudioEngine,native,stop]);
 return <Context value={{available,active,loading,source,error,say,stop}}>{children}</Context>;
}
export function useSpeech(){const context=useContext(Context);if(!context)throw new Error('Falta SpeechProvider');return context;}
