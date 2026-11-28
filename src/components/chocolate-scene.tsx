// Escena de barras de chocolate. Solo dibuja y emite gestos: el estado vive en FractionsLab.
import {useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {Canvas,useFrame,useThree,type ThreeEvent} from '@react-three/fiber';
import {Html,RoundedBox} from '@react-three/drei';
import * as THREE from 'three';
import {AMOUNTS,canMove,fits,sameSize,type BarId,type ChocoState} from '../../shared/chocolate';

type Props={state:ChocoState;onMove:(bar:BarId)=>void;onReturn:(bar:BarId)=>void;onUnavailable:()=>void;reduced:boolean};

// Colores tomados de src/tokens.css; el chocolate es lo único propio de esta escena.
const THEME={
 platform:['#F4EFFF','#E3D9FB','#C9B8F2'],mold:'#FFFFFF',moldEdge:'#A68AF0',groove:'#6034BC',cut:'#222039',warn:'#FFB020',
 choco:{a:{body:'#7A4A2E',top:'#93603F'},b:{body:'#DB6F8C',top:'#EE91A9'}} as Record<BarId,{body:string;top:string}>,
};
const LENGTH=6,DEPTH=.92,LEFT=-LENGTH/2;
const ROW:Record<BarId,number>={a:-1.55,b:0},TRAY=1.55;
const BARS:BarId[]=['a','b'];
const widthOf=(bar:BarId)=>LENGTH*AMOUNTS[bar].n/AMOUNTS[bar].d;

function FitCamera(){
 const {camera,size}=useThree();
 useLayoutEffect(()=>{const cam=camera as THREE.OrthographicCamera;cam.zoom=Math.min(size.width/6.75,size.height/4.35);cam.lookAt(0,0,.12);cam.updateProjectionMatrix();},[camera,size]);
 return null;
}

function Line({x,z,y,width=.035,depth=DEPTH,color}:{x:number;z:number;y:number;width?:number;depth?:number;color:string}){
 return <mesh position={[x,y,z]} raycast={()=>null}><boxGeometry args={[width,.02,depth]}/><meshBasicMaterial color={color}/></mesh>;
}

// Molde: una unidad completa. Las divisiones muestran el corte elegido.
function Mold({z,cut,dashed}:{z:number;cut:number|null;dashed?:boolean}){
 return <group position={[0,0,z]}>
  <RoundedBox args={[LENGTH+.2,.14,DEPTH+.2]} radius={.06} smoothness={3} position={[0,.07,0]} receiveShadow><meshStandardMaterial color={THEME.moldEdge} roughness={.8}/></RoundedBox>
  <mesh position={[0,.145,0]} receiveShadow><boxGeometry args={[LENGTH,.02,DEPTH]}/><meshStandardMaterial color={THEME.mold} roughness={.85}/></mesh>
  {cut&&Array.from({length:cut-1},(_,i)=><Line key={`${cut}-${i}`} x={LEFT+(i+1)*LENGTH/cut} z={0} y={.162} color={THEME.groove}/>)}
  {dashed&&Array.from({length:12},(_,i)=><group key={i}><Line x={LEFT+.25+i*.5} z={-DEPTH/2+.05} y={.165} width={.28} depth={.045} color={THEME.groove}/><Line x={LEFT+.25+i*.5} z={DEPTH/2-.05} y={.165} width={.28} depth={.045} color={THEME.groove}/></group>)}
 </group>;
}

function Block({from,width,body,top}:{from:number;width:number;body:THREE.Material;top:THREE.Material}){
 const gap=.055,w=Math.max(.08,width-gap),radius=Math.min(.07,w/5);
 return <group position={[from+width/2,0,0]}>
  <RoundedBox args={[w,.3,DEPTH-.08]} radius={radius} smoothness={3} position={[0,.31,0]} material={body} castShadow receiveShadow/>
  <RoundedBox args={[Math.max(.06,w-.14),.08,DEPTH-.26]} radius={Math.min(.035,w/8)} smoothness={3} position={[0,.48,0]} material={top} castShadow/>
 </group>;
}

function Chocolate({bar,state,onMove,onReturn,reduced}:{bar:BarId}&Omit<Props,'onUnavailable'>){
 const cut=state.cut[bar],amount=widthOf(bar),slot=LENGTH/cut,good=fits(bar,cut);
 const order=state.moved.indexOf(bar),inTray=order>=0;
 const offset=order===1?widthOf(state.moved[0]):0;
 const home=useMemo(()=>new THREE.Vector3(inTray?LEFT+offset:LEFT,0,inTray?TRAY:ROW[bar]),[inTray,offset,bar]);
 const group=useRef<THREE.Group>(null),shake=useRef(0);
 const initial=useRef(home.clone());
 const drag=useRef<{dx:number;dz:number;x:number;z:number;moved:boolean;target:THREE.Vector3}|null>(null);
 const plane=useMemo(()=>new THREE.Plane(new THREE.Vector3(0,1,0),-.5),[]);
 const hit=useMemo(()=>new THREE.Vector3(),[]);
 const materials=useMemo(()=>{const make=(color:string)=>new THREE.MeshStandardMaterial({color,roughness:.5,metalness:0,emissive:'#FFB347',emissiveIntensity:0});return {body:make(THEME.choco[bar].body),top:make(THEME.choco[bar].top)};},[bar]);
 useEffect(()=>()=>{materials.body.dispose();materials.top.dispose();},[materials]);
 useEffect(()=>{if(!good&&!reduced)shake.current=.45;},[cut,good,reduced]);
 useEffect(()=>()=>{document.body.style.cursor='auto';},[]);
 const invite=sameSize(state)&&!inTray;

 useFrame(({clock},dt)=>{
  const g=group.current;if(!g)return;
  const target=drag.current?.moved?drag.current.target:home;
  const speed=reduced?100:drag.current?24:10;
  const far=Math.abs(target.z-g.position.z);
  g.position.x=THREE.MathUtils.damp(g.position.x,target.x,speed,dt);
  g.position.z=THREE.MathUtils.damp(g.position.z,target.z,speed,dt);
  g.position.y=THREE.MathUtils.damp(g.position.y,drag.current?.moved?.35:reduced?0:Math.min(.7,far),speed+4,dt);
  if(shake.current>0){shake.current=Math.max(0,shake.current-dt);g.position.x+=Math.sin(shake.current*55)*.09*(shake.current/.45);}
  const glow=invite&&!reduced?.1+.14*(Math.sin(clock.elapsedTime*3.2)+1)/2:0;
  materials.body.emissiveIntensity=glow;materials.top.emissiveIntensity=glow;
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
  const nearTray=d.target.z>TRAY/2;
  if(inTray){if(!d.moved||!nearTray)onReturn(bar);return;}
  if(d.moved&&!nearTray)return;
  if(canMove(state,bar))onMove(bar);else shake.current=.45;
 }

 const whole=Math.floor(cut*AMOUNTS[bar].n/AMOUNTS[bar].d);
 const hitWidth=Math.max(amount,1.4);
 return <group ref={group} position={initial.current}>
  {good?Array.from({length:whole},(_,i)=><Block key={`${cut}-${i}`} from={i*slot} width={slot} body={materials.body} top={materials.top}/>)
   :<>
    {/* El corte no coincide: la línea atraviesa el chocolate y el marco ámbar muestra el pedazo a medias. */}
    <Block from={0} width={amount} body={materials.body} top={materials.top}/>
    {Array.from({length:cut-1},(_,i)=>(i+1)*slot).filter(x=>x<amount-.01).map(x=><Line key={x} x={x} z={0} y={.535} width={.07} color={THEME.mold}/>)}
    <group position={[(whole+.5)*slot,.56,0]}>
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

function Label({position,children}:{position:[number,number,number];children:string}){
 // Html de drei pierde su contenido si se monta en el mismo commit que el doble efecto de StrictMode:
 // montarlo un tick después evita que la primera etiqueta quede vacía.
 const [ready,setReady]=useState(false);
 useEffect(()=>{setReady(true);},[]);
 if(!ready)return null;
 return <Html position={position} center zIndexRange={[5,0]} style={{pointerEvents:'none'}}><span className="choco-label" aria-hidden="true">{children}</span></Html>;
}

function World(props:Omit<Props,'onUnavailable'>){
 const {state}=props;const joined=state.moved.length===2&&sameSize(state);
 return <>
  <FitCamera/>
  <ambientLight intensity={.85} color="#F6F2FF"/><hemisphereLight args={['#FFFFFF','#B9A3EE',.75]}/>
  <directionalLight castShadow position={[3,8,4]} intensity={1.5} shadow-mapSize={[1024,1024]} shadow-normalBias={.03} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5}/>
  <group scale={[1,1,.7]}>
   <mesh position={[0,-.38,0]}><cylinderGeometry args={[4.45,4.55,.34,64]}/><meshStandardMaterial color={THEME.platform[2]} roughness={.8}/></mesh>
   <mesh position={[0,-.15,0]} receiveShadow><cylinderGeometry args={[4.4,4.45,.14,64]}/><meshStandardMaterial color={THEME.platform[1]} roughness={.8}/></mesh>
   <mesh position={[0,-.06,0]} receiveShadow><cylinderGeometry args={[4.18,4.18,.06,64]}/><meshStandardMaterial color={THEME.platform[0]} roughness={.85}/></mesh>
  </group>
  {BARS.map(bar=><Mold key={bar} z={ROW[bar]} cut={state.cut[bar]}/>)}
  {/* La barra de abajo solo muestra divisiones cuando los pedazos son del mismo tamaño. */}
  <Mold z={TRAY} cut={joined?state.cut.a:null} dashed={!state.moved.length}/>
  {BARS.map(bar=><Chocolate key={bar} bar={bar} {...props}/>)}
  {state.moved.length>0&&<>
   <Line x={LEFT+widthOf('a')} z={TRAY} y={.6} width={.06} depth={DEPTH+.3} color={THEME.cut}/>
   <Label position={[LEFT+widthOf('a'),.6,TRAY-.78]}>marca de 3/4</Label>
  </>}
  <Label position={[-.4,.3,ROW.a-.85]}>Leche · 3/4</Label>
  <Label position={[LENGTH/2-.62,.3,ROW.b-.78]}>Fresa · 1/6</Label>
  {!state.moved.length&&<Label position={[0,.2,TRAY]}>Júntalos aquí</Label>}
 </>;
}

export default function ChocolateScene({onUnavailable,...props}:Props){
 const cleanup=useRef<()=>void>(()=>{});
 useEffect(()=>()=>cleanup.current(),[]);
 return <div className="choco-scene">
  <Canvas orthographic shadows dpr={[1,1.75]} camera={{position:[0,8,6.2],near:.1,far:60,zoom:50}} gl={{antialias:true,alpha:true}} style={{touchAction:'none'}} resize={{debounce:{resize:120,scroll:0}}}
   aria-label="Mesa con dos barras de chocolate y una barra vacía para juntarlas. También puedes usar los botones de abajo."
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
