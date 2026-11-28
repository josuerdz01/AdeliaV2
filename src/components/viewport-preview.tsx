import {useEffect,useRef,useState} from 'react';
import {Monitor,Smartphone} from 'lucide-react';
import {useLocation,useNavigate} from 'react-router-dom';
import {DemoControls} from './demo-controls';

// La app conserva el mismo documento al alternar: las respuestas y los laboratorios
// no se reinician y sus media queries reciben el ancho real del viewport simulado.
export function ViewportPreview(){
 const [mobile,setMobile]=useState(()=>{try{return sessionStorage.getItem('adelia.viewport')==='mobile';}catch{return false;}});
 const frame=useRef<HTMLIFrameElement>(null),source=useRef(location.pathname+location.search+location.hash);
 useEffect(()=>{
  function changed(event:MessageEvent){
   if(event.origin!==location.origin||event.source!==frame.current?.contentWindow||event.data?.type!=='adelia:location')return;
   const href=event.data.href;if(typeof href==='string'&&href.startsWith('/')&&!href.startsWith('//')&&href!==location.pathname+location.search+location.hash)history.replaceState(null,'',href);
  }
  const back=()=>frame.current?.contentWindow?.postMessage({type:'adelia:navigate',href:location.pathname+location.search+location.hash},location.origin);
  window.addEventListener('message',changed);window.addEventListener('popstate',back);
  return()=>{window.removeEventListener('message',changed);window.removeEventListener('popstate',back);};
 },[]);
 function toggle(){setMobile(value=>{const next=!value;try{sessionStorage.setItem('adelia.viewport',next?'mobile':'desktop');}catch{/* La vista sigue disponible si el navegador no permite guardar la preferencia. */}return next;});}
 return <div className={`viewport-preview ${mobile?'is-mobile':''}`}><button type="button" className="icon-button viewport-toggle" aria-label={mobile?'Volver a vista de escritorio':'Simular vista móvil'} title={mobile?'Vista de escritorio':'Vista móvil'} aria-pressed={mobile} onClick={toggle}>{mobile?<Monitor size={21}/>:<Smartphone size={21}/>}</button><DemoControls frame={frame} mobile={mobile}/><div className="viewport-device"><iframe ref={frame} src={source.current} title="ADELia" allow="microphone; autoplay; fullscreen" allowFullScreen/></div></div>;
}

export function ViewportRouteSync(){
 const {pathname,search,hash}=useLocation();const navigate=useNavigate();
 useEffect(()=>{if(window.parent!==window)window.parent.postMessage({type:'adelia:location',href:pathname+search+hash},location.origin);},[pathname,search,hash]);
 useEffect(()=>{
  function requested(event:MessageEvent){if(event.origin!==location.origin||event.source!==window.parent||event.data?.type!=='adelia:navigate')return;const href=event.data.href;if(typeof href==='string'&&href.startsWith('/')&&!href.startsWith('//'))void navigate(href,{replace:true});}
  window.addEventListener('message',requested);return()=>window.removeEventListener('message',requested);
 },[navigate]);
 return null;
}
