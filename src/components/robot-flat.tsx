// Respaldo 2D del plano del robot. Dibuja el recorrido; tocar un punto vecino mueve al robot.
import {GOAL,GRID,atGoal,current,nextPoints,type Point} from '../../shared/robot-plane';

const CELL=60,LEFT=40,TOP=16;
const W=LEFT+GRID.cols*CELL+16,H=TOP+GRID.rows*CELL+36;
const BACKGROUND='#eff6f9',PLATE='#f4f0e1',LINE='#d3cfbb',AXIS='#53624c',NUMBER='#5e6b73',TRAIL='#93b8c8',BODY='#719eb2',STAR='#e9e2bf',STAR_ON='#ffbd44',NEXT='#ffcf73';

// Centro de una casilla; y crece hacia arriba.
const cx=(x:number)=>LEFT+x*CELL+CELL/2;
const cy=(y:number)=>TOP+(GRID.rows-1-y)*CELL+CELL/2;
const star=(x:number,y:number,r:number)=>Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,d=i%2?r*.45:r;return `${x+Math.cos(a)*d},${y+Math.sin(a)*d}`;}).join(' ');

// Mismo texto que la escena 3D, sin importarla para no cargar three.js en el respaldo.
export function describeRobot(path:Point[]){
 const at=current(path),steps=path.length-1;
 return `Plano cartesiano de ${GRID.cols} por ${GRID.rows} puntos. El robot está en (${at.x}, ${at.y}) después de ${steps} ${steps===1?'paso':'pasos'}. Hay una estrella en el plano.${atGoal(path)?' El robot llegó a la estrella.':''}`;
}

export default function RobotFlat({path,onTap}:{path:Point[];onTap?:(point:Point)=>void}){
 const at=current(path);
 const goal=atGoal(path);
 return <svg className="robot-flat" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={describeRobot(path)}>
  <rect width={W} height={H} fill={BACKGROUND}/>
  <rect x={LEFT} y={TOP} width={GRID.cols*CELL} height={GRID.rows*CELL} rx="10" fill={PLATE}/>
  {Array.from({length:GRID.cols},(_,x)=><g key={`x${x}`}>
   <line x1={cx(x)} x2={cx(x)} y1={TOP} y2={TOP+GRID.rows*CELL} stroke={LINE} strokeWidth="2"/>
   <text x={cx(x)} y={TOP+GRID.rows*CELL+22} textAnchor="middle" fontSize="16" fontWeight="700" fill={NUMBER}>{x}</text>
  </g>)}
  {Array.from({length:GRID.rows},(_,y)=><g key={`y${y}`}>
   <line x1={LEFT} x2={LEFT+GRID.cols*CELL} y1={cy(y)} y2={cy(y)} stroke={LINE} strokeWidth="2"/>
   <text x={LEFT-14} y={cy(y)} textAnchor="middle" dominantBaseline="central" fontSize="16" fontWeight="700" fill={NUMBER}>{y}</text>
  </g>)}
  <line x1={LEFT} x2={LEFT+GRID.cols*CELL} y1={TOP+GRID.rows*CELL} y2={TOP+GRID.rows*CELL} stroke={AXIS} strokeWidth="3"/>
  <line x1={LEFT} x2={LEFT} y1={TOP} y2={TOP+GRID.rows*CELL} stroke={AXIS} strokeWidth="3"/>
  {path.length>1&&<polyline points={path.map(p=>`${cx(p.x)},${cy(p.y)}`).join(' ')} fill="none" stroke={TRAIL} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>}
  <polygon points={star(cx(GOAL.x),cy(GOAL.y),22)} fill={goal?STAR_ON:STAR}/>
  {nextPoints(path).map(p=><circle key={`${p.x}-${p.y}`} cx={cx(p.x)} cy={cy(p.y)} r="17" fill={NEXT} opacity=".5" aria-hidden onClick={()=>onTap?.(p)} style={{cursor:onTap?'pointer':undefined}}/>)}
  <rect x={cx(at.x)-14} y={cy(at.y)-10} width="28" height="26" rx="8" fill={BODY}/>
  <rect x={cx(at.x)-10} y={cy(at.y)-22} width="20" height="14" rx="6" fill={PLATE}/>
 </svg>;
}
