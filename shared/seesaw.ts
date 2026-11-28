// Modelo puro del sube y baja: caja + 2 pesas = 5 pesas. Cada pesa vale 1 kilo.
export const BOX_WEIGHT=3;
export const WEIGHTS={left:2,right:5} as const;
export type Side=keyof typeof WEIGHTS;
export type SeesawState={removed:Record<Side,number[]>};
export const INITIAL_SEESAW:SeesawState={removed:{left:[],right:[]}};

export const remaining=(state:SeesawState,side:Side)=>WEIGHTS[side]-state.removed[side].length;
const totalOf=(state:SeesawState,side:Side)=>remaining(state,side)+(side==='left'?BOX_WEIGHT:0);
/** Positivo: baja el lado izquierdo. Negativo: baja el derecho. Cero: nivelada. */
export const difference=(state:SeesawState)=>totalOf(state,'left')-totalOf(state,'right');
export const isSolved=(state:SeesawState)=>remaining(state,'left')===0&&difference(state)===0;

/** Quita la pesa del sube y baja o la vuelve a poner. */
export function toggleWeight(state:SeesawState,side:Side,index:number):SeesawState{
 if(!Number.isInteger(index)||index<0||index>=WEIGHTS[side])return state;
 const list=state.removed[side];
 return {removed:{...state.removed,[side]:list.includes(index)?list.filter(i=>i!==index):[...list,index]}};
}

// Ningún mensaje dice cuánto pesa la caja: eso lo concluye el alumno.
export function balanceMessage(state:SeesawState):{text:string;tone:'neutral'|'retry'|'good'}{
 const diff=difference(state);
 if(diff!==0)return {tone:'retry',text:`Se inclinó: ahora pesa más el lado ${diff>0?'izquierdo':'derecho'}. ¿Qué cambió?`};
 if(isSolved(state))return {tone:'good',text:'La caja quedó sola y sigue nivelada. Cuenta las pesas del otro lado.'};
 if(state.removed.left.length||state.removed.right.length)return {tone:'neutral',text:'Sigue nivelada. ¿Ya quedó sola la caja?'};
 return {tone:'neutral',text:'Está nivelada. ¿Cómo dejas la caja sola sin que se incline?'};
}
