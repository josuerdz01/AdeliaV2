import {Component,lazy,Suspense,useState,type ReactNode} from 'react';
import {useSearchParams} from 'react-router-dom';
import {Plus} from 'lucide-react';
import {ReadAloud} from './read-aloud';
import ChocolateFlat from './chocolate-flat';
import {canMove,CUTS,describe,INITIAL_CHOCO,message,moveToTray,returnFromTray,setCut,type BarId,type ChocoState} from '../../shared/chocolate';
function Bar({numerator,denominator,color,label}:{numerator:number;denominator:number;color:string;label:string}){return <div className="fraction-bar-block"><div className="fraction-bar-label"><span>{label}</span><strong>{numerator}/{denominator}</strong></div><svg viewBox="0 0 480 72" role="img" aria-label={`${numerator} de ${denominator} partes iguales`}><defs><clipPath id={`bar-${color.replace('#','')}`}><rect x="1" y="1" width="478" height="70" rx="13"/></clipPath></defs><g clipPath={`url(#bar-${color.replace('#','')})`}>{Array.from({length:denominator},(_,i)=><rect className="fraction-piece" key={i} x={i*480/denominator} y="0" width={480/denominator} height="72" fill={i<numerator?color:'#fff'} stroke="var(--background)" strokeWidth="4" style={{transitionDelay:`${i*16}ms`}}/>)}</g><rect x="1" y="1" width="478" height="70" fill="none" stroke="var(--line)" strokeWidth="2" rx="13"/></svg></div>;}
const ChocolateScene=lazy(()=>import('./chocolate-scene'));
// Si la escena 3D no se puede descargar o falla al dibujar, la práctica sigue en 2D.
class SceneBoundary extends Component<{fallback:ReactNode;children:ReactNode},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return{failed:true};}render(){return this.state.failed?this.props.fallback:this.props.children;}}
const CHOCOLATES:{bar:BarId;name:string}[]=[{bar:'a',name:'Chocolate de leche · 3/4'},{bar:'b',name:'Chocolate de fresa · 1/6'}];
const PREDICTIONS=[{value:'mayor',label:'Mayor que 3/4'},{value:'menor',label:'Menor que 3/4'}] as const;
export function FractionsLab({nonvisual=false}:{nonvisual?:boolean}){
 // La predicción queda fija desde la primera vez que se juntan los dos chocolates.
 const [{choco,locked},setSession]=useState({choco:INITIAL_CHOCO,locked:false}),[unavailable,setUnavailable]=useState(false);
 const [params]=useSearchParams();const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
 function update(change:(state:ChocoState)=>ChocoState){setSession(session=>{const next=change(session.choco);return{choco:next,locked:session.locked||next.moved.length===2};});}
 const move=(bar:BarId)=>update(state=>moveToTray(state,bar)),giveBack=(bar:BarId)=>update(state=>returnFromTray(state,bar));
 const {text,tone}=message(choco);const flat=<ChocolateFlat state={choco} onMove={move} onReturn={giveBack}/>;
 return <section className="choco-lab">
  <div className="choco-header"><span className="tag tone-lavender">Una misma barra</span><button className="quiet-button" onClick={()=>setSession({choco:INITIAL_CHOCO,locked:false})}>Reiniciar</button></div>
  <div className="choco-predict" role="group" aria-label="Tu predicción"><p>Antes de juntar: ¿las dos juntas serán más o menos que 3/4?</p><div>{PREDICTIONS.map(({value,label})=><button key={value} aria-pressed={choco.prediction===value} disabled={locked} onClick={()=>update(state=>({...state,prediction:value}))}>{label}</button>)}</div></div>
  <div className="choco-stage"><span className="choco-chip">3/4 + 1/6 = ?</span>{nonvisual||unavailable||params.get('modo')==='2d'?flat:<SceneBoundary fallback={flat}><Suspense fallback={<div className="experiment-loading">Preparando el chocolate 3D…</div>}><ChocolateScene state={choco} onMove={move} onReturn={giveBack} onUnavailable={()=>setUnavailable(true)} reduced={reduced}/></Suspense></SceneBoundary>}</div>
  <div className="choco-controls">{CHOCOLATES.map(({bar,name})=>{const moved=choco.moved.includes(bar);return <div key={bar} className={`choco-row choco-row-${bar}`} role="group" aria-label={name}><strong>{name}</strong><div className="choco-cuts">{CUTS.map(cut=><button key={cut} aria-pressed={choco.cut[bar]===cut} aria-label={`Partir en ${cut} partes iguales`} onClick={()=>update(state=>setCut(state,bar,cut))}>{cut}</button>)}</div><button className="choco-move" disabled={!moved&&!canMove(choco,bar)} onClick={()=>moved?giveBack(bar):move(bar)}>{moved?'Regresar':'Juntar abajo'}</button></div>;})}</div>
  <p className={`choco-message tone-${tone}`} role="status" aria-live="polite">{text}</p>
  <ReadAloud label="Escuchar la representación" text={`${describe(choco)} ${text}`}/>
 </section>;
}
export function ProjectionFractions({revealed}:{revealed:boolean}){return <div className="projection-fractions"><span className="tag">Misma unidad · mismas cantidades</span><div className="fraction-equation"><span>3<small>4</small></span><Plus size={25}/><span>1<small>6</small></span><span className="equation-question">= {revealed?'11/12':'?'}</span></div><Bar numerator={revealed?9:3} denominator={revealed?12:4} color="#A68AF0" label="Tres cuartos"/><Bar numerator={revealed?2:1} denominator={revealed?12:6} color="#88CDB0" label="Un sexto"/><p>{revealed?'Dividimos las piezas otra vez. La cantidad sigue siendo la misma.':'¿Cómo podemos juntar piezas de tamaños distintos?'}</p></div>;}
