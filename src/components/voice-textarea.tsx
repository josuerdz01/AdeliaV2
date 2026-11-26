import {useEffect,useId,useRef,useState} from 'react';
import {Mic,Square} from 'lucide-react';
import {useLocation} from 'react-router-dom';
import {recognitionConstructor,dictatedText} from '../lib/speech';
import type {BrowserRecognition} from '../lib/speech';
import {useSpeech} from '../lib/speech-context';
export function VoiceTextarea({label,value,onChange,required=false,disabled=false,dictation=false,maxLength=1500,placeholder,rows=4,onListeningChange}:{label:string;value:string;onChange:(value:string)=>void;required?:boolean;disabled?:boolean;dictation?:boolean;maxLength?:number;placeholder?:string;rows?:number;onListeningChange?:(listening:boolean)=>void}){
 const {pathname}=useLocation();
 const id=useId(),textarea=useRef<HTMLTextAreaElement>(null),recognition=useRef<BrowserRecognition|null>(null);
 const [listening,setListening]=useState(false),[starting,setStarting]=useState(false),[error,setError]=useState('');
 const {stop}=useSpeech();const supported=!!recognitionConstructor();
 const changeRef=useRef(onChange),listeningRef=useRef(onListeningChange);changeRef.current=onChange;listeningRef.current=onListeningChange;
 useEffect(()=>{setListening(false);setStarting(false);return()=>{const current=recognition.current;recognition.current=null;if(current){current.onresult=null;current.onstart=null;current.onend=null;current.onerror=null;current.abort();}listeningRef.current?.(false);};},[pathname]);
 useEffect(()=>{if(disabled||!dictation)recognition.current?.stop();},[disabled,dictation]);
 function toggle(){
  if(recognition.current){recognition.current.stop();return;}
  const Constructor=recognitionConstructor();if(!Constructor)return;
  stop();setError('');const instance=new Constructor(),base=value;recognition.current=instance;
  instance.lang='es-MX';instance.continuous=true;instance.interimResults=true;setStarting(true);listeningRef.current?.(true);
  instance.onstart=()=>{setStarting(false);setListening(true);};
  instance.onresult=event=>changeRef.current(dictatedText(base,event.results,maxLength));
  instance.onerror=event=>setError(event.error==='not-allowed'||event.error==='service-not-allowed'?'No se permitió el micrófono. Habilítalo en el navegador o escribe tu explicación.':event.error==='no-speech'?'No se detectó voz. Puedes volver a dictar o escribir.':event.error==='audio-capture'?'No encontramos un micrófono disponible. Puedes escribir tu explicación.':'El dictado se interrumpió. Tu texto se conserva; puedes reintentar o escribir.');
  instance.onend=()=>{recognition.current=null;setListening(false);setStarting(false);listeningRef.current?.(false);};
  try{instance.start();}catch{recognition.current=null;setStarting(false);setListening(false);listeningRef.current?.(false);setError('No pudimos iniciar el dictado. Puedes escribir tu explicación.');}
 }
 return <div className="voice-field"><label className="field-label" htmlFor={id}>{label}{required&&<span className="required-label">Obligatorio</span>}</label><textarea ref={textarea} id={id} value={value} onChange={e=>onChange(e.target.value)} required={required} disabled={disabled} readOnly={listening||starting} maxLength={maxLength} rows={rows} placeholder={placeholder} aria-describedby={`${id}-note${error?` ${id}-error`:''}`}/>
 {dictation&&<div className="dictation-controls"><button className="speech-button" type="button" disabled={disabled||!supported} aria-pressed={listening||starting} onClick={toggle}>{listening||starting?<Square size={16}/>:<Mic size={18}/>}<span>{listening||starting?'Detener dictado':'Dictar mi explicación'}</span></button><span role="status">{starting?'Esperando al micrófono…':listening?'Escuchando. Detén el dictado para revisar y enviar.':!supported?'Este navegador no admite dictado. Puedes escribir o usar el dictado del teclado.':''}</span></div>}
 <small id={`${id}-note`} className="muted">{dictation?'El dictado usa el servicio de voz del navegador y puede enviarle audio. Revisa el texto antes de enviarlo.':'Puedes escribir una explicación breve con tus propias palabras.'}</small>{error&&<small id={`${id}-error`} className="inline-error" role="alert">{error}</small>}
 </div>;
}
