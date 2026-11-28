import {MASCOT_AVATAR} from '../lib/brand';
import type {CSSProperties} from 'react';
import {Link} from 'react-router-dom';
import {BookOpen,Check,ChevronRight,Lightbulb} from 'lucide-react';
import type {AttemptResult} from '../../shared/types';
import {AnimatedIcon} from './animated-icon';
import {Modal} from './modal';
import {Button} from './ui';
import {ReadAloud} from './read-aloud';

export function LessonFeedback({result,hasTransfer,onTransfer,onClose}:{result:AttemptResult;hasTransfer:boolean;onTransfer:()=>void;onClose:()=>void}){
 const title=result.correct?result.completed?'¡Un descubrimiento completado!':'Tu idea está tomando forma.':'Probemos otra manera de verlo.';
 const actions=(<div className="discovery-feedback-actions">{result.correct&&!result.completed&&hasTransfer?<Button onClick={onTransfer}>Probar con un reto nuevo<ChevronRight size={18}/></Button>:result.completed?<Link className="button button-primary" to="/perfil">Ver mi avance<ChevronRight size={18}/></Link>:<Button onClick={onClose}>Volver a intentarlo<ChevronRight size={18}/></Button>}
    {result.correct&&<button className="quiet-button" onClick={onClose}>Volver al descubrimiento</button>}
   </div>);
 return <Modal footer={actions} title={result.correct?'Un pequeño descubrimiento':'Sigamos descubriendo'} variant="sheet" onClose={onClose}>
  <div className={`discovery-feedback ${result.correct?'is-correct':'is-retry'}`}>
   {result.correct&&<div className="discovery-confetti" aria-hidden="true">{Array.from({length:18},(_,i)=><i key={i} style={{'--piece':i,'--turn':`${(i%2?1:-1)*(90+i*23)}deg`} as CSSProperties}/>)}</div>}
   <div className="discovery-mascot"><img src={MASCOT_AVATAR} alt=""/><span>{result.correct?<AnimatedIcon name="checkCircle" size={27}/>:<Lightbulb size={25}/>}</span></div>
   <span className="discovery-outcome">{result.correct?<><Check size={16}/>¡Respuesta correcta!</>:'Cada intento te acerca'}</span>
   <h3>{title}</h3>
   <p>{result.feedback}</p><ReadAloud label="Escuchar esta retroalimentación" text={`${result.correct?'Respuesta correcta.':'Cada intento te acerca.'} ${title} ${result.feedback} ${result.reasoning?.feedback??''} ${result.reasoning?.miniLesson?.explanation??''} ${result.reasoning?.miniLesson?.prompt??''}`}/>
   {result.reasoning&&<aside className={`reasoning-note reasoning-${result.reasoning.status}`}>
    <span className="reasoning-note-icon"><AnimatedIcon name={result.reasoning.status==='clear'?'sparkles':'lightbulb'} size={20}/></span>
    <div><strong>{!result.correct?(result.reasoning.source==='openai'?'Una observación sobre tu razonamiento':'Una pista para seguir'):result.reasoning.status==='clear'?'Tu explicación conecta la idea':result.reasoning.status==='developing'?'Afinemos tu explicación':'Tu acierto sigue registrado'}</strong><p>{result.reasoning.feedback}</p></div>
   </aside>}
   {!result.correct&&result.reasoning?.miniLesson&&<aside className="reasoning-note mini-lesson"><span className="reasoning-note-icon"><BookOpen size={20}/></span><div><strong>Una idea antes de volver a intentar</strong><p>{result.reasoning.miniLesson.explanation}</p><p className="mini-lesson-prompt">{result.reasoning.miniLesson.prompt}</p></div></aside>}

  </div>
 </Modal>;
}
