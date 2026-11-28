// Respaldo 2D del sube y baja. Solo dibuja: las acciones están en los botones de .seesaw-controls.
import {WEIGHTS,difference,remaining,type SeesawState,type Side} from '../../shared/seesaw';

const BACKGROUND='#eff6f9',PLANK='#ece8d8',BASE='#93b8c8',WEIGHT='#7950D6',BOX='#f0b98d',INK='#222039';
const PIVOT={x:240,y:170},PLANK_TOP=162,FLOOR=262,RADIUS=15,TILT=8;
const SLOT:Record<Side,number[]>={left:[132,170],right:[286,320,354,388,422]};

const weightCount=(count:number)=>count===0?'ninguna pesa':count===1?'1 pesa de un kilo':`${count} pesas de un kilo`;

/** Describe lo que se ve, sin decir cuánto pesa la caja. */
export function describeSeesaw(state:SeesawState){
 const diff=difference(state),left=remaining(state,'left');
 const balance=diff===0?'La balanza está nivelada.':`La balanza está inclinada: baja el lado ${diff>0?'de la caja':'sin caja'}.`;
 return `Lado de la caja: una caja cerrada ${left?`y ${weightCount(left)}`:'sola'}. Otro lado: ${weightCount(remaining(state,'right'))}. ${balance}`;
}

function Weight({x,y}:{x:number;y:number}){
 return <g>
  <circle cx={x} cy={y} r={RADIUS} fill={WEIGHT}/>
  <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize="16" fontWeight="700">1</text>
 </g>;
}

export default function SeesawFlat({state}:{state:SeesawState}){
 // En SVG un ángulo positivo gira como reloj (baja la derecha), por eso va con signo contrario.
 const angle=-Math.sign(difference(state))*TILT;
 const weights=(Object.keys(WEIGHTS) as Side[]).flatMap(side=>SLOT[side].map((x,index)=>({key:`${side}-${index}`,x,removed:state.removed[side].includes(index)})));
 return <svg className="seesaw-flat" viewBox="0 0 480 300" role="img" aria-label={describeSeesaw(state)}>
  <rect width="480" height="300" fill={BACKGROUND}/>
  <line x1="20" x2="460" y1={FLOOR+RADIUS} y2={FLOOR+RADIUS} stroke={BASE} strokeWidth="3" strokeLinecap="round"/>
  <path d={`M${PIVOT.x} ${PIVOT.y} L${PIVOT.x+44} ${FLOOR+RADIUS} L${PIVOT.x-44} ${FLOOR+RADIUS} Z`} fill={BASE}/>
  <g transform={`rotate(${angle} ${PIVOT.x} ${PIVOT.y})`}>
   <rect x="28" y={PLANK_TOP} width="424" height="14" rx="7" fill={PLANK} stroke={BASE} strokeWidth="2"/>
   <rect x="44" y={PLANK_TOP-58} width="60" height="58" rx="8" fill={BOX}/>
   <text x="74" y={PLANK_TOP-29} textAnchor="middle" dominantBaseline="central" fill={INK} fontSize="32" fontWeight="700">?</text>
   {weights.filter(w=>!w.removed).map(w=><Weight key={w.key} x={w.x} y={PLANK_TOP-RADIUS}/>)}
  </g>
  {weights.filter(w=>w.removed).map(w=><Weight key={w.key} x={w.x} y={FLOOR}/>)}
 </svg>;
}
