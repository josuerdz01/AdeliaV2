import {useEffect,useId,useRef,useState} from 'react';
import {LoaderCircle,Mic,RotateCw,Square} from 'lucide-react';
import {useLocation} from 'react-router-dom';
import {recognitionConstructor,dictatedText} from '../lib/speech';
import type {BrowserRecognition} from '../lib/speech';
import {canRecord,recordDictation} from '../lib/audio-dictation';
import type {DictationState} from '../lib/audio-dictation';
import {useSpeech} from '../lib/speech-context';
import {useApp} from '../lib/app-context';
export function VoiceTextarea({label,value,onChange,required=false,disabled=false,dictation=false,maxLength=1500,placeholder,rows=4,onListeningChange}:{label:string;value:string;onChange:(value:string)=>void;required?:boolean;disabled?:boolean;dictation?:boolean;maxLength?:number;placeholder?:string;rows?:number;onListeningChange?:(listening:boolean)=>void}){
 const {pathname}=useLocation(),{data}=useApp(),{stop}=useSpeech();
 const id=useId(),textarea=useRef<HTMLTextAreaElement>(null),recognition=useRef<BrowserRecognition|null>(null),audio=useRef<ReturnType<typeof recordDictation>|null>(null),timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 const [state,setState]=useState<DictationState>('idle'),[error,setError]=useState(''),[retryable,setRetryable]=useState(false);
 const recordAvailable=!!data?.aiAvailable&&canRecord(),supported=recordAvailable||!!recognitionConstructor();
 const changeRef=useRef(onChange),listeningRef=useRef(onListeningChange);changeRef.current=onChange;listeningRef.current=onListeningChange;
 function transition(next:DictationState){setState(next);listeningRef.current?.(next!=='idle');}
 function cancel(){clearTimeout(timer.current);audio.current?.cancel();audio.current=null;const current=recognition.current;recognition.current=null;if(current){current.onresult=null;current.onstart=null;current.onend=null;current.onerror=null;current.abort();}listeningRef.current?.(false);}
 useEffect(()=>{setState('idle');return cancel;},[pathname]);
 useEffect(()=>{if(disabled||!dictation){cancel();setState('idle');setRetryable(false);}},[disabled,dictation]);
 function toggle(){
  if(state==='processing')return;
  if(state==='starting'||state==='listening'){
   if(audio.current)audio.current.stop();
   else if(recognition.current){const current=recognition.current;transition('processing');try{current.stop();}catch{cancel();transition('idle');return;}clearTimeout(timer.current);timer.current=setTimeout(()=>{if(recognition.current===current){cancel();transition('idle');}},1500);}
   return;
  }
  stop();setError('');setRetryable(false);audio.current?.cancel();audio.current=null;
  const base=value;
  if(recordAvailable){audio.current=recordDictation({state:transition,text:text=>{changeRef.current([base.trimEnd(),text].filter(Boolean).join(' ').slice(0,maxLength));textarea.current?.focus();},error:(message,retry)=>{setError(message);setRetryable(retry);}});return;}
  const Constructor=recognitionConstructor();if(!Constructor)return;
  const instance=new Constructor();recognition.current=instance;
  instance.lang='es-MX';instance.continuous=true;instance.interimResults=true;transition('starting');
  const finish=()=>{if(recognition.current!==instance)return;recognition.current=null;clearTimeout(timer.current);transition('idle');};
  instance.onstart=()=>{if(recognition.current!==instance)return;clearTimeout(timer.current);transition('listening');timer.current=setTimeout(()=>{instance.stop();finish();},60000);};
  // Mostrar también las palabras provisionales conserva la última frase al detener o perder conexión.
  instance.onresult=event=>{if(recognition.current===instance)changeRef.current(dictatedText(base,event.results,maxLength,true));};
  instance.onerror=event=>{if(recognition.current!==instance)return;setError(event.error==='not-allowed'||event.error==='service-not-allowed'?'No se permitió el micrófono. Habilítalo en el navegador y reintenta.':event.error==='no-speech'?'No se detectó voz. Puedes volver a dictar.':event.error==='audio-capture'?'No encontramos un micrófono disponible.':'El dictado se interrumpió. Tu texto se conserva; puedes reintentar.');finish();instance.abort();};
  instance.onend=finish;
  try{instance.start();timer.current=setTimeout(()=>{if(recognition.current===instance){setError('El micrófono no respondió. Revisa sus permisos y vuelve a intentarlo.');finish();instance.abort();}},20000);}catch{finish();setError('No pudimos iniciar el dictado. Puedes reintentar o escribir tu explicación.');}
 }
 const busy=state!=='idle';
 return <div className="voice-field"><label className="field-label" htmlFor={id}>{label}{required&&<span className="required-label">Obligatorio</span>}</label><textarea ref={textarea} id={id} value={value} onChange={e=>{if(retryable){audio.current?.cancel();audio.current=null;setRetryable(false);}onChange(e.target.value);}} required={required} disabled={disabled} readOnly={busy} maxLength={maxLength} rows={rows} placeholder={placeholder} aria-describedby={`${id}-note${error?` ${id}-error`:''}`}/>
 {dictation&&<div className="dictation-controls"><button className="speech-button" type="button" disabled={disabled||!supported||state==='processing'} aria-pressed={busy} onClick={toggle}>{state==='processing'?<LoaderCircle className="spin" size={18}/>:busy?<Square size={16}/>:<Mic size={18}/>}<span>{state==='processing'?'Convirtiendo a texto…':busy?'Detener dictado':'Dictar mi explicación'}</span></button><span role="status">{state==='starting'?'Permite el micrófono para comenzar.':state==='listening'?'Escuchando. Pulsa Detener para revisar tu texto. Máximo un minuto.':state==='processing'?'Estamos preparando tu texto.':!supported?'Puedes escribir o usar el dictado del teclado.':''}</span>{retryable&&state==='idle'&&<button type="button" className="quiet-button" disabled={disabled} onClick={()=>{setError('');setRetryable(false);audio.current?.retry();}}><RotateCw size={16}/>Reintentar transcripción</button>}</div>}
 <small id={`${id}-note`} className="muted">{dictation?(recordAvailable?'Al detener, tu audio se envía a OpenAI para convertirlo en texto. Revisa el resultado antes de enviarlo.':'El dictado usa el servicio de voz del navegador. Revisa el texto antes de enviarlo.'):'Puedes escribir una explicación breve con tus propias palabras.'}</small>{error&&<small id={`${id}-error`} className="inline-error" role="alert">{error}</small>}
 </div>;
}
