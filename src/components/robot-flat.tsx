// Respaldo 2D del plano del robot. Solo dibuja: las acciones están en los botones de RobotLab.
import {GOAL,GRID,type Point} from '../../shared/robot-plane';

const CELL=60,LEFT=40,TOP=16;
const W=LEFT+GRID.cols*CELL+16,H=TOP+GRID.rows*CELL+36;
const BACKGROUND='#f4fbf7',LINE='#bfe3d2',TRAIL='#7950D6',INK='#222039',BUMP='#e0566a';

// Centro de una casilla; y crece hacia arriba.
const cx=(x:number)=>LEFT+x*CELL+CELL/2;
const cy=(y:number)=>TOP+(GRID.rows-1-y)*CELL+CELL/2;

export function describeRobot(path:Point[],step:number){
 const at=path[Math.min(step,path.length-1)];
 return `Plano cartesiano de ${GRID.cols} columnas por ${GRID.rows} filas. El robot está en (${at.x}, ${at.y}). Hay una estrella en el plano.`;
}

export default function RobotFlat({path,step,bumps}:{path:Point[];step:number;bumps:number[]}){
 const at=path[Math.min(step,path.length-1)];
 const walked=path.slice(0,step+1);
 const bumped=bumps.filter(index=>index<step);
 return <svg className="robot-flat" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={describeRobot(path,step)}>
  <rect width={W} height={H} fill={BACKGROUND}/>
  {Array.from({length:GRID.cols},(_,x)=><g key={`x${x}`}>
   <line x1={cx(x)} x2={cx(x)} y1={TOP} y2={TOP+GRID.rows*CELL} stroke={LINE} strokeWidth="2"/>
   <text x={cx(x)} y={TOP+GRID.rows*CELL+22} textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>{x}</text>
  </g>)}
  {Array.from({length:GRID.rows},(_,y)=><g key={`y${y}`}>
   <line x1={LEFT} x2={LEFT+GRID.cols*CELL} y1={cy(y)} y2={cy(y)} stroke={LINE} strokeWidth="2"/>
   <text x={LEFT-14} y={cy(y)} textAnchor="middle" dominantBaseline="central" fontSize="16" fontWeight="700" fill={INK}>{y}</text>
  </g>)}
  <line x1={LEFT} x2={LEFT+GRID.cols*CELL} y1={TOP+GRID.rows*CELL} y2={TOP+GRID.rows*CELL} stroke={INK} strokeWidth="3"/>
  <line x1={LEFT} x2={LEFT} y1={TOP} y2={TOP+GRID.rows*CELL} stroke={INK} strokeWidth="3"/>
  {walked.length>1&&<polyline points={walked.map(p=>`${cx(p.x)},${cy(p.y)}`).join(' ')} fill="none" stroke={TRAIL} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="2 9"/>}
  <text x={cx(GOAL.x)} y={cy(GOAL.y)} textAnchor="middle" dominantBaseline="central" fontSize="34">⭐</text>
  {bumped.map(index=><text key={index} x={cx(path[index+1].x)+18} y={cy(path[index+1].y)-18} textAnchor="middle" dominantBaseline="central" fontSize="22" fontWeight="700" fill={BUMP}>✖</text>)}
  <text x={cx(at.x)} y={cy(at.y)} textAnchor="middle" dominantBaseline="central" fontSize="34">🤖</text>
 </svg>;
}
