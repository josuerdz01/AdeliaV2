// Plano cartesiano del robot: reglas puras, sin React ni 3D.
export type Move='up'|'down'|'left'|'right';
export type Point={x:number;y:number};

export const GRID={cols:5,rows:4};
export const START:Point={x:0,y:0};
export const GOAL:Point={x:2,y:1};
export const MAX_STEPS=6;

/** Cuánto cambia (x, y) con cada flecha: arriba sube en y. */
export const DELTA:Record<Move,Point>={
 up:{x:0,y:1},
 down:{x:0,y:-1},
 left:{x:-1,y:0},
 right:{x:1,y:0}
};

const inside=(p:Point)=>p.x>=0&&p.x<GRID.cols&&p.y>=0&&p.y<GRID.rows;

/** Recorrido del robot: empieza en START y suma una posición por paso (máximo MAX_STEPS). */
export function trace(program:Move[]):{path:Point[];bumps:number[]}{
 const path:Point[]=[START],bumps:number[]=[];
 program.slice(0,MAX_STEPS).forEach((move,index)=>{
  const last=path[path.length-1];
  const next={x:last.x+DELTA[move].x,y:last.y+DELTA[move].y};
  if(inside(next))path.push(next);
  else{path.push({...last});bumps.push(index);}
 });
 return {path,bumps};
}

export function finalPosition(program:Move[]):Point{
 const {path}=trace(program);
 return path[path.length-1];
}

export function reached(program:Move[]){
 const end=finalPosition(program);
 return end.x===GOAL.x&&end.y===GOAL.y;
}

/** Mensaje corto para el niño. No revela la solución. */
export function message(program:Move[],played:boolean):{text:string;tone:'neutral'|'retry'|'good'}{
 if(!program.length)return {text:'Elige flechas para armar tu programa.',tone:'neutral'};
 if(!played)return {text:'Pulsa Probar para ver qué hace el robot.',tone:'neutral'};
 if(reached(program))return {text:'¡Llegó a la estrella! Tu programa funciona.',tone:'good'};
 const end=finalPosition(program),{bumps}=trace(program);
 const bump=bumps.length?' Chocó con el borde.':'';
 return {text:`Terminó en (${end.x}, ${end.y}).${bump} ¿Dónde está la estrella?`,tone:'retry'};
}
