// Dos pasteles largos en sus charolas y un cuchillo que corta los dos, con el mundo visual del foco.
// Solo dibuja y emite gestos: el estado vive en FractionsLab.
import {useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import {Canvas,useFrame,useThree,type ThreeEvent} from '@react-three/fiber';
import {RoundedBox} from '@react-three/drei';
import * as THREE from 'three';
import {AMOUNTS,canMove,describe,fits,sameSize,type BarId,type ChocoState} from '../../shared/chocolate';

type Props={state:ChocoState;onCut:()=>void;onMove:(bar:BarId)=>void;onReturn:(bar:BarId)=>void;onUnavailable:()=>void;reduced:boolean};

// Paleta del foco: fondo y plataforma azul pálido, cerámica crema, metal gris verdoso, grafito.
const THEME={
 background:'#eff6f9',platform:'#dce9ef',platformEdge:'#c4d9e4',
 ceramic:'#e8e5d6',ceramicLight:'#f4f0e1',rim:'#c3c5b4',metal:'#b3b5a3',metalDark:'#8e9386',tick:'#5e6b73',
 blade:'#d6d8d0',graphite:'#1f2a23',graphiteSoft:'#53624c',accent:'#7950D6',warm:'#ffbd44',warmLight:'#ffc65c',
};
type Layers={sponge:string;filling:string;frosting:string;crack:string};
// Chocolate y fresa desaturados: se distinguen por valor (oscuro / claro) y no por saturación.
const CAKE:Record<BarId,Layers>={
 a:{sponge:'#6b5a50',filling:'#d8cdb9',frosting:'#4a3e37',crack:'#cbbfaa'},
 b:{sponge:'#d9b8ad',filling:'#a97a76',frosting:'#b98a86',crack:'#6a4743'},
};
const LENGTH=4.8,DEPTH=.74,LEFT=-LENGTH/2,TRAY_TOP=.085,CAKE_H=.42;
const ROW:Record<BarId,number>={a:-.98,b:.3},TRAY=1.6,KNIFE_Z=-2.3;
const BARS:BarId[]=['a','b'];
const widthOf=(bar:BarId)=>LENGTH*AMOUNTS[bar].n/AMOUNTS[bar].d;
const hop=(t:number,offset=0)=>{const phase=((t+offset)%1.6)/1.6;return phase<.3?Math.sin(phase/.3*Math.PI)*.12:0;};
const pulse=(t:number)=>(Math.sin(t*3.2)+1)/2;
const pointer=(kind:string)=>()=>{document.body.style.cursor=kind;};

function FitCamera(){
 const {camera,size}=useThree();
 useLayoutEffect(()=>{
  const cam=camera as THREE.PerspectiveCamera,aspect=size.width/size.height;
  cam.position.set(1.2,5.6,7.6);cam.lookAt(0,0,-.3);
  // En pantallas angostas se abre el lente para que quepan los pasteles completos, sin acercar.
  const wide=THREE.MathUtils.radToDeg(2*Math.atan(3.3/(9.2*aspect))),tall=THREE.MathUtils.radToDeg(2*Math.atan(2.05/9.2));
  cam.fov=Math.max(32,wide,tall);cam.updateProjectionMatrix();
 },[camera,size]);
 return null;
}

function useMaterials<T extends Record<string,THREE.Material>>(make:()=>T,deps:unknown[]){
 // eslint-disable-next-line react-hooks/exhaustive-deps
 const materials=useMemo(make,deps);
 useEffect(()=>()=>Object.values(materials).forEach(m=>m.dispose()),[materials]);
 return materials;
}

// Marcas finas sobre la charola: muestran dónde caen los cortes de la unidad completa.
function Ticks({cut,z}:{cut:number;z:number}){
 return <>{Array.from({length:cut-1},(_,i)=><mesh key={`${cut}-${i}`} position={[LEFT+(i+1)*LENGTH/cut,TRAY_TOP+.004,z]} raycast={()=>null}>
  <boxGeometry args={[.018,.006,DEPTH+.04]}/><meshBasicMaterial color={THEME.tick} transparent opacity={.45}/>
 </mesh>)}</>;
}

// Charola de cerámica con borde de metal claro. La de servir es más clara y lleva asas.
function Tray({z,cut,serving=false,glow=0}:{z:number;cut:number|null;serving?:boolean;glow?:number}){
 const m=useMaterials(()=>({
  plate:new THREE.MeshStandardMaterial({color:serving?THEME.ceramicLight:THEME.ceramic,roughness:.38,metalness:.08,emissive:THEME.warm,emissiveIntensity:0}),
  rim:new THREE.MeshStandardMaterial({color:THEME.rim,roughness:.4,metalness:.35}),
  foot:new THREE.MeshStandardMaterial({color:THEME.metalDark,roughness:.35,metalness:.8}),
 }),[serving]);
 const glowRef=useRef(glow);glowRef.current=glow;
 useFrame((_,dt)=>{m.plate.emissiveIntensity=THREE.MathUtils.damp(m.plate.emissiveIntensity,glowRef.current,6,dt);});
 const w=LENGTH+.24,d=DEPTH+.24;
 return <group position={[0,0,z]}>
  <RoundedBox args={[w,.07,d]} radius={.03} smoothness={4} position={[0,.045,0]} material={m.plate} receiveShadow castShadow/>
  {[-1,1].map(s=><RoundedBox key={`l${s}`} args={[w+.05,.05,.05]} radius={.02} smoothness={4} position={[0,.095,s*(d/2)]} material={m.rim} castShadow/>)}
  {[-1,1].map(s=><RoundedBox key={`e${s}`} args={[.05,.05,d+.05]} radius={.02} smoothness={4} position={[s*(w/2),.095,0]} material={m.rim} castShadow/>)}
  {[-1,1].map(s=><mesh key={`f${s}`} position={[s*(w/2-.3),.008,0]} material={m.foot}><boxGeometry args={[.22,.016,d-.12]}/></mesh>)}
  {serving&&[-1,1].map(s=><mesh key={`h${s}`} position={[s*(w/2+.1),.1,0]} rotation={[Math.PI/2,0,s>0?0:Math.PI]} material={m.rim} castShadow>
   <torusGeometry args={[.16,.022,10,32,Math.PI]}/>
  </mesh>)}
  {cut&&<Ticks cut={cut} z={0}/>}
 </group>;
}

type CakeMaterials=Record<keyof Layers,THREE.MeshStandardMaterial>;

// Una rebanada: bizcocho, relleno, bizcocho y betún, con bordes suaves.
function Slice({from,width,m,crack}:{from:number;width:number;m:CakeMaterials;crack?:boolean}){
 const w=Math.max(.06,width-.035),r=Math.min(.035,w/4),d=DEPTH-.08;
 return <group position={[from+width/2,TRAY_TOP,0]}>
  <RoundedBox args={[w,.16,d]} radius={r} smoothness={4} position={[0,.08,0]} material={m.sponge} castShadow receiveShadow/>
  <mesh position={[0,.175,0]} material={m.filling}><boxGeometry args={[w-.012,.035,d-.012]}/></mesh>
  <RoundedBox args={[w,.13,d]} radius={r} smoothness={4} position={[0,.255,0]} material={m.sponge} castShadow/>
  <RoundedBox args={[w+.01,.08,d+.01]} radius={Math.min(.035,w/4)} smoothness={4} position={[0,.355,0]} material={m.frosting} castShadow/>
  {crack&&<group position={[0,CAKE_H-.02,0]}>
   {/* Grieta en zigzag sobre el betún y bajando por el frente: la rebanada quedó partida. */}
   {[-1,0,1].map(i=><mesh key={i} position={[i*.035,0,i*d/3.2]} rotation={[0,i===0?-.9:.9,0]} material={m.crack}><boxGeometry args={[.018,.012,d/2.6]}/></mesh>)}
   <mesh position={[.03,-.12,d/2+.008]} rotation={[0,0,.25]} material={m.crack}><boxGeometry args={[.016,.22,.01]}/></mesh>
  </group>}
 </group>;
}

function Cake({bar,state,onMove,onReturn,reduced,shine}:{bar:BarId;shine:number}&Omit<Props,'onUnavailable'|'onCut'>){
 const cut=state.cut[bar],amount=widthOf(bar),slot=LENGTH/cut,good=fits(bar,cut);
 const order=state.moved.indexOf(bar),inTray=order>=0;
 const offset=order===1?widthOf(state.moved[0]):0;
 const home=useMemo(()=>new THREE.Vector3(inTray?LEFT+offset:LEFT,0,inTray?TRAY:ROW[bar]),[inTray,offset,bar]);
 const group=useRef<THREE.Group>(null),shake=useRef(0),initial=useRef(home.clone());
 const drag=useRef<{dx:number;dz:number;x:number;z:number;moved:boolean;target:THREE.Vector3}|null>(null);
 const plane=useMemo(()=>new THREE.Plane(new THREE.Vector3(0,1,0),-.4),[]),hit=useMemo(()=>new THREE.Vector3(),[]);
 const m=useMaterials(()=>{
  const c=CAKE[bar],make=(color:string,roughness:number)=>new THREE.MeshStandardMaterial({color,roughness,metalness:0,emissive:THEME.warm,emissiveIntensity:0});
  return {sponge:make(c.sponge,.85),filling:make(c.filling,.6),frosting:make(c.frosting,.42),crack:new THREE.MeshStandardMaterial({color:c.crack,roughness:.9})};
 },[bar]);
 useEffect(()=>()=>{document.body.style.cursor='auto';},[]);
 const first=useRef(true);
 useEffect(()=>{if(first.current){first.current=false;return;}if(!good&&!reduced)shake.current=.45;},[cut,good,reduced]);
 const shineRef=useRef(shine);shineRef.current=shine;

 useFrame(({clock},dt)=>{
  const g=group.current;if(!g)return;
  const target=drag.current?.moved?drag.current.target:home;
  const speed=reduced?100:drag.current?24:10,far=Math.abs(target.z-g.position.z);
  g.position.x=THREE.MathUtils.damp(g.position.x,target.x,speed,dt);
  g.position.z=THREE.MathUtils.damp(g.position.z,target.z,speed,dt);
  g.position.y=THREE.MathUtils.damp(g.position.y,drag.current?.moved?.3:reduced?0:Math.min(.6,far*.8),speed+4,dt);
  const invite=shineRef.current>0&&!inTray&&!reduced&&!drag.current;
  if(invite)g.position.y+=hop(clock.elapsedTime,bar==='b'?.3:0);
  g.rotation.z=0;
  if(shake.current>0){shake.current=Math.max(0,shake.current-dt);const k=shake.current/.45;g.position.x+=Math.sin(shake.current*55)*.06*k;g.rotation.z=Math.sin(shake.current*40)*.015*k;}
  const glow=reduced?shineRef.current*.6:shineRef.current*(invite?.55+.45*pulse(clock.elapsedTime):1);
  m.sponge.emissiveIntensity=m.filling.emissiveIntensity=m.frosting.emissiveIntensity=glow;
 });

 const pointAt=(e:ThreeEvent<PointerEvent>)=>e.ray.intersectPlane(plane,hit);
 function down(e:ThreeEvent<PointerEvent>){
  e.stopPropagation();const p=pointAt(e),g=group.current;if(!p||!g)return;
  (e.target as Element).setPointerCapture(e.pointerId);
  drag.current={dx:g.position.x-p.x,dz:g.position.z-p.z,x:p.x,z:p.z,moved:false,target:g.position.clone()};
 }
 function move(e:ThreeEvent<PointerEvent>){
  const d=drag.current;if(!d)return;e.stopPropagation();const p=pointAt(e);if(!p)return;
  if(Math.hypot(p.x-d.x,p.z-d.z)>.2)d.moved=true;
  d.target.set(THREE.MathUtils.clamp(p.x+d.dx,LEFT-.4,LENGTH/2-.3),0,THREE.MathUtils.clamp(p.z+d.dz,ROW.a-.3,TRAY+.3));
 }
 function up(e:ThreeEvent<PointerEvent>){
  const d=drag.current;if(!d)return;e.stopPropagation();drag.current=null;
  (e.target as Element).releasePointerCapture(e.pointerId);
  const nearTray=d.target.z>(ROW.b+TRAY)/2;
  if(inTray){if(!d.moved||!nearTray)onReturn(bar);return;}
  if(d.moved&&!nearTray)return;
  if(canMove(state,bar))onMove(bar);else if(!reduced)shake.current=.45;
 }

 const whole=Math.floor(cut*AMOUNTS[bar].n/AMOUNTS[bar].d+1e-9),rest=amount-whole*slot,hitWidth=Math.max(amount,1.4);
 return <group ref={group} position={initial.current}>
  {Array.from({length:whole},(_,i)=><Slice key={`${cut}-${i}`} from={i*slot} width={slot} m={m}/>)}
  {!good&&<>
   {/* El corte no encaja: queda una rebanada partida, con grieta y una luz cálida tenue. */}
   <Slice from={whole*slot} width={rest} m={m} crack/>
   <pointLight position={[whole*slot+rest/2,.95,.25]} color={THEME.warmLight} intensity={1} distance={1.6} decay={2}/>
  </>}
  <mesh position={[hitWidth/2,.3,0]} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={()=>{drag.current=null;}}
   onPointerOver={pointer('grab')} onPointerOut={pointer('auto')}>
   <boxGeometry args={[hitWidth,.8,DEPTH+.4]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/>
  </mesh>
 </group>;
}

// Cuchillo de cocina acostado: hoja de metal, virola morada y mango de grafito con remaches.
function Knife({state,onCut,reduced}:Pick<Props,'state'|'onCut'|'reduced'>){
 const group=useRef<THREE.Group>(null),chop=useRef(0);
 const blade=useMemo(()=>{
  const s=new THREE.Shape();
  s.moveTo(0,0);s.lineTo(2.25,0);s.quadraticCurveTo(2.55,.02,2.75,.2);s.quadraticCurveTo(2.2,.36,1.2,.38);s.lineTo(0,.38);s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:.018,bevelEnabled:true,bevelSize:.008,bevelThickness:.006,bevelSegments:2,curveSegments:24});
  g.rotateX(-Math.PI/2);g.translate(0,0,.19);return g;
 },[]);
 useEffect(()=>()=>blade.dispose(),[blade]);
 const m=useMaterials(()=>({
  blade:new THREE.MeshStandardMaterial({color:THEME.blade,roughness:.25,metalness:.55}),
  handle:new THREE.MeshStandardMaterial({color:THEME.graphite,roughness:.45,metalness:.25,emissive:THEME.warm,emissiveIntensity:0}),
  bolster:new THREE.MeshStandardMaterial({color:THEME.accent,roughness:.38,metalness:.3}),
  rivet:new THREE.MeshStandardMaterial({color:THEME.metal,roughness:.3,metalness:.8}),
 }),[]);
 useEffect(()=>()=>{document.body.style.cursor='auto';},[]);
 const invite=!state.tool;
 useFrame(({clock},dt)=>{
  const g=group.current;if(!g)return;
  chop.current=Math.max(0,chop.current-dt*2.6);
  const k=Math.sin(Math.PI*chop.current);
  g.position.y=k*.4+(invite&&!reduced?hop(clock.elapsedTime):0);
  g.rotation.x=-k*.5;
  m.handle.emissiveIntensity=invite&&!reduced?.06+.22*pulse(clock.elapsedTime):0;
 });
 function tap(e:ThreeEvent<MouseEvent>){e.stopPropagation();if(!reduced)chop.current=1;onCut();}
 return <group position={[-.45,0,KNIFE_Z]} rotation={[0,.05,0]}>
  <group ref={group}>
   <mesh geometry={blade} position={[-.35,.035,0]} material={m.blade} castShadow receiveShadow/>
   <RoundedBox args={[.16,.15,.26]} radius={.04} smoothness={4} position={[-.42,.08,0]} material={m.bolster} castShadow/>
   <RoundedBox args={[1.15,.13,.24]} radius={.06} smoothness={5} position={[-1.08,.072,0]} material={m.handle} castShadow receiveShadow/>
   {[-1.4,-1.08,-.76].map(x=><mesh key={x} position={[x,.14,0]} material={m.rivet}><cylinderGeometry args={[.028,.028,.012,16]}/></mesh>)}
  </group>
  <mesh position={[.25,.25,0]} onClick={tap} onPointerOver={pointer('pointer')} onPointerOut={pointer('auto')}>
   <boxGeometry args={[4.1,.7,1]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/>
  </mesh>
 </group>;
}

function World(props:Omit<Props,'onUnavailable'>){
 const {state,reduced}=props,same=sameSize(state),joined=state.moved.length===2&&same;
 // Brillo cálido suave: invita a mover cuando encajan y se queda fijo cuando ya están juntos.
 const shine=joined?.035:same?.06:0;
 const trayGlow=joined?.08:same?.05:0;
 return <>
  <color attach="background" args={[THEME.background]}/><fog attach="fog" args={[THEME.background,10,24]}/>
  <FitCamera/>
  <ambientLight intensity={.9}/><hemisphereLight args={['#f4f2da','#b5cedb',1.6]}/>
  <directionalLight position={[-3,7,5]} intensity={2.4} color="#eee8d4" castShadow shadow-mapSize={[1024,1024]} shadow-normalBias={.03} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4}/>
  <directionalLight position={[4,2,-3]} intensity={1.8} color="#bbdce8"/>
  <group position={[0,0,-.35]}>
   <mesh position={[0,-.09,0]} receiveShadow><cylinderGeometry args={[3.7,3.7,.16,96]}/><meshStandardMaterial color={THEME.platform} roughness={.8}/></mesh>
   <mesh position={[0,-.19,0]}><cylinderGeometry args={[3.75,3.75,.08,96]}/><meshStandardMaterial color={THEME.platformEdge} roughness={.5} metalness={.4}/></mesh>
  </group>
  <Knife state={state} onCut={props.onCut} reduced={reduced}/>
  {BARS.map(bar=><Tray key={bar} z={ROW[bar]} cut={state.cut[bar]}/>)}
  {/* La charola de servir solo muestra marcas cuando las rebanadas de los dos son del mismo tamaño. */}
  <Tray z={TRAY} cut={joined?state.cut.a:null} serving glow={trayGlow}/>
  {joined&&<pointLight position={[0,1.4,TRAY+.3]} color={THEME.warmLight} intensity={1.1} distance={4} decay={2}/>}
  {BARS.map(bar=><Cake key={bar} bar={bar} state={state} onMove={props.onMove} onReturn={props.onReturn} reduced={reduced} shine={shine}/>)}
 </>;
}

export default function ChocolateScene({onUnavailable,...props}:Props){
 const cleanup=useRef<()=>void>(()=>{});
 useEffect(()=>()=>cleanup.current(),[]);
 const {tool,cut}=props.state;
 return <div className="choco-scene" role="img" aria-label={describe(props.state)}>
  <Canvas shadows dpr={[1,1.75]} camera={{position:[1.2,5.6,7.6],fov:34,near:.1,far:60}} gl={{antialias:true,alpha:false}} style={{touchAction:'none'}} resize={{debounce:{resize:120,scroll:0}}}
   aria-label="Mesa con un cuchillo, dos pasteles en sus charolas y una charola vacía. También puedes usar los botones de abajo."
   onCreated={({gl})=>{
    let timer=0;const canvas=gl.domElement;
    const lost=(e:Event)=>{e.preventDefault();timer=window.setTimeout(onUnavailable,2500);};
    const restored=()=>window.clearTimeout(timer);
    canvas.addEventListener('webglcontextlost',lost);canvas.addEventListener('webglcontextrestored',restored);
    cleanup.current=()=>{window.clearTimeout(timer);canvas.removeEventListener('webglcontextlost',lost);canvas.removeEventListener('webglcontextrestored',restored);};
   }}>
   <World {...props}/>
  </Canvas>
  {/* Tarjeta de esquina como la del foco: en cuántas partes corta el cuchillo. */}
  <div className="choco-readout bulb-readout" aria-hidden="true">
   <strong>{tool??`${cut.a} y ${cut.b}`}</strong>
   <span>{tool?'partes cada pastel':'partes, sin cuchillo'}</span>
  </div>
 </div>;
}
