import {useState} from 'react';
import {RotateCcw} from 'lucide-react';
import {ReadAloud} from './read-aloud';
import {lessonById} from '../../shared/content';

import {MAP_DIRECTIONS as DIRECTIONS,PAINT_COLORS as COLORS,ROBOT_START,ROBOT_GOAL,PARK_GOAL,moveOnMap,runRobot,bridgeIsOpen,mixPaints} from '../../shared/activity-models';
export function DiscoveryLab({id}:{id:string}){
 const lesson=lessonById(id)!;
 const [value,setValue]=useState(id==='linea-tiempo'?1810:id==='sombras'?3:1),[second,setSecond]=useState(0),[keys,setKeys]=useState([false,false]),[position,setPosition]=useState(id==='robot'?[...ROBOT_START]:[1,1]),[steps,setSteps]=useState<number[]>([]),[played,setPlayed]=useState(false),[clues,setClues]=useState<number[]>([]);
 function reset(){setValue(id==='linea-tiempo'?1810:id==='sombras'?3:1);setSecond(0);setKeys([false,false]);setPosition(id==='robot'?[...ROBOT_START]:[1,1]);setSteps([]);setPlayed(false);setClues([]);}
 function move(index:number){setPosition(p=>moveOnMap(p,index));}
 const grid=(robot=false)=><div className="explore-map" role="img" aria-label={`${robot?'Robot':'Explorador'} en columna ${position[0]+1}, fila ${position[1]+1}. Meta: columna 3, fila ${robot?2:1}.`}>{Array.from({length:9},(_,i)=><span key={i} className={i%3===position[0]&&Math.floor(i/3)===position[1]?'occupied':''}>{i%3===position[0]&&Math.floor(i/3)===position[1]?(robot?'🤖':'🐧'):i===(robot?5:2)?(robot?'⭐':'🌳'):'·'}</span>)}</div>;
 let stage,controls,description='';
 if(id==='balanza'){
  description=`La caja pesa ${value} kilos. Caja y dos pesas: ${value+2} kilos. Otro lado: 5 kilos. ${value+2===5?'La balanza está nivelada.':value+2<5?'El lado de cinco kilos pesa más.':'El lado de la caja pesa más.'}`;
  stage=<div className="balance-scene"><div className="balance-beam" style={{transform:`rotate(${(3-value)*4}deg)`}}><span>📦<small>{value} kg + 2 kg</small></span><span>⚖️<small>5 kg</small></span></div><div className="balance-base">▲</div></div>;
  controls=<label className="range-label"><span>Peso de la caja<strong>{value} kg</strong></span><input type="range" min="1" max="6" value={value} onChange={e=>setValue(+e.target.value)}/></label>;
 }else if(id==='sombras'){
  description=`Linterna a ${value} pasos del objeto. La sombra ${value<=2?'ocupa más espacio':value>=4?'ocupa menos espacio':'tiene un tamaño intermedio'}. ${value===1?'Es la sombra más grande de este experimento.':'Acerca o aleja la linterna para comparar.'}`;
  stage=<svg viewBox="0 0 480 220" role="img" aria-label={description}><path d={`M${190-value*35} 110 L425 ${110-(60+130/value)/2} L425 ${110+(60+130/value)/2}Z`} fill="#f3cd4d55"/><rect x="420" y="12" width="12" height="196" rx="6" fill="#ddd6ec"/><rect x="420" y={110-(60+130/value)/2} width="12" height={60+130/value} rx="6" fill="#222039"/><text x={160-value*35} y="123" fontSize="36">🔦</text><circle cx="240" cy="110" r="26" fill="#a68af0"/><text x="220" y="205" fill="#222039" fontSize="17">Objeto</text></svg>;
  controls=<label className="range-label"><span>Distancia de la linterna<strong>{value===1?'Cerca':value===5?'Lejos':`${value} pasos`}</strong></span><input type="range" min="1" max="5" value={value} onChange={e=>setValue(+e.target.value)}/></label>;
 }else if(id==='linea-tiempo'){
  description=`Año ${value}. Han pasado ${value-1810} años desde 1810. ${value===1810?'Comienza la lucha.':value===1821?'Se consuma la independencia.':'La lucha continúa.'}`;
  stage=<div className="timeline-scene"><span>🏛️</span><strong>{value}</strong><div><span>1810 · Inicio</span><span>1821 · Final</span></div><progress max="11" value={value-1810}/><b>{value-1810} años desde el inicio</b></div>;
  controls=<label className="range-label"><span>Recorre los años<strong>{value}</strong></span><input type="range" min="1810" max="1821" value={value} onChange={e=>setValue(+e.target.value)}/></label>;
 }else if(id==='colores'){
  const mix=mixPaints(value,second);description=`Pintura ${COLORS[value].toLowerCase()} y ${COLORS[second].toLowerCase()}: mezcla de color ${mix.name}.`;
  stage=<div className="paint-scene"><span style={{background:['#f3cd4d','#578adb','#e57777'][value]}}/><b>+</b><span style={{background:['#f3cd4d','#578adb','#e57777'][second]}}/><b>=</b><span className="paint-result" style={{background:mix.color}}><small>{mix.name}</small></span></div>;
  controls=<>{[value,second].map((selected,index)=><fieldset key={index}><legend>{index===0?'Primera pintura':'Segunda pintura'}</legend><div className="lab-choice-row">{COLORS.map((color,i)=><button key={color} aria-pressed={selected===i} onClick={()=>index===0?setValue(i):setSecond(i)}>{color}</button>)}</div></fieldset>)}</>;
 }else if(id==='brujula'||id==='robot'){
  const robot=id==='robot',goal=robot?ROBOT_GOAL:PARK_GOAL,won=position[0]===goal[0]&&position[1]===goal[1];description=`${robot?'Robot':'Explorador'} en columna ${position[0]+1}, fila ${position[1]+1}. ${won?'¡Llegaste a la meta!':`La meta está en la columna 3, fila ${goal[1]+1}.`}${robot?` Lista: ${steps.map(s=>DIRECTIONS[s].label).join(', ')||'vacía'}.`:''}`;
  stage=grid(robot);
  controls=robot?<><p>Arma hasta seis pasos y pulsa «Probar recorrido».</p><div className="lab-choice-row">{DIRECTIONS.map((d,i)=><button key={d.label} disabled={steps.length>=6} onClick={()=>{setSteps(old=>[...old,i]);setPlayed(false);setPosition([...ROBOT_START]);}}>{d.symbol} {['Arriba','Izquierda','Derecha','Abajo'][i]}</button>)}</div><div className="robot-program" aria-label="Lista de instrucciones">{steps.length?steps.map((s,i)=><span key={i}>{DIRECTIONS[s].symbol}</span>):'Tu lista de pasos aparecerá aquí'}</div><div className="lab-choice-row"><button className="button button-primary" disabled={!steps.length} onClick={()=>{setPosition(runRobot(steps));setPlayed(true);}}>Probar recorrido</button><button className="quiet-button" disabled={!steps.length} onClick={()=>{setSteps(s=>s.slice(0,-1));setPosition([...ROBOT_START]);setPlayed(false);}}>Quitar último</button></div>{played&&<p>{won?'Tu lista llega a la estrella.':'Revisa tu lista y vuelve a probar.'}</p>}</>:<div className="direction-pad">{DIRECTIONS.map((d,i)=><button key={d.label} onClick={()=>move(i)}>{d.symbol} {d.label}</button>)}</div>;
 }else if(id==='tiros'){
  const expanded=value===2;description=expanded?'Al comparar ocho tiros, Ana tendría seis aciertos manteniendo su proporción; Luis tiene cuatro.':'Ana acertó tres de cuatro tiros. Luis acertó cuatro de ocho.';
  stage=<div className="shots-scene">{[{name:'Ana',total:expanded?8:4,hits:expanded?6:3},{name:'Luis',total:8,hits:4}].map(p=><div key={p.name}><strong>{p.name} · {p.hits} de {p.total}</strong><div>{Array.from({length:p.total},(_,i)=><span key={i} className={i<p.hits?'hit':'miss'}>{i<p.hits?'⚽':'○'}</span>)}</div></div>)}</div>;
  controls=<div className="lab-choice-row"><button aria-pressed={!expanded} onClick={()=>setValue(1)}>Rondas originales</button><button aria-pressed={expanded} onClick={()=>setValue(2)}>Comparar con 8 tiros</button></div>;
 }else if(id==='ritmo'){
  description=`Secuencia: ${Array.from({length:value},(_,i)=>i%3===2?'tambor':'palma').join(', ')}. El grupo repite dos palmas y un tambor.`;
  stage=<div className="rhythm-scene">{Array.from({length:Math.min(value,9)},(_,i)=><span key={i} className={i%3===2?'drum':''}>{i%3===2?'🥁':'👏'}<small>{i%3===2?'Tambor':'Palma'}</small></span>)}</div>;
  controls=<div className="lab-choice-row"><button className="button button-primary" disabled={value>=9} onClick={()=>setValue(v=>v+1)}>Mostrar siguiente sonido</button><span>{value} de 9 sonidos</span></div>;
 }else if(id==='pistas-lectura'){
  const items=['☂️ El paraguas estaba mojado.','🥾 Nora dejó las botas en la puerta.','💧 Se secó el cabello con una toalla.'];description=`${clues.length} de 3 pistas abiertas. ${clues.map(i=>items[i]).join(' ')}`;
  stage=<div className="clue-scene"><span>📖</span><p>Al entrar al salón, Nora…</p>{items.map((item,i)=><div key={i}>{clues.includes(i)?item:`Pista ${i+1} por descubrir`}</div>)}</div>;
  controls=<div className="lab-choice-row">{items.map((_,i)=><button key={i} aria-pressed={clues.includes(i)} onClick={()=>setClues(c=>c.includes(i)?c.filter(n=>n!==i):[...c,i])}>{clues.includes(i)?'Ocultar':'Abrir'} pista {i+1}</button>)}</div>;
 }else{
  const open=bridgeIsOpen(keys);description=`Llave uno ${keys[0]?'activa':'inactiva'}, llave dos ${keys[1]?'activa':'inactiva'}. Puente ${open?'abierto: puedes pasar.':'cerrado: se necesitan ambas llaves.'}`;
  stage=<div className={`bridge-scene ${open?'open':''}`}><span>🐧</span><div><b>{open?'━━━━':'╱ ╲'}</b><small>{open?'¡Puedes pasar!':'Puente cerrado'}</small></div><span>🏝️</span></div>;
  controls=<div className="lab-choice-row">{keys.map((active,i)=><button key={i} aria-pressed={active} onClick={()=>setKeys(k=>k.map((v,n)=>n===i?!v:v))}>🔑 Llave {i+1} · {active?'activa':'inactiva'}</button>)}</div>;
 }
 return <section className={`discovery-lab tone-${lesson.color}`}><header><span className="eyebrow">Prueba y observa</span><button className="quiet-button" onClick={reset}><RotateCcw size={16}/>Reiniciar</button></header><div className="lab-workbench"><div className="lab-live-stage">{stage}</div><div className="lab-live-controls">{controls}</div></div><p className="lab-live-description" role="status" aria-live="polite">{description}</p><ReadAloud text={`${lesson.text} ${description}`} label="Escuchar el experimento"/><details className="lab-learn-more"><summary>Una idea para ayudarte</summary><p>{lesson.text}</p></details></section>;
}
