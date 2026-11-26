import {useEffect,useId,useRef} from 'react';
import {LoaderCircle,Square,Volume2} from 'lucide-react';
import {useSpeech} from '../lib/speech-context';
export function ReadAloud({text,label='Escuchar',className=''}:{text:string;label?:string;className?:string}){
 const id=useId(),speech=useSpeech();const active=speech.active===id;const activeRef=useRef(active);activeRef.current=active;
 useEffect(()=>()=>{if(activeRef.current)speech.stop();},[speech.stop]);
 return <div className={`read-aloud-control ${className}`}><div className="read-aloud-row"><button type="button" className="speech-button read-aloud-button" disabled={!speech.available} aria-pressed={active} aria-label={active?speech.loading?'Cancelar preparación de la voz':'Detener lectura':label} onClick={()=>active?speech.stop():speech.say(id,text)}>{active&&speech.loading?<LoaderCircle size={16} className="spin"/>:active?<Square size={14}/>:<Volume2 size={16}/>}<span>{active?speech.loading?'Preparando voz…':'Detener':speech.available?label:'Voz no disponible'}</span></button><small className="speech-disclosure" aria-live="polite">{active&&speech.source==='device'?'Voz del dispositivo':'Voz de IA'}</small></div>{speech.error&&<small role="alert">{speech.error}</small>}</div>;
}
