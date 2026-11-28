// Sube y baja con el mismo mundo visual del foco. Solo dibuja y emite gestos.
import {useEffect,useLayoutEffect,useMemo,useRef,type MutableRefObject} from 'react';
import {Canvas,useFrame,useThree,type ThreeEvent} from '@react-three/fiber';
import {RoundedBox} from '@react-three/drei';
import * as THREE from 'three';
import {WEIGHTS,difference,type SeesawState,type Side} from '../../shared/seesaw';

type Props={state:SeesawState;onToggle:(side:Side,index:number)=>void;onUnavailable:()=>void;reduced:boolean};

// Colores de la escena del foco, más el morado de la app para las pesas.
const THEME={
 background:'#eff6f9',platform:'#dce9ef',platformEdge:'#c4d9e4',base:'#719eb2',baseTop:'#93b8c8',
 plank:'#ece8d8',handle:'#8e9386',weight:'#7950D6',weightTop:'#6034BC',box:'#f0b98d',ribbon:'#ddd9c7',
};
const PIVOT=1.02,PLANK_TOP=.1;
const SLOT:Record<Side,number[]>={left:[-1.14,-.6],right:[.5,.99,1.48,1.97,2.46]};
const FLOOR:Record<Side,number[]>={left:[-1.75,-1.2],right:[.35,.85,1.35,1.85,2.35]};
const BOX_X=-2.08;

function useLabel(text:string,color:string){
 const texture=useMemo(()=>{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const ctx=canvas.getContext('2d')!;
  ctx.fillStyle=color;ctx.font='700 92px Fredoka, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,64,70);
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;return map;
 },[text,color]);
 useEffect(()=>()=>texture.dispose(),[texture]);
 return texture;
}

function FitCamera(){
 const {camera,size}=useThree();
 useLayoutEffect(()=>{
  const cam=camera as THREE.PerspectiveCamera,aspect=size.width/size.height;
  cam.position.set(1.1,4.1,8.4);cam.lookAt(0,.62,.25);
  // En pantallas angostas se abre el lente para que quepan los dos extremos.
  cam.fov=Math.max(30,THREE.MathUtils.radToDeg(2*Math.atan(3.35/(9.1*aspect))));
  cam.updateProjectionMatrix();
 },[camera,size]);
 return null;
}

function Plank({angle}:{angle:MutableRefObject<number>}){
 const group=useRef<THREE.Group>(null);
 useFrame(()=>{if(group.current)group.current.rotation.z=angle.current;});
 return <group ref={group} position={[0,PIVOT,0]}>
  <RoundedBox args={[5.9,.2,1.05]} radius={.09} smoothness={4} castShadow receiveShadow><meshStandardMaterial color={THEME.plank} roughness={.45}/></RoundedBox>
  {[-2.82,2.82].map(x=><group key={x} position={[x,.1,-.2]}>
   <mesh position={[0,.22,0]} castShadow><cylinderGeometry args={[.05,.05,.44,16]}/><meshStandardMaterial color={THEME.handle} metalness={.6} roughness={.35}/></mesh>
   <mesh position={[0,.44,0]} rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[.065,.065,.5,16]}/><meshStandardMaterial color={THEME.base} roughness={.4}/></mesh>
  </group>)}
 </group>;
}

function Fulcrum(){
 const geometry=useMemo(()=>{
  const shape=new THREE.Shape();shape.moveTo(-.62,0);shape.lineTo(.62,0);shape.lineTo(.08,.8);shape.lineTo(-.08,.8);shape.closePath();
  const g=new THREE.ExtrudeGeometry(shape,{depth:.8,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:3});g.translate(0,0,-.4);return g;
 },[]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 return <group>
  <mesh geometry={geometry} position={[0,.08,0]} castShadow receiveShadow><meshStandardMaterial color={THEME.baseTop} roughness={.38} metalness={.3}/></mesh>
  <mesh position={[0,.05,0]} receiveShadow><boxGeometry args={[1.5,.1,1.15]}/><meshStandardMaterial color={THEME.base} roughness={.4} metalness={.25}/></mesh>
  <mesh position={[0,PIVOT-.13,0]} rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[.1,.1,1.18,24]}/><meshStandardMaterial color={THEME.handle} metalness={.8} roughness={.3}/></mesh>
 </group>;
}

// Coloca un objeto apoyado sobre la tabla, girando con ella alrededor del eje.
function onPlank(x:number,angle:number,target:THREE.Vector3){
 return target.set(x*Math.cos(angle)-PLANK_TOP*Math.sin(angle),PIVOT+x*Math.sin(angle)+PLANK_TOP*Math.cos(angle),0);
}

function MysteryBox({angle,reduced}:{angle:MutableRefObject<number>;reduced:boolean}){
 const group=useRef<THREE.Group>(null),shake=useRef(0),position=useMemo(()=>new THREE.Vector3(),[]);
 const mark=useLabel('?','#222039');
 useFrame((_,dt)=>{
  const g=group.current;if(!g)return;
  g.position.copy(onPlank(BOX_X,angle.current,position));g.rotation.z=angle.current;
  if(shake.current>0){shake.current=Math.max(0,shake.current-dt);g.rotation.y=Math.sin(shake.current*40)*.22*(shake.current/.5);}else g.rotation.y=0;
 });
 return <group ref={group} onClick={e=>{e.stopPropagation();if(!reduced)shake.current=.5;}}>
  <RoundedBox args={[.86,.82,.82]} radius={.09} smoothness={4} position={[0,.42,0]} castShadow receiveShadow><meshStandardMaterial color={THEME.box} roughness={.55}/></RoundedBox>
  <mesh position={[0,.835,0]}><boxGeometry args={[.17,.025,.84]}/><meshStandardMaterial color={THEME.ribbon} roughness={.4}/></mesh>
  <mesh position={[0,.42,.416]}><planeGeometry args={[.62,.62]}/><meshBasicMaterial map={mark} transparent toneMapped={false}/></mesh>
 </group>;
}

function Weight({side,index,angle,state,onToggle,reduced,invite}:{side:Side;index:number;angle:MutableRefObject<number>;invite:boolean}&Omit<Props,'onUnavailable'>){
 const removed=state.removed[side].includes(index);
 const group=useRef<THREE.Group>(null),started=useRef(false),lift=useRef(0);
 const drag=useRef<{x:number;y:number;moved:boolean;point:THREE.Vector3}|null>(null);
 const target=useMemo(()=>new THREE.Vector3(),[]),hit=useMemo(()=>new THREE.Vector3(),[]);
 const label=useLabel('1','#ffffff');
 const material=useMemo(()=>new THREE.MeshStandardMaterial({color:THEME.weight,roughness:.35,metalness:.2,emissive:'#FFB347',emissiveIntensity:0}),[]);
 useEffect(()=>()=>{material.dispose();document.body.style.cursor='auto';},[material]);
 useEffect(()=>{if(started.current)lift.current=reduced?0:1;},[removed,reduced]);

 useFrame(({clock},dt)=>{
  const g=group.current;if(!g)return;
  if(drag.current?.moved)target.copy(drag.current.point);
  else if(removed)target.set(FLOOR[side][index],0,1.35);
  else onPlank(SLOT[side][index],angle.current,target);
  const speed=!started.current||reduced?1000:drag.current?24:11;started.current=true;
  lift.current=Math.max(0,lift.current-dt*2.2);
  g.position.x=THREE.MathUtils.damp(g.position.x,target.x,speed,dt);
  g.position.y=THREE.MathUtils.damp(g.position.y,target.y+Math.sin(Math.PI*lift.current)*.55,speed,dt);
  g.position.z=THREE.MathUtils.damp(g.position.z,target.z,speed,dt);
  g.rotation.z=removed||drag.current?.moved?0:angle.current;
  // Invitación: brillo cálido y un saltito, sin letreros encima. La pesa que se puede quitar
  // primero lo hace una vez; las del piso lo hacen desfasadas para invitar a volver a ponerlas.
  const t=clock.elapsedTime,floorHop=removed&&!drag.current?.moved&&!reduced;
  const phase=((t+(floorHop?index*.55+(side==='right'?.3:0):0))%1.6)/1.6;
  const tilted=difference(state)!==0,strength=floorHop?(tilted?1:.45):1;
  material.emissiveIntensity=(invite||floorHop)&&!reduced?strength*(.1+.35*(Math.sin(t*3.2)+1)/2):0;
  if((invite||floorHop)&&!reduced&&phase<.3)g.position.y+=Math.sin(phase/.3*Math.PI)*.14*(floorHop&&tilted?1.8:strength);
 });

 const pointAt=(e:ThreeEvent<PointerEvent>)=>{const z=group.current?.position.z??0;return e.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,0,1),-z),hit);};
 function down(e:ThreeEvent<PointerEvent>){
  e.stopPropagation();const p=pointAt(e);if(!p||!group.current)return;
  (e.target as Element).setPointerCapture(e.pointerId);
  drag.current={x:p.x,y:p.y,moved:false,point:group.current.position.clone()};
 }
 function move(e:ThreeEvent<PointerEvent>){
  const d=drag.current;if(!d)return;e.stopPropagation();const p=pointAt(e);if(!p)return;
  if(Math.hypot(p.x-d.x,p.y-d.y)>.2)d.moved=true;
  d.point.set(THREE.MathUtils.clamp(p.x,-3,3),THREE.MathUtils.clamp(p.y-.2,0,2.6),group.current!.position.z);
 }
 function up(e:ThreeEvent<PointerEvent>){
  const d=drag.current;if(!d)return;e.stopPropagation();drag.current=null;
  (e.target as Element).releasePointerCapture(e.pointerId);
  // Un toque cambia de lugar. Al arrastrar, hay que llevarla de verdad al otro lugar.
  const far=Math.abs(d.point.y-d.y)>.35||Math.abs(d.point.x-d.x)>.6;
  const toFloor=!removed&&far&&d.point.y<.9,toPlank=removed&&d.point.y>.55;
  if(!d.moved||toFloor||toPlank)onToggle(side,index);
 }
 return <group ref={group}>
  <mesh position={[0,.19,0]} material={material} castShadow receiveShadow><cylinderGeometry args={[.19,.225,.38,32]}/></mesh>
  <mesh position={[0,.42,0]} castShadow><cylinderGeometry args={[.07,.09,.08,20]}/><meshStandardMaterial color={THEME.weightTop} roughness={.35} metalness={.3}/></mesh>
  <mesh position={[0,.5,0]} castShadow><torusGeometry args={[.08,.028,10,24]}/><meshStandardMaterial color={THEME.weightTop} roughness={.35} metalness={.3}/></mesh>
  <mesh position={[0,.19,.222]}><planeGeometry args={[.26,.26]}/><meshBasicMaterial map={label} transparent toneMapped={false}/></mesh>
  <mesh position={[0,.34,0]} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={()=>{drag.current=null;}}
   onPointerOver={()=>{document.body.style.cursor='pointer';}} onPointerOut={()=>{document.body.style.cursor='auto';}}>
   <boxGeometry args={[.48,.78,.7]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/>
  </mesh>
 </group>;
}

function World(props:Omit<Props,'onUnavailable'>){
 const {state,reduced}=props,diff=difference(state),angle=useRef(0);
 const goal=diff===0?0:Math.sign(diff)*Math.min(.23,.09+Math.abs(diff)*.05);
 useFrame((_,dt)=>{angle.current=THREE.MathUtils.damp(angle.current,goal,reduced?100:4.5,dt);});
 const untouched=!state.removed.left.length&&!state.removed.right.length;
 return <>
  <color attach="background" args={[THEME.background]}/><fog attach="fog" args={[THEME.background,12,26]}/>
  <FitCamera/>
  <ambientLight intensity={.9}/><hemisphereLight args={['#f4f2da','#b5cedb',1.6]}/>
  <directionalLight position={[-3,7,5]} intensity={2.4} color="#eee8d4" castShadow shadow-mapSize={[1024,1024]} shadow-normalBias={.03} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4}/>
  <directionalLight position={[4,2,-3]} intensity={1.6} color="#bbdce8"/>
  <group scale={[1,1,.66]}>
   <mesh position={[0,-.09,0]} receiveShadow><cylinderGeometry args={[3.45,3.45,.16,96]}/><meshStandardMaterial color={THEME.platform} roughness={.8}/></mesh>
   <mesh position={[0,-.19,0]}><cylinderGeometry args={[3.5,3.5,.08,96]}/><meshStandardMaterial color={THEME.platformEdge} roughness={.5} metalness={.4}/></mesh>
  </group>
  <Fulcrum/><Plank angle={angle}/><MysteryBox angle={angle} reduced={reduced}/>
  {(Object.keys(WEIGHTS) as Side[]).flatMap(side=>Array.from({length:WEIGHTS[side]},(_,i)=>
   <Weight key={`${side}-${i}`} side={side} index={i} angle={angle} invite={untouched&&side==='left'&&i===WEIGHTS.left-1} {...props}/>))}
 </>;
}

export default function SeesawScene({onUnavailable,...props}:Props){
 const cleanup=useRef<()=>void>(()=>{});
 useEffect(()=>()=>cleanup.current(),[]);
 return <div className="seesaw-scene">
  <Canvas shadows dpr={[1,1.75]} camera={{position:[1.1,4.1,8.4],fov:36}} gl={{antialias:true,alpha:false}} style={{touchAction:'none'}} resize={{debounce:{resize:120,scroll:0}}}
   aria-label="Sube y baja con una caja cerrada y pesas de un kilo. También puedes usar los botones de abajo."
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
