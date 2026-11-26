import {useEffect,useId,useRef} from 'react';
import {Square,Volume2} from 'lucide-react';
import {useSpeech} from '../lib/speech-context';
export function ReadAloud({text,label='Escuchar',className=''}:{text:string;label?:string;className?:string}){
 const id=useId(),speech=useSpeech();const active=speech.active===id;const activeRef=useRef(active);activeRef.current=active;
 useEffect(()=>()=>{if(activeRef.current)speech.stop();},[speech.stop]);
 return <div className={`read-aloud-control ${className}`}><button type="button" className="speech-button" disabled={!speech.available} aria-pressed={active} onClick={()=>active?speech.stop():speech.say(id,text)}>{active?<Square size={17}/>:<Volume2 size={18}/>}<span>{active?'Detener lectura':speech.available?label:'Voz no disponible'}</span></button>{speech.error&&<small role="alert">{speech.error}</small>}</div>;
}
