// Lección «Dale instrucciones al robot»: el niño programa flechas y el robot camina por un plano cartesiano 3D.
import {Component,lazy,Suspense,useEffect,useMemo,useState,type ReactNode} from 'react';
import {useSearchParams} from 'react-router-dom';
import {ArrowDown,ArrowLeft,ArrowRight,ArrowUp} from 'lucide-react';
import {ReadAloud} from './read-aloud';
import RobotFlat,{describeRobot} from './robot-flat';
import {MAX_STEPS,message,trace,type Move} from '../../shared/robot-plane';

const RobotScene=lazy(()=>import('./robot-scene'));

const STEP_MS=650;
const ARROWS:{move:Move;symbol:ReactNode;name:string}[]=[
 {move:'up',symbol:<ArrowUp size={22} strokeWidth={2.6} aria-hidden/>,name:'arriba'},
 {move:'left',symbol:<ArrowLeft size={22} strokeWidth={2.6} aria-hidden/>,name:'izquierda'},
 {move:'right',symbol:<ArrowRight size={22} strokeWidth={2.6} aria-hidden/>,name:'derecha'},
 {move:'down',symbol:<ArrowDown size={22} strokeWidth={2.6} aria-hidden/>,name:'abajo'}
];
const symbolOf=(move:Move)=>ARROWS.find(arrow=>arrow.move===move)!;

// Si la escena 3D no se puede descargar o falla al dibujar, la práctica sigue en 2D.
class SceneBoundary extends Component<{fallback:ReactNode;children:ReactNode},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 render(){return this.state.failed?this.props.fallback:this.props.children;}
}

export function RobotLab({nonvisual=false}:{nonvisual?:boolean}){
 const [program,setProgram]=useState<Move[]>([]);
 const [step,setStep]=useState(0);
 const [playing,setPlaying]=useState(false);
 const [played,setPlayed]=useState(false);
 const [unavailable,setUnavailable]=useState(false);
 const [params]=useSearchParams();
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const {path,bumps}=useMemo(()=>trace(program),[program]);
 const last=path.length-1;

 // Mientras corre, avanza un paso cada STEP_MS; con movimiento reducido salta al final.
 useEffect(()=>{
  if(!playing)return;
  if(reduced||last===0){
   setStep(last);setPlaying(false);setPlayed(true);
   return;
  }
  const timer=setInterval(()=>setStep(current=>Math.min(current+1,last)),STEP_MS);
  return ()=>clearInterval(timer);
 },[playing,reduced,last]);

 // Al llegar al último paso termina la ejecución.
 useEffect(()=>{
  if(playing&&step>=last){setPlaying(false);setPlayed(true);}
 },[playing,step,last]);

 function edit(next:Move[]){
  setProgram(next);setStep(0);setPlaying(false);setPlayed(false);
 }
 function play(){
  if(!program.length||playing)return;
  setStep(0);setPlayed(false);setPlaying(true);
 }
 const add=(move:Move)=>program.length<MAX_STEPS&&edit([...program,move]);

 const {text,tone}=playing?{text:'El robot va caminando…',tone:'neutral' as const}:message(program,played);
 const at=path[Math.min(step,last)];
 const flat=<RobotFlat path={path} step={step} bumps={bumps}/>;
 const showFlat=nonvisual||unavailable||params.get('modo')==='2d';
 const listing=program.length?program.map(move=>symbolOf(move).name).join(', '):'vacío';

 return <section className="robot-lab">
  <div className="robot-toolbar">
   <span className="tag tone-blue">Plano cartesiano</span>
   <button className="quiet-button" onClick={()=>edit([])}>Reiniciar</button>
  </div>
  <div className="robot-stage">
   {showFlat?flat:
    <SceneBoundary fallback={flat}>
     <Suspense fallback={<div className="experiment-loading">Preparando el plano 3D…</div>}>
      <RobotScene path={path} step={step} bumps={bumps} onPlay={play} onUnavailable={()=>setUnavailable(true)} reduced={reduced}/>
     </Suspense>
    </SceneBoundary>}
   <span className="robot-coords">({at.x}, {at.y})</span>
  </div>
  <div className="robot-palette" role="group" aria-label="Agregar paso">
   {ARROWS.map(({move,symbol,name})=><button key={move} aria-label={`Agregar paso: ${name}`} disabled={program.length>=MAX_STEPS} onClick={()=>add(move)}>{symbol}</button>)}
  </div>
  <ol className="robot-program" aria-label="Tu programa">
   {program.length?program.map((move,index)=><li key={index} className={`robot-chip${playing&&index===step?' is-active':''}`} aria-label={`Paso ${index+1}: ${symbolOf(move).name}`}>{symbolOf(move).symbol}</li>)
    :<li className="robot-empty">Tu programa aparecerá aquí</li>}
  </ol>
  <div className="robot-actions">
   <button className="button button-primary" disabled={!program.length||playing} onClick={play}>▶ Probar</button>
   <button className="quiet-button" disabled={!program.length} onClick={()=>edit(program.slice(0,-1))}>Quitar último</button>
  </div>
  <p className={`robot-message tone-${tone}`} role="status" aria-live="polite">{text}</p>
  <ReadAloud label="Escuchar el robot" text={`${describeRobot(path,step)} Tu programa: ${listing}. ${text}`}/>
 </section>;
}
