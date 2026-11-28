// Escena de dos pasteles largos y un cuchillo que corta los dos. Solo dibuja y emite gestos:
// el estado vive en FractionsLab.
import {useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import {Canvas,useFrame,useThree,type ThreeEvent} from '@react-three/fiber';
import {RoundedBox} from '@react-three/drei';
import * as THREE from 'three';
import {AMOUNTS,canMove,fits,sameSize,type BarId,type ChocoState} from '../../shared/chocolate';

type Props={state:ChocoState;onCut:()=>void;onMove:(bar:BarId)=>void;onReturn:(bar:BarId)=>void;onUnavailable:()=>void;reduced:boolean};

const THEME={
 platform:['#F4EFFF','#E3D9FB','#C9B8F2'],tray:'#FFFFFF',trayEdge:'#A68AF0',groove:'#6034BC',mark:'#222039',warn:'#FFB020',
 cake:{a:{body:'#6B3E26',top:'#8B5A3C',cream:'#F6E7D8'},b:{body:'#E88FA6',top:'#F6C1CF',cream:'#FFFFFF'}} as Record<BarId,{body:string;top:string;cream:string}>,
 blade:'#C9CED6',handle:'#7950D6',token:'#FFFFFF',ink:'#222039',glow:'#FFB347',
};
const LENGTH=6,DEPTH=.92,LEFT=-LENGTH/2;
const ROW:Record<BarId,number>={a:-1.45,b:-.15},TRAY=1.35,KNIFE_Z=-2.55;
const BARS:BarId[]=['a','b'];
const widthOf=(bar:BarId)=>LENGTH*AMOUNTS[bar].n/AMOUNTS[bar].d;
const hop=(t:number,offset=0)=>{const phase=((t+offset)%1.6)/1.6;return phase<.3?Math.sin(phase/.3*Math.PI)*.14:0;};

function FitCamera(){
 const {camera,size}=useThree();
 useLayoutEffect(()=>{const cam=camera as THREE.OrthographicCamera;cam.zoom=Math.min(size.width/6.9,size.height/4.9);cam.lookAt(0,0,-.35);cam.updateProjectionMatrix();},[camera,size]);
 return null;
}

function useNumber(text:string){
 const texture=useMemo(()=>{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const ctx=canvas.getContext('2d')!;
  ctx.fillStyle=THEME.ink;ctx.font='700 78px Fredoka, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,64,70);
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;return map;
 },[text]);
 useEffect(()=>()=>texture.dispose(),[texture]);
 return texture;
}

function Line({x,z,y,width=.035,depth=DEPTH,color}:{x:number;z:number;y:number;width?:number;depth?:number;color:string}){
 return <mesh position={[x,y,z]} raycast={()=>null}><boxGeometry args={[width,.02,depth]}/><meshBasicMaterial color={color}/></mesh>;
}

// Bandeja: una unidad completa. Las ranuras muestran el corte actual.
function Tray({z,cut,glow}:{z:number;cut:number|null;glow?:boolean}){
 const edge=useMemo(()=>new THREE.MeshStandardMaterial({color:THEME.trayEdge,roughness:.8,emissive:THEME.glow,emissiveIntensity:0}),[]);
 useEffect(()=>()=>edge.dispose(),[edge]);
 useFrame(({clock})=>{edge.emissiveIntensity=glow?.15+.35*(Math.sin(clock.elapsedTime*3.2)+1)/2:0;});
 return <group position={[0,0,z]}>
  <RoundedBox args={[LENGTH+.2,.14,DEPTH+.2]} radius={.06} smoothness={3} position={[0,.07,0]} material={edge} receiveShadow/>
  <mesh position={[0,.145,0]} receiveShadow><boxGeometry args={[LENGTH,.02,DEPTH]}/><meshStandardMaterial color={THEME.tray} roughness={.85}/></mesh>
  {cut&&Array.from({length:cut-1},(_,i)=><Line key={`${cut}-${i}`} x={LEFT+(i+1)*LENGTH/cut} z={0} y={.162} color={THEME.groove}/>)}
 </group>;
}

function Slice({from,width,materials,cream=true}:{from:number;width:number;materials:Record<'body'|'top'|'cream',THREE.Material>;cream?:boolean}){
 const gap=.055,w=Math.max(.08,width-gap),r=Math.min(.06,w/5);
 return <group position={[from+width/2,0,0]}>
  <RoundedBox args={[w,.26,DEPTH-.08]} radius={r} smoothness={3} position={[0,.29,0]} material={materials.body} castShadow receiveShadow/>
  <RoundedBox args={[w,.1,DEPTH-.06]} radius={Math.min(.05,w/5)} smoothness={3} position={[0,.46,0]} material={materials.top} castShadow/>
  {cream&&w>.3&&<mesh position={[0,.55,0]} material={materials.cream} castShadow><sphereGeometry args={[Math.min(.11,w/5),16,12]}/></mesh>}
 </group>;
}

function Cake({bar,state,onMove,onReturn,reduced}:{bar:BarId}&Omit<Props,'onUnavailable'|'onCut'>){
 const cut=state.cut[bar],amount=widthOf(bar),slot=LENGTH/cut,good=fits(bar,cut);
 const order=state.moved.indexOf(bar),inTray=order>=0;
 const offset=order===1?widthOf(state.moved[0]):0;
 const home=useMemo(()=>new THREE.Vector3(inTray?LEFT+offset:LEFT,0,inTray?TRAY:ROW[bar]),[inTray,offset,bar]);
 const group=useRef<THREE.Group>(null),shake=useRef(0),initial=useRef(home.clone());
 const drag=useRef<{dx:number;dz:number;x:number;z:number;moved:boolean;target:THREE.Vector3}|null>(null);
 const plane=useMemo(()=>new THREE.Plane(new THREE.Vector3(0,1,0),-.5),[]),hit=useMemo(()=>new THREE.Vector3(),[]);
 const materials=useMemo(()=>{const c=THEME.cake[bar],make=(color:string)=>new THREE.MeshStandardMaterial({color,roughness:.6,metalness:0,emissive:THEME.glow,emissiveIntensity:0});return {body:make(c.body),top:make(c.top),cream:make(c.cream)};},[bar]);
 useEffect(()=>()=>{Object.values(materials).forEach(m=>m.dispose());document.body.style.cursor='auto';},[materials]);
 useEffect(()=>{if(!good&&!reduced)shake.current=.45;},[cut,good,reduced]);
 const invite=sameSize(state)&&!inTray;

 useFrame(({clock},dt)=>{
  const g=group.current;if(!g)return;
  const target=drag.current?.moved?drag.current.target:home;
  const speed=reduced?100:drag.current?24:10,far=Math.abs(target.z-g.position.z);
  g.position.x=THREE.MathUtils.damp(g.position.x,target.x,speed,dt);
  g.position.z=THREE.MathUtils.damp(g.position.z,target.z,speed,dt);
  g.position.y=THREE.MathUtils.damp(g.position.y,drag.current?.moved?.35:reduced?0:Math.min(.7,far),speed+4,dt);
  if(invite&&!reduced&&!drag.current)g.position.y+=hop(clock.elapsedTime,bar==='b'?.3:0);
  if(shake.current>0){shake.current=Math.max(0,shake.current-dt);g.position.x+=Math.sin(shake.current*55)*.09*(shake.current/.45);}
  const glow=invite&&!reduced?.1+.18*(Math.sin(clock.elapsedTime*3.2)+1)/2:0;
  for(const m of Object.values(materials))m.emissiveIntensity=glow;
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
  d.target.set(THREE.MathUtils.clamp(p.x+d.dx,LEFT-.4,LENGTH/2),0,THREE.MathUtils.clamp(p.z+d.dz,ROW.a-.3,TRAY+.3));
 }
 function up(e:ThreeEvent<PointerEvent>){
  const d=drag.current;if(!d)return;e.stopPropagation();drag.current=null;
  (e.target as Element).releasePointerCapture(e.pointerId);
  const nearTray=d.target.z>(ROW.b+TRAY)/2;
  if(inTray){if(!d.moved||!nearTray)onReturn(bar);return;}
  if(d.moved&&!nearTray)return;
  if(canMove(state,bar))onMove(bar);else if(!reduced)shake.current=.45;
 }

 const whole=Math.floor(cut*AMOUNTS[bar].n/AMOUNTS[bar].d),hitWidth=Math.max(amount,1.4);
 return <group ref={group} position={initial.current}>
  {good?Array.from({length:whole},(_,i)=><Slice key={`${cut}-${i}`} from={i*slot} width={slot} materials={materials}/>)
   :<>
    {/* El corte no coincide: la línea atraviesa el pastel y el marco ámbar muestra la rebanada a medias. */}
    <Slice from={0} width={amount} materials={materials} cream={false}/>
    {Array.from({length:cut-1},(_,i)=>(i+1)*slot).filter(x=>x<amount-.01).map(x=><Line key={x} x={x} z={0} y={.52} width={.07} color={THEME.tray}/>)}
    <group position={[(whole+.5)*slot,.6,0]}>
     {[-1,1].map(s=><Line key={`h${s}`} x={0} z={s*DEPTH/2} y={0} width={slot} depth={.09} color={THEME.warn}/>)}
     {[-1,1].map(s=><Line key={`v${s}`} x={s*slot/2} z={0} y={0} width={.09} depth={DEPTH+.09} color={THEME.warn}/>)}
    </group>
   </>}
  <mesh position={[hitWidth/2,.35,0]} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={()=>{drag.current=null;}}
   onPointerOver={()=>{document.body.style.cursor='grab';}} onPointerOut={()=>{document.body.style.cursor='auto';}}>
   <boxGeometry args={[hitWidth,.6,DEPTH+.3]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/>
  </mesh>
 </group>;
}

// Cuchillo: cada toque cambia el corte de los dos pasteles. La ficha muestra en cuántas partes corta.
function Knife({state,onCut,reduced}:Pick<Props,'state'|'onCut'|'reduced'>){
 const group=useRef<THREE.Group>(null),chop=useRef(0);
 const number=useNumber(state.tool?String(state.tool):'?');
 const handle=useMemo(()=>new THREE.MeshStandardMaterial({color:THEME.handle,roughness:.45,emissive:THEME.glow,emissiveIntensity:0}),[]);
 useEffect(()=>()=>{handle.dispose();document.body.style.cursor='auto';},[handle]);
 const invite=!state.tool;
 useFrame(({clock},dt)=>{
  const g=group.current;if(!g)return;
  chop.current=Math.max(0,chop.current-dt*3);
  const k=Math.sin(Math.PI*chop.current);
  g.position.y=k*.45+(invite&&!reduced?hop(clock.elapsedTime):0);
  g.rotation.z=k*.35;
  handle.emissiveIntensity=invite&&!reduced?.12+.4*(Math.sin(clock.elapsedTime*3.2)+1)/2:0;
 });
 function tap(e:ThreeEvent<MouseEvent>){e.stopPropagation();if(!reduced)chop.current=1;onCut();}
 return <group position={[-.6,0,KNIFE_Z]}>
  <group ref={group}>
   <RoundedBox args={[2.3,.06,.36]} radius={.025} smoothness={3} position={[.55,.14,0]} castShadow><meshStandardMaterial color={THEME.blade} roughness={.25} metalness={.6}/></RoundedBox>
   <RoundedBox args={[1.05,.2,.26]} radius={.08} smoothness={4} position={[-1.12,.18,0]} material={handle} castShadow/>
   {[-1.4,-.85].map(x=><mesh key={x} position={[x,.285,0]}><cylinderGeometry args={[.035,.035,.02,12]}/><meshStandardMaterial color={THEME.blade} metalness={.6} roughness={.3}/></mesh>)}
  </group>
  <group position={[2.35,0,0]}>
   <mesh position={[0,.1,0]} castShadow><cylinderGeometry args={[.32,.34,.16,40]}/><meshStandardMaterial color={THEME.token} roughness={.6}/></mesh>
   <mesh position={[0,.185,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[.5,.5]}/><meshBasicMaterial map={number} transparent toneMapped={false}/></mesh>
  </group>
  <mesh position={[.4,.25,0]} onClick={tap} onPointerOver={()=>{document.body.style.cursor='pointer';}} onPointerOut={()=>{document.body.style.cursor='auto';}}>
   <boxGeometry args={[4.4,.6,.75]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/>
  </mesh>
 </group>;
}

function World(props:Omit<Props,'onUnavailable'>){
 const {state}=props,same=sameSize(state),joined=state.moved.length===2&&same;
 return <>
  <FitCamera/>
  <ambientLight intensity={.85} color="#F6F2FF"/><hemisphereLight args={['#FFFFFF','#B9A3EE',.75]}/>
  <directionalLight castShadow position={[3,8,4]} intensity={1.5} shadow-mapSize={[1024,1024]} shadow-normalBias={.03} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5}/>
  <group scale={[1,1,.78]} position={[0,0,-.4]}>
   <mesh position={[0,-.38,0]}><cylinderGeometry args={[4.45,4.55,.34,64]}/><meshStandardMaterial color={THEME.platform[2]} roughness={.8}/></mesh>
   <mesh position={[0,-.15,0]} receiveShadow><cylinderGeometry args={[4.4,4.45,.14,64]}/><meshStandardMaterial color={THEME.platform[1]} roughness={.8}/></mesh>
   <mesh position={[0,-.06,0]} receiveShadow><cylinderGeometry args={[4.18,4.18,.06,64]}/><meshStandardMaterial color={THEME.platform[0]} roughness={.85}/></mesh>
  </group>
  <Knife state={state} onCut={props.onCut} reduced={props.reduced}/>
  {BARS.map(bar=><Tray key={bar} z={ROW[bar]} cut={state.cut[bar]}/>)}
  {/* La charola solo muestra ranuras cuando las rebanadas son del mismo tamaño. */}
  <Tray z={TRAY} cut={joined?state.cut.a:null} glow={same&&state.moved.length<2&&!props.reduced}/>
  {BARS.map(bar=><Cake key={bar} bar={bar} state={state} onMove={props.onMove} onReturn={props.onReturn} reduced={props.reduced}/>)}
  {state.moved.length>0&&<Line x={LEFT+widthOf('a')} z={TRAY} y={.62} width={.06} depth={DEPTH+.3} color={THEME.mark}/>}
 </>;
}

export default function ChocolateScene({onUnavailable,...props}:Props){
 const cleanup=useRef<()=>void>(()=>{});
 useEffect(()=>()=>cleanup.current(),[]);
 return <div className="choco-scene">
  <Canvas orthographic shadows dpr={[1,1.75]} camera={{position:[0,8,6.2],near:.1,far:60,zoom:50}} gl={{antialias:true,alpha:true}} style={{touchAction:'none'}} resize={{debounce:{resize:120,scroll:0}}}
   aria-label="Mesa con un cuchillo, dos pasteles y una charola vacía. También puedes usar los botones de abajo."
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
