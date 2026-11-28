// Plano cartesiano del robot: reglas puras, sin React ni 3D.
// El niño mueve al robot punto por punto; el recorrido se traduce solo a un programa de flechas.
export type Move='up'|'down'|'left'|'right';
export type Point={x:number;y:number};
/** Qué pasó con el último intento de mover al robot. */
export type Outcome='moved'|'undo'|'edge'|'far'|'limit'|'done'|'same';

export const GRID={cols:5,rows:4};
export const START:Point={x:0,y:0};
export const GOAL:Point={x:2,y:1};
export const MAX_STEPS=8;
export const MOVES:Move[]=['up','down','left','right'];

/** Cuánto cambia (x, y) con cada flecha: arriba sube en y. */
export const DELTA:Record<Move,Point>={
 up:{x:0,y:1},
 down:{x:0,y:-1},
 left:{x:-1,y:0},
 right:{x:1,y:0}
};

export const same=(a:Point,b:Point)=>a.x===b.x&&a.y===b.y;
export const inside=(p:Point)=>p.x>=0&&p.x<GRID.cols&&p.y>=0&&p.y<GRID.rows;
export const add=(p:Point,move:Move):Point=>({x:p.x+DELTA[move].x,y:p.y+DELTA[move].y});
export const current=(path:Point[])=>path[path.length-1]??START;
export const atGoal=(path:Point[])=>same(current(path),GOAL);

/** Flecha que lleva de a hasta b si son vecinos (arriba, abajo, izquierda o derecha); si no, null. */
export function moveBetween(a:Point,b:Point):Move|null{
 return MOVES.find(move=>same(add(a,move),b))??null;
}

/** Intenta llevar al robot al punto tocado. Volver al punto anterior deshace el último paso. */
export function stepTo(path:Point[],target:Point):{path:Point[];outcome:Outcome}{
 const here=current(path),previous=path[path.length-2];
 if(same(here,target))return {path,outcome:'same'};
 if(previous&&same(previous,target))return {path:path.slice(0,-1),outcome:'undo'};
 if(!inside(target))return {path,outcome:'edge'};
 if(!moveBetween(here,target))return {path,outcome:'far'};
 if(atGoal(path))return {path,outcome:'done'};
 if(path.length-1>=MAX_STEPS)return {path,outcome:'limit'};
 return {path:[...path,target],outcome:'moved'};
}

/** Lo mismo con una flecha (teclado, botones o arrastre). */
export function go(path:Point[],move:Move){
 return stepTo(path,add(current(path),move));
}

/** Puntos a los que el robot puede avanzar ahora (sin contar el de regreso). */
export function nextPoints(path:Point[]):Point[]{
 if(atGoal(path)||path.length-1>=MAX_STEPS)return [];
 const previous=path[path.length-2];
 return MOVES.map(move=>add(current(path),move)).filter(p=>inside(p)&&!(previous&&same(previous,p)));
}

/** El recorrido traducido a instrucciones: una flecha por paso. */
export function programOf(path:Point[]):Move[]{
 return path.slice(1).map((p,i)=>moveBetween(path[i],p)!);
}

/** Mensaje corto para el niño. No revela la solución. */
export function message(path:Point[],outcome:Outcome|null):{text:string;tone:'neutral'|'retry'|'good'}{
 const here=current(path),steps=path.length-1;
 if(atGoal(path))return {text:'¡Llegaste a la estrella! Mira tu programa debajo.',tone:'good'};
 if(outcome==='limit')return {text:`Ya son ${MAX_STEPS} pasos. Regresa un paso o reinicia.`,tone:'retry'};
 if(outcome==='edge')return {text:'Ahí termina el plano. Prueba otra dirección.',tone:'retry'};
 if(outcome==='far')return {text:'El robot avanza solo a un punto vecino.',tone:'retry'};
 if(!steps)return {text:'Toca un punto vecino para mover al robot.',tone:'neutral'};
 if(outcome==='undo')return {text:`Regresaste un paso. Estás en (${here.x}, ${here.y}).`,tone:'neutral'};
 return {text:`Estás en (${here.x}, ${here.y}). Cada paso se suma a tu programa.`,tone:'neutral'};
}
