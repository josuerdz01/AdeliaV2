// Robot en un plano cartesiano. Solo dibuja: el programa y el paso actual viven en RobotLab.
import {useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import {Canvas,useFrame,useThree,type ThreeEvent} from '@react-three/fiber';
import {RoundedBox} from '@react-three/drei';
import * as THREE from 'three';
import {GOAL,GRID} from '../../shared/robot-plane';

type Point={x:number;y:number};
type Props={path:Point[];step:number;bumps:number[];onPlay:()=>void;onUnavailable:()=>void;reduced:boolean};

const THEME={
 platform:['#E0F5EC','#C4E8D8','#88CDB0'],board:'#FFFFFF',line:'#D9D3E8',axis:'#222039',
 body:'#A68AF0',face:'#FFFFFF',eye:'#222039',antenna:'#FFD36D',wheel:'#3B3757',star:'#FFC83D',trail:'#88CDB0',glow:'#FFB347',
};
const CELL=1.12;
const world=(p:Point)=>new THREE.Vector3((p.x-(GRID.cols-1)/2)*CELL,0,((GRID.rows-1)/2-p.y)*CELL);
const hop=(t:number)=>{const phase=(t%1.6)/1.6;return phase<.3?Math.sin(phase/.3*Math.PI)*.16:0;};

function FitCamera(){
 const {camera,size}=useThree();
 useLayoutEffect(()=>{const cam=camera as THREE.OrthographicCamera;cam.zoom=Math.min(size.width/7,size.height/5.3);cam.lookAt(0,0,.1);cam.updateProjectionMatrix();},[camera,size]);
 return null;
}

function useText(text:string,color=THEME.axis,size=80){
 const texture=useMemo(()=>{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const ctx=canvas.getContext('2d')!;
  ctx.fillStyle=color;ctx.font=`700 ${size}px Fredoka, sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,64,70);
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;return map;
 },[text,color,size]);
 useEffect(()=>()=>texture.dispose(),[texture]);
 return texture;
}

// Número tendido sobre la mesa, legible desde la cámara.
function FlatText({text,position,size=.42,color}:{text:string;position:[number,number,number];size?:number;color?:string}){
 const map=useText(text,color);
 return <mesh position={position} rotation={[-Math.PI/2,0,0]} raycast={()=>null}><planeGeometry args={[size,size]}/><meshBasicMaterial map={map} transparent toneMapped={false}/></mesh>;
}

function Bar({from,to,width,color,y=.07}:{from:THREE.Vector3;to:THREE.Vector3;width:number;color:string;y?:number}){
 const length=from.distanceTo(to),mid=from.clone().add(to).multiplyScalar(.5),angle=Math.atan2(to.z-from.z,to.x-from.x);
 return <mesh position={[mid.x,y,mid.z]} rotation={[0,-angle,0]} raycast={()=>null}><boxGeometry args={[length+width,.02,width]}/><meshBasicMaterial color={color}/></mesh>;
}

function Plane(){
 const origin=world({x:0,y:0}),maxX=world({x:GRID.cols-1,y:0}),maxY=world({x:0,y:GRID.rows-1});
 const pad=.45;
 return <group>
  <RoundedBox args={[(GRID.cols-1)*CELL+pad*2+.5,.08,(GRID.rows-1)*CELL+pad*2+.5]} radius={.04} smoothness={3} position={[.12,.02,-.12]} receiveShadow><meshStandardMaterial color={THEME.board} roughness={.85}/></RoundedBox>
  {Array.from({length:GRID.cols},(_,x)=><Bar key={`v${x}`} from={world({x,y:0})} to={world({x,y:GRID.rows-1})} width={.03} color={THEME.line}/>)}
  {Array.from({length:GRID.rows},(_,y)=><Bar key={`h${y}`} from={world({x:0,y})} to={world({x:GRID.cols-1,y})} width={.03} color={THEME.line}/>)}
  <Bar from={origin} to={maxX.clone().add(new THREE.Vector3(.45,0,0))} width={.06} color={THEME.axis} y={.075}/>
  <Bar from={origin} to={maxY.clone().add(new THREE.Vector3(0,0,-.45))} width={.06} color={THEME.axis} y={.075}/>
  {Array.from({length:GRID.cols},(_,x)=>{const p=world({x,y:0});return <FlatText key={`x${x}`} text={String(x)} position={[p.x,.09,p.z+.42]}/>;})}
  {Array.from({length:GRID.rows-1},(_,i)=>{const y=i+1,p=world({x:0,y});return <FlatText key={`y${y}`} text={String(y)} position={[p.x-.42,.09,p.z]}/>;})}
  <FlatText text="x" position={[maxX.x+.75,.09,maxX.z]} size={.46} color="#6034BC"/>
  <FlatText text="y" position={[maxY.x,.09,maxY.z-.75]} size={.46} color="#6034BC"/>
 </group>;
}

function Star({won,reduced}:{won:boolean;reduced:boolean}){
 const group=useRef<THREE.Group>(null),p=world(GOAL);
 const geometry=useMemo(()=>{
  const shape=new THREE.Shape();
  for(let i=0;i<10;i++){const r=i%2?.13:.3,a=Math.PI/2+i*Math.PI/5;i?shape.lineTo(Math.cos(a)*r,Math.sin(a)*r):shape.moveTo(Math.cos(a)*r,Math.sin(a)*r);}
  const g=new THREE.ExtrudeGeometry(shape,{depth:.1,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2});g.center();return g;
 },[]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 useFrame(({clock},dt)=>{const g=group.current;if(!g)return;if(!reduced)g.rotation.y+=dt*(won?4:.8);g.position.y=.55+(reduced?0:won?Math.abs(Math.sin(clock.elapsedTime*6))*.3:Math.sin(clock.elapsedTime*2)*.05);});
 return <group position={[p.x,0,p.z]}>
  <mesh position={[0,.08,0]} rotation={[-Math.PI/2,0,0]} raycast={()=>null}><ringGeometry args={[.22,.32,32]}/><meshBasicMaterial color={THEME.star} transparent opacity={.6}/></mesh>
  <group ref={group}><mesh geometry={geometry} castShadow><meshStandardMaterial color={THEME.star} roughness={.35} metalness={.1} emissive={THEME.star} emissiveIntensity={.25}/></mesh></group>
 </group>;
}

function Trail({path,step}:{path:Point[];step:number}){
 const points=path.slice(0,step+1).map(world);
 return <group>
  {points.slice(1).map((p,i)=><Bar key={i} from={points[i]} to={p} width={.12} color={THEME.trail} y={.085}/>)}
  {points.map((p,i)=><mesh key={`d${i}`} position={[p.x,.09,p.z]} rotation={[-Math.PI/2,0,0]} raycast={()=>null}><circleGeometry args={[.1,20]}/><meshBasicMaterial color={THEME.trail}/></mesh>)}
 </group>;
}

function Robot({path,step,bumps,onPlay,reduced}:Omit<Props,'onUnavailable'>){
 const group=useRef<THREE.Group>(null),shake=useRef(0),jump=useRef(0);
 const target=world(path[Math.min(step,path.length-1)]??{x:0,y:0});
 const last=path[path.length-1],won=step===path.length-1&&path.length>1&&last.x===GOAL.x&&last.y===GOAL.y;
 const idle=step===0;
 const accent=useMemo(()=>new THREE.MeshStandardMaterial({color:THEME.antenna,roughness:.4,emissive:THEME.glow,emissiveIntensity:0}),[]);
 useEffect(()=>()=>{accent.dispose();document.body.style.cursor='auto';},[accent]);
 // Un choque con la orilla del plano se nota como sacudida, sin texto.
 useEffect(()=>{if(step>0&&bumps.includes(step-1)&&!reduced)shake.current=.5;},[step,bumps,reduced]);
 useEffect(()=>{if(won&&!reduced)jump.current=1.2;},[won,reduced]);
 // Hacia dónde mira: la dirección del paso actual, o del siguiente si aún no sale.
 const heading=useMemo(()=>{
  const from=path[Math.max(0,step-1)],to=path[Math.max(1,step)]??from;
  if(!from||!to||(from.x===to.x&&from.y===to.y))return null;
  return Math.atan2(to.x-from.x,from.y-to.y);
 },[path,step]);

 useFrame(({clock},dt)=>{
  const g=group.current;if(!g)return;
  const speed=reduced?100:7;
  g.position.x=THREE.MathUtils.damp(g.position.x,target.x,speed,dt);
  g.position.z=THREE.MathUtils.damp(g.position.z,target.z,speed,dt);
  const moving=Math.hypot(g.position.x-target.x,g.position.z-target.z);
  jump.current=Math.max(0,jump.current-dt);
  g.position.y=(reduced?0:Math.min(.12,moving*.4))+(jump.current>0?Math.abs(Math.sin(jump.current*10))*.35:0)+(idle&&!reduced&&path.length>1?hop(clock.elapsedTime):0);
  if(heading!==null)g.rotation.y=THREE.MathUtils.damp(g.rotation.y,heading,reduced?100:9,dt);
  if(shake.current>0){shake.current=Math.max(0,shake.current-dt);g.rotation.z=Math.sin(shake.current*45)*.25*(shake.current/.5);}else g.rotation.z=0;
  accent.emissiveIntensity=idle&&path.length>1&&!reduced?.2+.6*(Math.sin(clock.elapsedTime*3.2)+1)/2:won?.8:0;
 });
 const start=world(path[0]??{x:0,y:0});
 function tap(e:ThreeEvent<MouseEvent>){e.stopPropagation();onPlay();}
 return <group ref={group} position={[start.x,0,start.z]}>
  {[-1,1].map(s=><mesh key={s} position={[s*.24,.13,0]} rotation={[0,0,Math.PI/2]} castShadow><cylinderGeometry args={[.13,.13,.1,24]}/><meshStandardMaterial color={THEME.wheel} roughness={.6}/></mesh>)}
  <RoundedBox args={[.46,.36,.4]} radius={.08} smoothness={4} position={[0,.34,0]} castShadow><meshStandardMaterial color={THEME.body} roughness={.5}/></RoundedBox>
  <RoundedBox args={[.4,.3,.34]} radius={.08} smoothness={4} position={[0,.66,0]} castShadow><meshStandardMaterial color={THEME.face} roughness={.5}/></RoundedBox>
  {[-1,1].map(s=><mesh key={`e${s}`} position={[s*.08,.68,-.172]}><sphereGeometry args={[.04,16,12]}/><meshStandardMaterial color={THEME.eye}/></mesh>)}
  <mesh position={[0,.88,0]}><cylinderGeometry args={[.015,.015,.14,8]}/><meshStandardMaterial color={THEME.wheel}/></mesh>
  <mesh position={[0,.97,0]} material={accent}><sphereGeometry args={[.055,16,12]}/></mesh>
  <mesh position={[0,.5,0]} onClick={tap} onPointerOver={()=>{document.body.style.cursor='pointer';}} onPointerOut={()=>{document.body.style.cursor='auto';}}>
   <boxGeometry args={[.9,1.1,.9]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/>
  </mesh>
 </group>;
}

function World(props:Omit<Props,'onUnavailable'>){
 const {path,step,reduced}=props,last=path[path.length-1];
 const won=step===path.length-1&&path.length>1&&last.x===GOAL.x&&last.y===GOAL.y;
 return <>
  <FitCamera/>
  <ambientLight intensity={.85} color="#F2FFF8"/><hemisphereLight args={['#FFFFFF','#88CDB0',.7]}/>
  <directionalLight castShadow position={[3,8,4]} intensity={1.5} shadow-mapSize={[1024,1024]} shadow-normalBias={.03} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5}/>
  <group scale={[1,1,.8]}>
   <mesh position={[0,-.36,0]}><cylinderGeometry args={[4.15,4.25,.34,64]}/><meshStandardMaterial color={THEME.platform[2]} roughness={.8}/></mesh>
   <mesh position={[0,-.13,0]} receiveShadow><cylinderGeometry args={[4.1,4.15,.14,64]}/><meshStandardMaterial color={THEME.platform[1]} roughness={.8}/></mesh>
   <mesh position={[0,-.05,0]} receiveShadow><cylinderGeometry args={[3.9,3.9,.04,64]}/><meshStandardMaterial color={THEME.platform[0]} roughness={.85}/></mesh>
  </group>
  <Plane/><Trail path={path} step={step}/><Star won={won} reduced={reduced}/><Robot {...props}/>
 </>;
}

export default function RobotScene({onUnavailable,...props}:Props){
 const cleanup=useRef<()=>void>(()=>{});
 useEffect(()=>()=>cleanup.current(),[]);
 return <div className="robot-scene">
  <Canvas orthographic shadows dpr={[1,1.75]} camera={{position:[0,8,6.4],near:.1,far:60,zoom:50}} gl={{antialias:true,alpha:true}} style={{touchAction:'none'}} resize={{debounce:{resize:120,scroll:0}}}
   aria-label="Plano cartesiano con un robot en el origen y una estrella. Arma tu programa con los botones de flechas."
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
