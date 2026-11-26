import {createContext,useCallback,useContext,useEffect,useRef,useState} from 'react';
import type {ReactNode} from 'react';
import {useLocation} from 'react-router-dom';
import {spokenText} from './speech';
type SpeechState={available:boolean;active:string|null;error:string;say:(id:string,text:string)=>void;stop:()=>void};
const Context=createContext<SpeechState|null>(null);
export function SpeechProvider({children}:{children:ReactNode}){
 const {pathname}=useLocation();const [active,setActive]=useState<string|null>(null),[error,setError]=useState('');
 const utterance=useRef<SpeechSynthesisUtterance|null>(null);
 const available=typeof window!=='undefined'&&'speechSynthesis'in window&&'SpeechSynthesisUtterance'in window;
 const stop=useCallback(()=>{utterance.current=null;if('speechSynthesis'in window)window.speechSynthesis.cancel();setActive(null);setError('');},[]);
 useEffect(()=>{stop();return()=>{utterance.current=null;if('speechSynthesis'in window)window.speechSynthesis.cancel();};},[pathname,stop]);
 const say=useCallback((id:string,text:string)=>{
  stop();if(!available){setError('La lectura en voz alta no está disponible en este navegador.');return;}
  const speech=new SpeechSynthesisUtterance(spokenText(text));speech.lang='es-MX';speech.rate=.95;
  const voices=window.speechSynthesis.getVoices();const voice=voices.find(v=>v.lang.toLowerCase()==='es-mx')??voices.find(v=>v.lang.startsWith('es'));if(voice)speech.voice=voice;
  utterance.current=speech;setActive(id);
  speech.onend=()=>{if(utterance.current===speech){utterance.current=null;setActive(null);}};
  speech.onerror=event=>{if(utterance.current===speech){utterance.current=null;setActive(null);if(!['canceled','interrupted'].includes(event.error))setError('No pudimos iniciar la voz. Puedes intentarlo de nuevo o usar tu lector de pantalla.');}};
  try{window.speechSynthesis.speak(speech);}catch{utterance.current=null;setActive(null);setError('No pudimos iniciar la lectura en voz alta.');}
 },[available,stop]);
 return <Context value={{available,active,error,say,stop}}>{children}</Context>;
}
export function useSpeech(){const context=useContext(Context);if(!context)throw new Error('Falta SpeechProvider');return context;}
