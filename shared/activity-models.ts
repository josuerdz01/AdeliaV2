export const MAP_DIRECTIONS=[{label:'Norte',dx:0,dy:-1,symbol:'↑'},{label:'Oeste',dx:-1,dy:0,symbol:'←'},{label:'Este',dx:1,dy:0,symbol:'→'},{label:'Sur',dx:0,dy:1,symbol:'↓'}];
export const ROBOT_START=[0,2],ROBOT_GOAL=[2,1],PARK_GOAL=[2,0];
export function moveOnMap(position:number[],direction:number){const d=MAP_DIRECTIONS[direction];return [Math.max(0,Math.min(2,position[0]+d.dx)),Math.max(0,Math.min(2,position[1]+d.dy))];}
export function runRobot(steps:number[]){return steps.reduce(moveOnMap,[...ROBOT_START]);}
export const bridgeIsOpen=(keys:boolean[])=>keys.length===2&&keys.every(Boolean);
export const PAINT_COLORS=['Amarillo','Azul','Rojo'];
const MIXES:Record<string,{name:string;color:string}>={'Amarillo,Amarillo':{name:'amarillo',color:'#f3cd4d'},'Azul,Azul':{name:'azul',color:'#578adb'},'Rojo,Rojo':{name:'rojo',color:'#e57777'},'Amarillo,Azul':{name:'verde',color:'#70b797'},'Amarillo,Rojo':{name:'naranja',color:'#ec9d61'},'Azul,Rojo':{name:'violeta',color:'#a68af0'}};
export const mixPaints=(a:number,b:number)=>MIXES[[PAINT_COLORS[a],PAINT_COLORS[b]].sort().join(',')];
