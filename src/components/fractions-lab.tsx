import {Component,lazy,Suspense,useState,type ReactNode} from 'react';
import {useSearchParams} from 'react-router-dom';
import {Plus} from 'lucide-react';
import {ReadAloud} from './read-aloud';
import ChocolateFlat from './chocolate-flat';
import {canMove,cutBoth,describe,INITIAL_CHOCO,message,moveToTray,nextCut,returnFromTray,type BarId,type ChocoState} from '../../shared/chocolate';
function Bar({numerator,denominator,color,label}:{numerator:number;denominator:number;color:string;label:string}){return <div className="fraction-bar-block"><div className="fraction-bar-label"><span>{label}</span><strong>{numerator}/{denominator}</strong></div><svg viewBox="0 0 480 72" role="img" aria-label={`${numerator} de ${denominator} partes iguales`}><defs><clipPath id={`bar-${color.replace('#','')}`}><rect x="1" y="1" width="478" height="70" rx="13"/></clipPath></defs><g clipPath={`url(#bar-${color.replace('#','')})`}>{Array.from({length:denominator},(_,i)=><rect className="fraction-piece" key={i} x={i*480/denominator} y="0" width={480/denominator} height="72" fill={i<numerator?color:'#fff'} stroke="var(--background)" strokeWidth="4" style={{transitionDelay:`${i*16}ms`}}/>)}</g><rect x="1" y="1" width="478" height="70" fill="none" stroke="var(--line)" strokeWidth="2" rx="13"/></svg></div>;}
const ChocolateScene=lazy(()=>import('./chocolate-scene'));
// Si la escena 3D no se puede descargar o falla al dibujar, la práctica sigue en 2D.
class SceneBoundary extends Component<{fallback:ReactNode;children:ReactNode;onUnavailable:()=>void},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return{failed:true};}componentDidCatch(){this.props.onUnavailable();}render(){return this.state.failed?this.props.fallback:this.props.children;}}
const CAKES:{bar:BarId;name:string}[]=[{bar:'a',name:'Pastel de chocolate · 3/4'},{bar:'b',name:'Pastel de fresa · 1/6'}];
export function FractionsLab({nonvisual=false}:{nonvisual?:boolean}){
 const [choco,setChoco]=useState(INITIAL_CHOCO),[unavailable,setUnavailable]=useState(false);
 const [params]=useSearchParams();const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const update=(change:(state:ChocoState)=>ChocoState)=>setChoco(change);
 const move=(bar:BarId)=>update(state=>moveToTray(state,bar)),giveBack=(bar:BarId)=>update(state=>returnFromTray(state,bar));
 const {text,tone}=message(choco);const flat=<ChocolateFlat state={choco} onMove={move} onReturn={giveBack}/>;
 const is2d=nonvisual||unavailable||params.get('modo')==='2d';
 const next=nextCut(choco.tool);
 // En 3D los controles solo están para lectores de pantalla; en 2D se ven.
 const controls=<div className={`choco-controls${is2d?'':' sr-only'}`} role="group" aria-label="Controles de los pasteles">
  <button className="choco-knife" onClick={()=>update(cutBoth)}>{is2d?`🔪 Cortar en ${next}`:`Cortar los dos pasteles (ahora en ${choco.tool??'su corte original'})`}</button>
  {CAKES.map(({bar,name})=>{const moved=choco.moved.includes(bar);return <button key={bar} className="choco-move" aria-label={`${moved?'Regresar':'Pasar a la charola'}: ${name}`} disabled={!moved&&!canMove(choco,bar)} onClick={()=>moved?giveBack(bar):move(bar)}>{moved?'Regresar':'Pasar a la charola'}<span className={is2d?undefined:'sr-only'}> {name}</span></button>;})}
 </div>;
 return <section className="choco-lab">
  <div className="choco-header"><span className="tag tone-lavender">Una misma charola</span><button className="quiet-button" onClick={()=>setChoco(INITIAL_CHOCO)}>Reiniciar</button></div>
  <div className="choco-stage"><span className="choco-chip">3/4 + 1/6 = ?</span>{is2d?flat:<SceneBoundary fallback={flat} onUnavailable={()=>setUnavailable(true)}><Suspense fallback={<div className="experiment-loading">Preparando los pasteles 3D…</div>}><ChocolateScene state={choco} onCut={()=>update(cutBoth)} onMove={move} onReturn={giveBack} onUnavailable={()=>setUnavailable(true)} reduced={reduced}/></Suspense></SceneBoundary>}</div>
  {controls}
  <p className={`choco-message tone-${tone}`} role="status" aria-live="polite">{text}</p>
  <ReadAloud label="Escuchar la representación" text={`${describe(choco)} ${text}`}/>
 </section>;
}
export function ProjectionFractions({revealed}:{revealed:boolean}){return <div className="projection-fractions"><span className="tag">Misma unidad · mismas cantidades</span><div className="fraction-equation"><span>3<small>4</small></span><Plus size={25}/><span>1<small>6</small></span><span className="equation-question">= {revealed?'11/12':'?'}</span></div><Bar numerator={revealed?9:3} denominator={revealed?12:4} color="#A68AF0" label="Tres cuartos"/><Bar numerator={revealed?2:1} denominator={revealed?12:6} color="#88CDB0" label="Un sexto"/><p>{revealed?'Dividimos las piezas otra vez. La cantidad sigue siendo la misma.':'¿Cómo podemos juntar piezas de tamaños distintos?'}</p></div>;}
