import {lazy,Suspense,useEffect,useRef,useState} from 'react';
import {Link,useParams} from 'react-router-dom';
import {Bookmark,Check,ChevronRight,Clock,Lightbulb} from 'lucide-react';
import {lessonById,transferFor} from '../../shared/content';
import {BackHeader,Button,MascotNote} from '../components/ui';
import {DiscoveryLab} from '../components/discovery-lab';
import {isActivity} from '../../shared/activities';
import {FractionsLab} from '../components/fractions-lab';
import {SeesawLab} from '../components/seesaw-lab';
import {RobotLab} from '../components/robot-lab';
import {LessonFeedback} from '../components/lesson-feedback';
import {AiLoader} from '../components/ai-loader';
import {Modal} from '../components/modal';
import {ReadAloud} from '../components/read-aloud';
import {VoiceTextarea} from '../components/voice-textarea';
import {useApp} from '../lib/app-context';
import {api,post} from '../lib/api';
import type {AttemptResult,Progress} from '../../shared/types';
const BulbLab=lazy(()=>import('../components/bulb-lab').then(m=>({default:m.BulbLab})));
const OpticsLab=lazy(()=>import('../components/optics-lab').then(m=>({default:m.OpticsLab})));
const scrollBehavior=():ScrollBehavior=>matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth';
export function LessonPage(){
 const {id='fracciones'}=useParams();const lesson=lessonById(id);const {data,setProgress,toast}=useApp();
 const [answer,setAnswer]=useState<number|null>(null),[explanation,setExplanation]=useState(''),[hints,setHints]=useState(0),[busy,setBusy]=useState(false),[error,setError]=useState(''),[result,setResult]=useState<AttemptResult|null>(null),[showFeedback,setShowFeedback]=useState(false),[phase,setPhase]=useState<'practice'|'transfer'>('practice');
 const [dictating,setDictating]=useState(false);
 const newestHint=useRef<HTMLDivElement>(null),answerButton=useRef<HTMLButtonElement>(null),questionHeading=useRef<HTMLHeadingElement>(null),successSummary=useRef<HTMLDivElement>(null);
 useEffect(()=>{setAnswer(null);setExplanation('');setHints(0);setError('');setResult(null);setShowFeedback(false);setPhase('practice');window.scrollTo(0,0);},[id]);
 useEffect(()=>{if(!hints)return;const frame=requestAnimationFrame(()=>{newestHint.current?.focus({preventScroll:true});newestHint.current?.scrollIntoView({behavior:scrollBehavior(),block:'center'});});return()=>cancelAnimationFrame(frame);},[hints]);
 if(!lesson)return <main className="page"><BackHeader title="Descubrimiento" to="/laboratorios"/><h1>Esta pregunta todavía está por descubrir.</h1><Link to="/laboratorios" className="button button-primary">Explorar laboratorios</Link></main>;
 const transferExercise=transferFor(id);const exercise=transferExercise&&phase==='transfer'?transferExercise:lesson;
 async function submit(){if(answer===null||busy||dictating)return;if(!explanation.trim()){setError('Cuéntanos cómo llegaste a tu idea antes de comprobarla.');return;}setBusy(true);setError('');try{const response=await post<AttemptResult&{progress:Progress}>('/attempts',{lessonId:id,answer,explanation,hints,clientId:crypto.randomUUID(),phase});setResult(response);setProgress(response.progress);setShowFeedback(true);}catch(e){setError((e as Error).message);}finally{setBusy(false);}}
 async function save(){try{const r=await api<{progress:Progress}>(`/saved/${id}`,{method:'PUT',body:JSON.stringify({saved:!data?.progress.saved.includes(id)})});setProgress(r.progress);toast(r.progress.saved.includes(id)?'Guardado en Mi perfil.':'Quitado de guardados.');}catch(e){toast((e as Error).message);}}
 function transfer(){setPhase('transfer');setResult(null);setShowFeedback(false);setHints(0);setAnswer(null);setExplanation('');requestAnimationFrame(()=>{questionHeading.current?.focus({preventScroll:true});document.getElementById('lesson-question')?.scrollIntoView({behavior:scrollBehavior(),block:'start'});});}
 function closeFeedback(){setShowFeedback(false);if(!result?.correct)setResult(null);requestAnimationFrame(()=>{const target=result?.correct?successSummary.current:answerButton.current;target?.focus({preventScroll:true});});}
 function revealHint(){setHints(h=>Math.min(lesson!.hints.length,h+1));}
 return <main className={`page lesson-page lesson-${id}`}>
  <BackHeader title={lesson.category} to="/laboratorios"><button className="icon-button" aria-label="Guardar en mi perfil" onClick={()=>void save()}><Bookmark size={20} fill={data?.progress.saved.includes(id)?'currentColor':'none'}/></button></BackHeader>
  <header className="lesson-heading"><div className="tag-list"><span className={`tag tone-${lesson.color}`}>{lesson.eyebrow}</span><span className="tag"><Clock size={14}/>{lesson.minutes} min</span></div><h1>{lesson.title}</h1><p>{lesson.description}</p></header>
  <div className="lesson-layout"><div className="lesson-experiment">
   {id==='balanza'?<SeesawLab key={id} nonvisual={data?.profile.accessibility?.vision==='nonvisual'}/>:id==='robot'?<RobotLab key={id} nonvisual={data?.profile.accessibility?.vision==='nonvisual'}/>:isActivity(id)?<DiscoveryLab key={id} id={id}/>:id==='foco'?<Suspense fallback={<div className="experiment-loading">Preparando el foco 3D…</div>}><BulbLab transfer={phase==='transfer'} nonvisual={data?.profile.accessibility?.vision==='nonvisual'}/></Suspense>:id==='fracciones'&&phase==='practice'?<FractionsLab nonvisual={data?.profile.accessibility?.vision==='nonvisual'}/>:id==='optica'?<Suspense fallback={<div className="experiment-loading">Preparando el laboratorio 3D…</div>}><OpticsLab/></Suspense>:<article className="reading-card"><img src={`/assets/${lesson.image}`} alt={lesson.eyebrow}/><div><span className="eyebrow">{phase==='transfer'?'Lleva tu descubrimiento más lejos':'Observa, lee y conecta'}</span><h2>{phase==='transfer'?'¿Puedes explicarlo en otro contexto?':lesson.eyebrow}</h2><p>{phase==='transfer'?'Ahora prueba con otras cantidades, sin las barras del laboratorio. Observa qué permanece igual en tu procedimiento.':lesson.text}</p></div></article>}
  </div><section className="lesson-question surface-card" id="lesson-question">
   <span className="eyebrow">{phase==='transfer'?'Un reto nuevo, sin pistas':'Tu turno de descubrir'}</span><h2 ref={questionHeading} tabIndex={-1}>{exercise.question}</h2><ReadAloud label="Escuchar actividad y opciones" text={`${phase==='practice'?lesson.text:'Un reto nuevo.'} ${exercise.question}. ${exercise.options.map((option,i)=>`Opción ${String.fromCharCode(65+i)}: ${option}`).join('. ')}`}/>
   <div className="choice-list">{exercise.options.map((option,i)=><button key={option} ref={answer===i?answerButton:undefined} className={answer===i?`selected ${result?.correct?'answer-correct':''}`:''} disabled={busy||!!result?.correct} onClick={()=>{setAnswer(i);setResult(null);}}><span><b className="option-letter">{String.fromCharCode(65+i)}</b>{option}</span><span className="choice-radio">{answer===i&&<Check size={14}/>}</span></button>)}</div>
   <VoiceTextarea label="¿Cómo llegaste a esa idea?" required rows={3} disabled={busy||!!result?.correct} placeholder="Relacioné… Me di cuenta de que…" value={explanation} onChange={setExplanation} dictation={data?.profile.accessibility?.dictation} onListeningChange={setDictating}/>
   <small className="muted explanation-note">El acierto depende de tu respuesta. Escribe o dicta una explicación, aunque sea breve, para poder comprobar tu idea.</small>
   {hints>0&&<div className="hint-list">{lesson.hints.slice(0,hints).map((hint,i)=><div className={`lesson-hint ${i===hints-1?'is-new':''}`} key={hint} ref={i===hints-1?newestHint:undefined} tabIndex={-1} role="region" aria-label={`Pista ${i+1}`}><MascotNote tone={i===hints-1?'honey':'mint'}><strong>Pista {i+1}</strong>{hint}</MascotNote></div>)}<ReadAloud label="Escuchar mis pistas" text={lesson.hints.slice(0,hints).map((hint,i)=>`Pista ${i+1}. ${hint}`).join(' ')}/>{!result?.correct&&hints<lesson.hints.length&&<button className="quiet-button next-hint" disabled={busy} onClick={revealHint}>Ver la siguiente pista<ChevronRight size={17}/></button>}</div>}
   {error&&<div className="inline-error" role="alert">{error}</div>}
   {result?.correct&&<div className="lesson-success-summary" ref={successSummary} tabIndex={-1} role="region" aria-label="Tu respuesta correcta"><span><Check size={19}/><strong>¡Respuesta correcta!</strong></span><p>{result.reasoning?.status==='developing'?'Acertaste. Te dejamos una idea para afinar tu explicación.':result.completed?'Este descubrimiento ya cuenta en tu avance.':'Ya puedes llevar tu idea a un reto nuevo.'}</p></div>}
   <div className="lesson-submit" role="group" aria-label="Acciones del ejercicio">{result?.correct?<><button className="button button-secondary" onClick={()=>setShowFeedback(true)}>Ver mi descubrimiento</button>{!result.completed&&transferExercise?<Button onClick={transfer}>Probar con un reto nuevo<ChevronRight size={18}/></Button>:<Link className="button button-primary" to="/inicio">Continuar mi ruta<ChevronRight size={18}/></Link>}</>:<><Button disabled={answer===null||!explanation.trim()||dictating} busy={busy} onClick={()=>void submit()}>Comprobar mi idea<Check size={17}/></Button>{phase==='practice'&&<Button variant="secondary" disabled={busy||hints>=lesson.hints.length} onClick={revealHint}><Lightbulb size={18}/>Necesito una pista</Button>}</>}</div>
  </section></div>

  {busy&&data?.aiAvailable?<Modal title="Mirando tu idea" variant="sheet" dismissible={false} onClose={()=>{}}><AiLoader mode="reasoning"/></Modal>:showFeedback&&result&&<LessonFeedback result={result} hasTransfer={!!transferExercise} onTransfer={transfer} onClose={closeFeedback}/>}
 </main>;
}
