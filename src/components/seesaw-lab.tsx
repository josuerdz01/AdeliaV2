// Sube y baja de «El misterio de la caja»: el alumno quita pesas sin conocer el peso de la caja.
import {Component,lazy,Suspense,useState,type ReactNode} from 'react';
import {useSearchParams} from 'react-router-dom';
import {ReadAloud} from './read-aloud';
import SeesawFlat,{describeSeesaw} from './seesaw-flat';
import {INITIAL_SEESAW,WEIGHTS,balanceMessage,remaining,toggleWeight,type Side} from '../../shared/seesaw';

const SeesawScene=lazy(()=>import('./seesaw-scene'));

// Si la escena 3D no se puede descargar o falla al dibujar, la práctica sigue en 2D.
class SceneBoundary extends Component<{fallback:ReactNode;children:ReactNode;onUnavailable:()=>void},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 componentDidCatch(){this.props.onUnavailable();}
 render(){return this.state.failed?this.props.fallback:this.props.children;}
}

const SIDES:{side:Side;name:string}[]=[{side:'left',name:'Lado de la caja'},{side:'right',name:'Otro lado'}];

export function SeesawLab({nonvisual=false}:{nonvisual?:boolean}){
 const [state,setState]=useState(INITIAL_SEESAW),[unavailable,setUnavailable]=useState(false);
 const [params]=useSearchParams();
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const toggle=(side:Side,index:number)=>setState(current=>toggleWeight(current,side,index));

 // Quita la pesa presente con el índice más alto.
 function removeOne(side:Side){
  setState(current=>{
   const present=Array.from({length:WEIGHTS[side]},(_,i)=>i).filter(i=>!current.removed[side].includes(i));
   return present.length?toggleWeight(current,side,present[present.length-1]):current;
  });
 }
 // Devuelve la última pesa que se quitó.
 function putBack(side:Side){
  setState(current=>{
   const last=current.removed[side].at(-1);
   return last===undefined?current:toggleWeight(current,side,last);
  });
 }

 const {text,tone}=balanceMessage(state);
 const flat=<SeesawFlat state={state}/>;
 // En 3D la escena indica qué hacer: los botones quedan solo para lectores de pantalla y teclado.
 const showControls=nonvisual||unavailable||params.get('modo')==='2d';

 return <section className="seesaw-lab">
  <div className="seesaw-toolbar">
   <span className="tag tone-blue">Caja + 2 kg = 5 kg</span>
   <button className="quiet-button" onClick={()=>setState(INITIAL_SEESAW)}>Reiniciar</button>
  </div>
  <div className="seesaw-stage">
   {showControls?flat:
    <SceneBoundary fallback={flat} onUnavailable={()=>setUnavailable(true)}>
     <Suspense fallback={<div className="experiment-loading">Preparando el sube y baja 3D…</div>}>
      <SeesawScene state={state} onToggle={toggle} onUnavailable={()=>setUnavailable(true)} reduced={reduced}/>
     </Suspense>
    </SceneBoundary>}
   <div className="seesaw-readout">
    <strong>{remaining(state,'left')} kg + 📦</strong>
    <span>vs {remaining(state,'right')} kg</span>
   </div>
  </div>
  <div className={`seesaw-controls${showControls?'':' sr-only'}`}>
   {SIDES.map(({side,name})=><div key={side} className="seesaw-side" role="group" aria-label={name}>
    <strong>{name}</strong>
    <button disabled={remaining(state,side)===0} onClick={()=>removeOne(side)}>Quitar 1 kg</button>
    <button disabled={!state.removed[side].length} onClick={()=>putBack(side)}>Poner 1 kg</button>
   </div>)}
  </div>
  <p className={`seesaw-message tone-${tone}`} role="status" aria-live="polite">{text}</p>
  <ReadAloud label="Escuchar la balanza" text={`${describeSeesaw(state)} ${text}`}/>
 </section>;
}
