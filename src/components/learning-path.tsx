import {Link} from 'react-router-dom';
import {Check,ChevronRight} from 'lucide-react';
import {lessonById} from '../../shared/content';
import type {LearningStep} from '../../shared/types';
export function LearningPath({steps,completed=[]}:{steps:LearningStep[];completed?:string[]}){
 function item(step:LearningStep,index:number){const lesson=lessonById(step.lessonId);if(!lesson)return null;const done=completed.includes(step.lessonId);return <li key={step.lessonId} className={done?'is-completed':''}><span className="path-step-number" aria-label={`Paso ${index+1}${done?', completado':''}`}>{done?<Check size={18}/>:index+1}</span><div><span className="eyebrow">{step.level===1?'Reglas y textos breves':step.level===2?'Conecta y aplica':'Explora varias variables'}</span><Link to={`/leccion/${lesson.id}`}><strong>{lesson.title}</strong><ChevronRight size={17}/></Link><p>{step.support}</p></div></li>;}
 return <section className="learning-path surface-card" aria-label="Tu ruta sugerida"><h2>Un descubrimiento a la vez.</h2><p>Sigue las actividades sugeridas o elige otro tema cuando quieras. Cada intento te ayuda a decidir qué practicar.</p><ol>{steps.slice(0,3).map(item)}</ol>{steps.length>3&&<details><summary>Ver los siguientes descubrimientos</summary><ol start={4}>{steps.slice(3).map((step,i)=>item(step,i+3))}</ol></details>}</section>;
}
