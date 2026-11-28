// Robot en un plano cartesiano con el mundo visual del foco. Solo dibuja y emite gestos:
// el recorrido (path) vive en RobotLab y las reglas en shared/robot-plane.
import {useEffect,useLayoutEffect,useMemo,useRef,type KeyboardEvent} from 'react';
import {Canvas,useFrame,useThree,type ThreeEvent} from '@react-three/fiber';
import {RoundedBox} from '@react-three/drei';
import * as THREE from 'three';
import {GOAL,GRID,atGoal,current,moveBetween,nextPoints,same,type Move,type Point} from '../../shared/robot-plane';

type Props={
 path:Point[];          // recorrido desde (0, 0); el último punto es donde está el robot
 bump:number;           // contador: cada vez que cambia, el robot hace una sacudida corta (intento no válido)
 onTap:(point:Point)=>void;  // el niño tocó un punto del plano (vecino, anterior o cualquier otro)
 onMove:(move:Move)=>void;   // arrastre del robot o flecha del teclado
 onUnavailable:()=>void;
 reduced:boolean;
};

const THEME={
 background:'#eff6f9',platform:'#dce9ef',platformEdge:'#c4d9e4',
 steel:'#719eb2',steelLight:'#93b8c8',cream:'#f4f0e1',creamMid:'#e8e5d6',creamDark:'#ddd9c7',
 metal:'#8e9386',metalLight:'#b3b5a3',ink:'#1f2a23',axis:'#53624c',groove:'#d3cfbb',label:'#5e6b73',
 warm:'#ffbd44',warmLight:'#ffc65c',hint:'#ffcf73',purple:'#7950D6',
};
const CELL=.82,TOP=.19;
// x crece a la derecha; y crece hacia el fondo de la escena.
const world=(p:Point)=>new THREE.Vector3((p.x-(GRID.cols-1)/2)*CELL,TOP,((GRID.rows-1)/2-p.y)*CELL);
const toGrid=(v:THREE.Vector3):Point=>({x:Math.round(v.x/CELL+(GRID.cols-1)/2),y:Math.round((GRID.rows-1)/2-v.z/CELL)});
const HEADING:Record<Move,number>={down:0,right:Math.PI/2,up:Math.PI,left:-Math.PI/2};
const KEYS:Record<string,Move>={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'};

export function describeScene(path:Point[]){
 const at=current(path),steps=path.length-1;
 return `Plano cartesiano de ${GRID.cols} por ${GRID.rows} puntos. El robot está en (${at.x}, ${at.y}) después de ${steps} ${steps===1?'paso':'pasos'}. Hay una estrella en el plano.${atGoal(path)?' El robot llegó a la estrella.':''}`;
}

function FitCamera(){
 const {camera,size}=useThree();
 useLayoutEffect(()=>{
  const cam=camera as THREE.PerspectiveCamera,aspect=size.width/size.height;
  cam.position.set(.85,5.1,7.1);cam.lookAt(0,.15,.2);
  // En pantallas angostas se abre el lente para que quepa todo el plano, sin acercar la cámara.
  cam.fov=Math.max(30,THREE.MathUtils.radToDeg(2*Math.atan(2.95/(8.7*aspect))));
  cam.updateProjectionMatrix();
 },[camera,size]);
 return null;
}

function useLabel(text:string,color=THEME.label,weight=600){
 const texture=useMemo(()=>{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const ctx=canvas.getContext('2d')!;
  ctx.fillStyle=color;ctx.font=`${weight} 84px Fredoka, sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,64,70);
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;return map;
 },[text,color,weight]);
 useEffect(()=>()=>texture.dispose(),[texture]);
 return texture;
}

// Número chico tendido sobre la placa.
function FlatLabel({text,position,size=.27}:{text:string;position:[number,number,number];size?:number}){
 const map=useLabel(text);
 return <mesh position={position} rotation={[-Math.PI/2,0,0]} raycast={()=>null}><planeGeometry args={[size,size]}/><meshBasicMaterial map={map} transparent depthWrite={false}/></mesh>;
}

// Tira recta entre dos puntos del piso (ranura, eje o rastro).
function Strip({from,to,width,height,y,color,metal=0}:{from:THREE.Vector3;to:THREE.Vector3;width:number;height:number;y:number;color:string;metal?:number}){
 const length=from.distanceTo(to),mid=from.clone().add(to).multiplyScalar(.5),angle=Math.atan2(to.z-from.z,to.x-from.x);
 return <mesh position={[mid.x,y,mid.z]} rotation={[0,-angle,0]} raycast={()=>null} receiveShadow>
  <boxGeometry args={[length+width,height,width]}/><meshStandardMaterial color={color} roughness={.45} metalness={metal}/>
 </mesh>;
}

// Placa crema en dos niveles con la cuadrícula grabada, ejes finos de grafito y números discretos.
function Board(){
 const w=(GRID.cols-1)*CELL,d=(GRID.rows-1)*CELL;
 const origin=world({x:0,y:0}),xEnd=world({x:GRID.cols-1,y:0}).add(new THREE.Vector3(.36,0,0)),yEnd=world({x:0,y:GRID.rows-1}).add(new THREE.Vector3(0,0,-.36));
 return <group>
  <RoundedBox args={[w+1.12,.1,d+1.12]} radius={.05} smoothness={4} position={[-.07,.05,.07]} castShadow receiveShadow><meshStandardMaterial color={THEME.creamDark} roughness={.45} metalness={.2}/></RoundedBox>
  <RoundedBox args={[w+.96,.08,d+.96]} radius={.035} smoothness={5} position={[-.07,.14,.07]} receiveShadow><meshStandardMaterial color={THEME.cream} roughness={.42} metalness={.05}/></RoundedBox>
  {/* Tornillos en las esquinas de la placa */}
  {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([sx,sz])=><mesh key={`${sx}${sz}`} position={[-.07+sx*(w/2+.36),TOP+.004,.07+sz*(d/2+.36)]} raycast={()=>null}>
   <cylinderGeometry args={[.045,.045,.012,20]}/><meshStandardMaterial color={THEME.metalLight} metalness={.8} roughness={.3}/>
  </mesh>)}
  {Array.from({length:GRID.cols},(_,x)=>x>0&&<Strip key={`v${x}`} from={world({x,y:0})} to={world({x,y:GRID.rows-1})} width={.028} height={.004} y={TOP+.001} color={THEME.groove}/>)}
  {Array.from({length:GRID.rows},(_,y)=>y>0&&<Strip key={`h${y}`} from={world({x:0,y})} to={world({x:GRID.cols-1,y})} width={.028} height={.004} y={TOP+.001} color={THEME.groove}/>)}
  <Strip from={origin} to={xEnd} width={.034} height={.014} y={TOP+.006} color={THEME.axis}/>
  <Strip from={origin} to={yEnd} width={.034} height={.014} y={TOP+.006} color={THEME.axis}/>
  <mesh position={[xEnd.x+.06,TOP+.012,xEnd.z]} rotation={[0,0,-Math.PI/2]} raycast={()=>null}><coneGeometry args={[.055,.14,16]}/><meshStandardMaterial color={THEME.axis} roughness={.45}/></mesh>
  <mesh position={[yEnd.x,TOP+.012,yEnd.z-.06]} rotation={[-Math.PI/2,0,0]} raycast={()=>null}><coneGeometry args={[.055,.14,16]}/><meshStandardMaterial color={THEME.axis} roughness={.45}/></mesh>
  {/* Puntos del plano: pequeñas tachuelas donde el robot puede pararse */}
  {Array.from({length:GRID.cols*GRID.rows},(_,i)=>{const p=world({x:i%GRID.cols,y:Math.floor(i/GRID.cols)});return <mesh key={i} position={[p.x,TOP+.008,p.z]} raycast={()=>null}>
   <cylinderGeometry args={[.05,.055,.016,24]}/><meshStandardMaterial color={THEME.metalLight} metalness={.6} roughness={.35}/>
  </mesh>;})}
  {Array.from({length:GRID.cols},(_,x)=>{const p=world({x,y:0});return <FlatLabel key={`x${x}`} text={String(x)} position={[p.x+(x?0:-.2),TOP+.01,p.z+.3]}/>;})}
  {Array.from({length:GRID.rows-1},(_,i)=>{const p=world({x:0,y:i+1});return <FlatLabel key={`y${i}`} text={String(i+1)} position={[p.x-.3,TOP+.01,p.z]}/>;})}
  <FlatLabel text="x" position={[xEnd.x+.1,TOP+.01,xEnd.z+.27]} size={.26}/>
  <FlatLabel text="y" position={[yEnd.x-.27,TOP+.01,yEnd.z-.08]} size={.26}/>
 </group>;
}

// Recorrido hecho: una tira fina de azul acero claro, como una pista impresa sobre la placa.
function Trail({path}:{path:Point[]}){
 const points=path.map(world);
 return <group>
  {points.slice(1).map((p,i)=><Strip key={i} from={points[i]} to={p} width={.07} height={.01} y={TOP+.012} color={THEME.steelLight} metal={.2}/>)}
  {points.slice(0,-1).map((p,i)=><mesh key={`d${i}`} position={[p.x,TOP+.014,p.z]} raycast={()=>null}><cylinderGeometry args={[.075,.075,.012,24]}/><meshStandardMaterial color={THEME.steel} roughness={.4} metalness={.25}/></mesh>)}
 </group>;
}

// Brillo suave en los puntos vecinos a los que el robot puede avanzar.
function Hints({points,reduced}:{points:Point[];reduced:boolean}){
 const materials=useRef<(THREE.MeshBasicMaterial|null)[]>([]);
 useFrame(({clock})=>{
  const pulse=reduced?.55:.38+.3*(Math.sin(clock.elapsedTime*3.2)+1)/2;
  materials.current.forEach(m=>{if(m)m.opacity=pulse;});
 });
 return <group>
  {points.map((p,i)=>{const v=world(p);return <group key={`${p.x},${p.y}`} position={[v.x,TOP+.045,v.z]}>
   <mesh rotation={[-Math.PI/2,0,0]} raycast={()=>null}><circleGeometry args={[.2,40]}/><meshBasicMaterial ref={m=>{materials.current[i]=m;}} color={THEME.hint} transparent opacity={.5} depthWrite={false} toneMapped={false}/></mesh>
   <mesh rotation={[-Math.PI/2,0,0]} position={[0,.002,0]} raycast={()=>null}><ringGeometry args={[.2,.235,40]}/><meshBasicMaterial color={THEME.warm} transparent opacity={.55} depthWrite={false}/></mesh>
  </group>;})}
 </group>;
}

function useGlowMap(){
 const map=useMemo(()=>{
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d')!;
  const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,210,105,.55)');g.addColorStop(.35,'rgba(255,194,66,.16)');g.addColorStop(1,'rgba(255,194,66,0)');
  x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);
 },[]);
 useEffect(()=>()=>map.dispose(),[map]);
 return map;
}

// Baliza de la meta: base metálica en dos niveles sobre el punto y una estrella de vidrio que flota encima.
// Al llegar el robot, se enciende con luz cálida como el foco.
function Beacon({won,reduced}:{won:boolean;reduced:boolean}){
 const p=world(GOAL),star=useRef<THREE.Group>(null),glass=useRef<THREE.MeshPhysicalMaterial>(null),lens=useRef<THREE.MeshStandardMaterial>(null);
 const light=useRef<THREE.PointLight>(null),glow=useRef<THREE.SpriteMaterial>(null);
 const glowMap=useGlowMap();
 const geometry=useMemo(()=>{
  const shape=new THREE.Shape();
  for(let i=0;i<10;i++){const r=i%2?.095:.22,a=Math.PI/2+i*Math.PI/5;i?shape.lineTo(Math.cos(a)*r,Math.sin(a)*r):shape.moveTo(Math.cos(a)*r,Math.sin(a)*r);}
  const g=new THREE.ExtrudeGeometry(shape,{depth:.07,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:4,curveSegments:8});g.center();return g;
 },[]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 useFrame(({clock},dt)=>{
  const speed=reduced?100:6,t=clock.elapsedTime;
  if(star.current){
   // Gira de lado a lado, sin quedar nunca de canto frente a la cámara.
   star.current.rotation.y=reduced?0:Math.sin(t*(won?2.4:.9))*.55;
   star.current.position.y=1.0+(reduced?0:Math.sin(t*1.8)*.035);
  }
  if(glass.current){
   glass.current.emissiveIntensity=THREE.MathUtils.damp(glass.current.emissiveIntensity,won?1.7:.05,speed,dt);
   glass.current.color.lerp(new THREE.Color(won?'#ffe3a2':'#e9e2bf'),1-Math.exp(-dt*(reduced?100:8)));
  }
  if(lens.current)lens.current.emissiveIntensity=THREE.MathUtils.damp(lens.current.emissiveIntensity,won?1.4:0,speed,dt);
  if(light.current)light.current.intensity=THREE.MathUtils.damp(light.current.intensity,won?5:0,speed,dt);
  if(glow.current)glow.current.opacity=THREE.MathUtils.damp(glow.current.opacity,won?.5:0,speed,dt);
 });
 return <group position={[p.x,TOP,p.z]}>
  <mesh position={[0,.012,0]} receiveShadow raycast={()=>null}><cylinderGeometry args={[.3,.32,.024,48]}/><meshStandardMaterial color={THEME.metal} metalness={.8} roughness={.3}/></mesh>
  <mesh position={[0,.03,0]} rotation={[Math.PI/2,0,0]} raycast={()=>null}><torusGeometry args={[.27,.014,10,48]}/><meshStandardMaterial color={THEME.metalLight} metalness={.8} roughness={.3}/></mesh>
  <mesh position={[0,.03,0]} receiveShadow raycast={()=>null}><cylinderGeometry args={[.22,.22,.014,48]}/><meshStandardMaterial ref={lens} color={THEME.creamMid} emissive={THEME.warm} emissiveIntensity={0} roughness={.3} metalness={.1}/></mesh>
  {/* Mástil metálico detrás del punto: une la estrella con su base sin estorbarle al robot */}
  <mesh position={[0,.42,-.28]} castShadow raycast={()=>null}><cylinderGeometry args={[.018,.024,.84,16]}/><meshStandardMaterial color={THEME.metal} metalness={.8} roughness={.3}/></mesh>
  <mesh position={[0,.02,-.28]} raycast={()=>null}><cylinderGeometry args={[.06,.07,.04,24]}/><meshStandardMaterial color={THEME.metalLight} metalness={.8} roughness={.3}/></mesh>
  <group ref={star} position={[0,1.0,-.28]}>
   <mesh geometry={geometry} raycast={()=>null}>
    <meshPhysicalMaterial ref={glass} color="#e9e2bf" emissive={THEME.warm} emissiveIntensity={.05} roughness={.2} metalness={.02} transmission={.25} thickness={.3} transparent opacity={.92} clearcoat={1}/>
   </mesh>
  </group>
  <sprite position={[0,1.0,-.28]} scale={[2.2,2.2,1]} raycast={()=>null}><spriteMaterial ref={glow} map={glowMap} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending}/></sprite>
  <pointLight ref={light} position={[0,.95,0]} color={THEME.warmLight} intensity={0} distance={5} decay={2}/>
 </group>;
}

function Robot({path,bump,onMove,reduced,won}:Pick<Props,'path'|'bump'|'onMove'|'reduced'>&{won:boolean}){
 const group=useRef<THREE.Group>(null),body=useRef<THREE.Group>(null);
 // Un solo material para los dos ojos: se iluminan juntos.
 const eyes=useMemo(()=>new THREE.MeshStandardMaterial({color:'#fff1cc',emissive:THEME.warm,emissiveIntensity:.6,roughness:.3}),[]);
 const shake=useRef(0),jump=useRef(0),started=useRef(false);
 const drag=useRef<{start:THREE.Vector3;offset:THREE.Vector3}|null>(null);
 const plane=useMemo(()=>new THREE.Plane(new THREE.Vector3(0,1,0),-TOP),[]),hit=useMemo(()=>new THREE.Vector3(),[]);
 const at=current(path),target=world(at);
 const last=path.length>1?moveBetween(path[path.length-2],at):null;
 const heading=useRef(0);
 if(last)heading.current=HEADING[last];

 useEffect(()=>()=>{eyes.dispose();document.body.style.cursor='auto';},[eyes]);
 useEffect(()=>{if(bump>0&&!reduced)shake.current=.45;},[bump,reduced]);
 useEffect(()=>{if(won&&!reduced)jump.current=.9;},[won,reduced]);

 useFrame(({clock},dt)=>{
  const g=group.current,b=body.current;if(!g||!b)return;
  const speed=!started.current||reduced?1000:drag.current?30:8;started.current=true;
  const goal=drag.current?target.clone().add(drag.current.offset):target;
  g.position.x=THREE.MathUtils.damp(g.position.x,goal.x,speed,dt);
  g.position.z=THREE.MathUtils.damp(g.position.z,goal.z,speed,dt);
  // Gira por el camino más corto hacia donde avanzó.
  const turn=((heading.current-g.rotation.y+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;
  g.rotation.y=reduced?heading.current:g.rotation.y+turn*(1-Math.exp(-dt*10));
  const moving=Math.hypot(g.position.x-goal.x,g.position.z-goal.z);
  jump.current=Math.max(0,jump.current-dt);
  b.position.y=(reduced?0:Math.min(.05,moving*.12))+(jump.current>0?Math.abs(Math.sin(jump.current*7))*.22:0);
  // Error: sacudida corta de lado a lado, nunca rojo.
  if(shake.current>0){shake.current=Math.max(0,shake.current-dt);b.rotation.y=Math.sin(shake.current*42)*.3*(shake.current/.45);}else b.rotation.y=0;
  const idle=reduced?.7:.55+.25*(Math.sin(clock.elapsedTime*2.2)+1)/2;eyes.emissiveIntensity=THREE.MathUtils.damp(eyes.emissiveIntensity,won?3:idle,reduced?100:6,dt);
 });

 // Arrastre: el robot sigue al dedo solo en línea recta y como máximo un punto; al soltar, avanza si pasó la mitad.
 function down(e:ThreeEvent<PointerEvent>){
  e.stopPropagation();const p=e.ray.intersectPlane(plane,hit);if(!p)return;
  (e.target as Element).setPointerCapture(e.pointerId);
  drag.current={start:p.clone(),offset:new THREE.Vector3()};
 }
 function move(e:ThreeEvent<PointerEvent>){
  const d=drag.current;if(!d)return;e.stopPropagation();const p=e.ray.intersectPlane(plane,hit);if(!p)return;
  const dx=p.x-d.start.x,dz=p.z-d.start.z;
  if(Math.abs(dx)>=Math.abs(dz))d.offset.set(THREE.MathUtils.clamp(dx,-CELL,CELL),0,0);
  else d.offset.set(0,0,THREE.MathUtils.clamp(dz,-CELL,CELL));
 }
 function up(e:ThreeEvent<PointerEvent>){
  const d=drag.current;if(!d)return;e.stopPropagation();drag.current=null;
  (e.target as Element).releasePointerCapture(e.pointerId);
  const {x,z}=d.offset;
  if(Math.max(Math.abs(x),Math.abs(z))<CELL*.4)return;
  onMove(Math.abs(x)>=Math.abs(z)?(x>0?'right':'left'):(z>0?'down':'up'));
 }

 const start=world(path[0]??at);
 return <group ref={group} position={[start.x,TOP,start.z]}>
  <group ref={body} scale={1.12}>
   {/* Ruedas metálicas con tapón */}
   {[-1,1].flatMap(sx=>[-1,1].map(sz=><group key={`${sx}${sz}`} position={[sx*.165,.075,sz*.1]} rotation={[0,0,Math.PI/2]}>
    <mesh castShadow><cylinderGeometry args={[.075,.075,.05,28]}/><meshStandardMaterial color={THEME.metal} metalness={.8} roughness={.3}/></mesh>
    <mesh position={[0,sx*.028,0]}><cylinderGeometry args={[.035,.035,.012,20]}/><meshStandardMaterial color={THEME.metalLight} metalness={.8} roughness={.3}/></mesh>
   </group>))}
   <RoundedBox args={[.3,.07,.32]} radius={.03} smoothness={4} position={[0,.1,0]} castShadow><meshStandardMaterial color={THEME.steel} roughness={.4} metalness={.28}/></RoundedBox>
   <RoundedBox args={[.3,.22,.26]} radius={.06} smoothness={5} position={[0,.25,0]} castShadow><meshStandardMaterial color={THEME.steelLight} roughness={.4} metalness={.25}/></RoundedBox>
   <RoundedBox args={[.16,.09,.02]} radius={.01} smoothness={4} position={[0,.25,.13]}><meshStandardMaterial color={THEME.cream} roughness={.4}/></RoundedBox>
   {[-.04,0,.04].map(x=><mesh key={x} position={[x,.25,.141]}><boxGeometry args={[.018,.05,.006]}/><meshStandardMaterial color={THEME.metal} metalness={.7} roughness={.35}/></mesh>)}
   <mesh position={[0,.38,0]} castShadow><cylinderGeometry args={[.05,.06,.05,24]}/><meshStandardMaterial color={THEME.metal} metalness={.8} roughness={.3}/></mesh>
   <RoundedBox args={[.32,.22,.25]} radius={.07} smoothness={5} position={[0,.5,0]} castShadow><meshStandardMaterial color={THEME.cream} roughness={.38} metalness={.05}/></RoundedBox>
   <RoundedBox args={[.24,.1,.02]} radius={.035} smoothness={4} position={[0,.505,.122]}><meshStandardMaterial color={THEME.ink} roughness={.35}/></RoundedBox>
   {[-1,1].map(s=><mesh key={`e${s}`} position={[s*.055,.505,.133]} rotation={[Math.PI/2,0,0]} material={eyes}>
    <cylinderGeometry args={[.022,.022,.008,20]}/>
   </mesh>)}
   {[-1,1].map(s=><mesh key={`o${s}`} position={[s*.165,.5,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.04,.04,.025,20]}/><meshStandardMaterial color={THEME.metalLight} metalness={.8} roughness={.3}/></mesh>)}
   <mesh position={[0,.67,0]}><cylinderGeometry args={[.01,.012,.12,10]}/><meshStandardMaterial color={THEME.metal} metalness={.8} roughness={.3}/></mesh>
   <mesh position={[0,.74,0]} castShadow><sphereGeometry args={[.032,20,14]}/><meshStandardMaterial color={THEME.purple} roughness={.35} metalness={.25}/></mesh>
  </group>
  {/* Zona de toque invisible, más grande que el robot */}
  <mesh position={[0,.38,0]} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={()=>{drag.current=null;}} onClick={e=>e.stopPropagation()}
   onPointerOver={()=>{document.body.style.cursor='grab';}} onPointerOut={()=>{document.body.style.cursor='auto';}}>
   <boxGeometry args={[.6,.85,.6]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/>
  </mesh>
 </group>;
}

// Capa invisible sobre la placa: un toque cerca de un punto se manda como ese punto.
function TapLayer({path,onTap}:Pick<Props,'path'|'onTap'>){
 const w=(GRID.cols-1)*CELL+CELL,d=(GRID.rows-1)*CELL+CELL;
 const near=(v:THREE.Vector3)=>{
  const p=toGrid(v),c=world(p);
  const inside=p.x>=0&&p.x<GRID.cols&&p.y>=0&&p.y<GRID.rows;
  return inside&&Math.hypot(v.x-c.x,v.z-c.z)<CELL*.45?p:null;
 };
 const reachable=(p:Point|null)=>!!p&&(nextPoints(path).some(n=>same(n,p))||(path.length>1&&same(path[path.length-2],p)));
 return <mesh position={[0,TOP+.03,0]} rotation={[-Math.PI/2,0,0]}
  onClick={e=>{e.stopPropagation();const p=near(e.point);if(p)onTap(p);}}
  onPointerMove={e=>{document.body.style.cursor=reachable(near(e.point))?'pointer':'auto';}}
  onPointerOut={()=>{document.body.style.cursor='auto';}}>
  <planeGeometry args={[w,d]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/>
 </mesh>;
}

function World({path,bump,onTap,onMove,reduced}:Omit<Props,'onUnavailable'>){
 const won=atGoal(path);
 return <>
  <color attach="background" args={[THEME.background]}/><fog attach="fog" args={[THEME.background,10,24]}/>
  <FitCamera/>
  <ambientLight intensity={.9}/><hemisphereLight args={['#f4f2da','#b5cedb',1.6]}/>
  <directionalLight position={[-3,7,5]} intensity={2.4} color="#eee8d4" castShadow shadow-mapSize={[1024,1024]} shadow-normalBias={.03} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4}/>
  <directionalLight position={[4,2,-3]} intensity={1.8} color="#bbdce8"/>
  <mesh position={[0,-.08,0]} receiveShadow><cylinderGeometry args={[3.2,3.2,.16,96]}/><meshStandardMaterial color={THEME.platform} roughness={.8}/></mesh>
  <mesh position={[0,-.18,0]}><cylinderGeometry args={[3.25,3.25,.07,96]}/><meshStandardMaterial color={THEME.platformEdge} roughness={.5} metalness={.4}/></mesh>
  <Board/><Trail path={path}/><Hints points={nextPoints(path)} reduced={reduced}/>
  <Beacon won={won} reduced={reduced}/>
  <TapLayer path={path} onTap={onTap}/>
  <Robot path={path} bump={bump} onMove={onMove} reduced={reduced} won={won}/>
 </>;
}

export default function RobotScene({onUnavailable,...props}:Props){
 const cleanup=useRef<()=>void>(()=>{});
 useEffect(()=>()=>cleanup.current(),[]);
 // Con la escena enfocada, las flechas del teclado mueven al robot.
 function key(e:KeyboardEvent<HTMLDivElement>){
  const move=KEYS[e.key];if(!move)return;
  e.preventDefault();props.onMove(move);
 }
 return <div className="robot-scene" role="img" tabIndex={0} onKeyDown={key} aria-label={describeScene(props.path)}>
  <Canvas shadows dpr={[1,1.75]} camera={{position:[.85,5.1,7.1],fov:34}} gl={{antialias:true,alpha:false}} style={{touchAction:'none'}} resize={{debounce:{resize:120,scroll:0}}}
   aria-label="Plano cartesiano con un robot y una estrella. Toca un punto vecino o arrastra al robot para moverlo."
   onCreated={({gl})=>{
    let timer=0;const canvas=gl.domElement;
    const lost=(e:Event)=>{e.preventDefault();timer=window.setTimeout(onUnavailable,2500);};
    const restored=()=>window.clearTimeout(timer);
    canvas.addEventListener('webglcontextlost',lost);canvas.addEventListener('webglcontextrestored',restored);
    cleanup.current=()=>{window.clearTimeout(timer);canvas.removeEventListener('webglcontextlost',lost);canvas.removeEventListener('webglcontextrestored',restored);};
   }}>
   <World {...props}/>
  </Canvas>
 </div>;
}

