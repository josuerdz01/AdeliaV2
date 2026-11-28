// Lección «Dale instrucciones al robot»: el niño toca el punto vecino y el robot camina por un plano cartesiano 3D.
import {Component,lazy,Suspense,useState,type ReactNode} from 'react';
import {useSearchParams} from 'react-router-dom';
import {ArrowDown,ArrowLeft,ArrowRight,ArrowUp} from 'lucide-react';
import {ReadAloud} from './read-aloud';
import RobotFlat,{describeRobot} from './robot-flat';
import {MAX_STEPS,START,atGoal,current,go,message,nextPoints,programOf,stepTo,type Move,type Outcome,type Point} from '../../shared/robot-plane';

const RobotScene=lazy(()=>import('./robot-scene'));

const ARROWS:{move:Move;symbol:ReactNode;name:string;label:string}[]=[
 {move:'up',symbol:<ArrowUp size={22} strokeWidth={2.6} aria-hidden/>,name:'arriba',label:'Mover arriba'},
 {move:'left',symbol:<ArrowLeft size={22} strokeWidth={2.6} aria-hidden/>,name:'izquierda',label:'Mover izquierda'},
 {move:'right',symbol:<ArrowRight size={22} strokeWidth={2.6} aria-hidden/>,name:'derecha',label:'Mover derecha'},
 {move:'down',symbol:<ArrowDown size={22} strokeWidth={2.6} aria-hidden/>,name:'abajo',label:'Mover abajo'}
];
const symbolOf=(move:Move)=>ARROWS.find(arrow=>arrow.move===move)!;

// Si la escena 3D no se puede descargar o falla al dibujar, la práctica sigue en 2D.
class SceneBoundary extends Component<{fallback:ReactNode;children:ReactNode;onUnavailable:()=>void},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 componentDidCatch(){this.props.onUnavailable();}
 render(){return this.state.failed?this.props.fallback:this.props.children;}
}

export function RobotLab({nonvisual=false}:{nonvisual?:boolean}){
 const [path,setPath]=useState<Point[]>([START]);
 const [outcome,setOutcome]=useState<Outcome|null>(null);
 const [bump,setBump]=useState(0);
 const [unavailable,setUnavailable]=useState(false);
 const [params]=useSearchParams();
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;

 function apply(result:{path:Point[];outcome:Outcome}){
  setPath(result.path);setOutcome(result.outcome);
  if(!['moved','undo','same'].includes(result.outcome))setBump(count=>count+1);
 }
 const onTap=(point:Point)=>apply(stepTo(path,point));
 const onMove=(move:Move)=>apply(go(path,move));
 const reset=()=>{setPath([START]);setOutcome(null);};

 const program=programOf(path);
 const at=current(path);
 const goal=atGoal(path);
 const {text,tone}=message(path,outcome);
 const showFlat=nonvisual||unavailable||params.get('modo')==='2d';
 const flat=<RobotFlat path={path} onTap={onTap}/>;
 const listing=program.length?program.map(move=>symbolOf(move).name).join(', '):'vacío';
 // Un botón se apaga si no hace nada: salir del plano, o pasar de 8 pasos / de la meta (volver atrás sí se puede).
 const blocked=(move:Move)=>{const result=go(path,move);return result.outcome==='edge'||result.outcome==='limit'||result.outcome==='done';};

 return <section className={`robot-lab${goal?' is-goal':''}`}>
  <div className="robot-toolbar">
   <span className="tag tone-blue">Plano cartesiano</span>
   <button className="quiet-button" onClick={reset}>Reiniciar</button>
  </div>
  <div className="robot-stage">
   {showFlat?flat:
    <SceneBoundary fallback={flat} onUnavailable={()=>setUnavailable(true)}>
     <Suspense fallback={<div className="experiment-loading">Preparando el plano 3D…</div>}>
      <RobotScene path={path} bump={bump} onTap={onTap} onMove={onMove} onUnavailable={()=>setUnavailable(true)} reduced={reduced}/>
     </Suspense>
    </SceneBoundary>}
   <div className="robot-readout"><strong>({at.x}, {at.y})</strong><span>{goal?'En la estrella':'Posición'}</span></div>
  </div>
  <ol className="robot-tape" aria-label="Tu programa">
   {program.length?program.map((move,index)=><li key={index} aria-label={`Paso ${index+1}: ${symbolOf(move).name}`}>{symbolOf(move).symbol}</li>)
    :<li className="robot-tape-empty">Tu programa aparecerá aquí</li>}
  </ol>
  <p className="robot-count">{program.length} de {MAX_STEPS} pasos</p>
  <div className={`robot-moves${showFlat?'':' sr-only'}`} role="group" aria-label="Mover al robot">
   {ARROWS.map(({move,symbol,label})=><button key={move} aria-label={label} disabled={blocked(move)} onClick={()=>onMove(move)}>{symbol}</button>)}
   <button className="robot-undo" disabled={!program.length} onClick={()=>apply(stepTo(path,path[path.length-2]??at))}>Deshacer</button>
  </div>
  <p className={`robot-message tone-${tone}`} role="status" aria-live="polite">{text}</p>
  <ReadAloud label="Escuchar el robot" text={`${describeRobot(path)} Puntos vecinos: ${nextPoints(path).length}. Tu programa: ${listing}. ${text}`}/>
 </section>;
}
