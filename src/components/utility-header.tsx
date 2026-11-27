import {useEffect,useRef,useState} from 'react';
import {useLocation,useNavigate} from 'react-router-dom';
import {Bell,CheckCheck,ChevronRight,X} from 'lucide-react';
import {HeaderSpeaker} from './header-speaker';
import {useApp} from '../lib/app-context';
import {api} from '../lib/api';
import type {AppNotification} from '../../shared/types';
export function UtilityHeader(){
 const {data,loading}=useApp(),{pathname}=useLocation(),navigate=useNavigate();const [items,setItems]=useState<AppNotification[]>([]),[open,setOpen]=useState(false),[error,setError]=useState('');const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(!data)return;const controller=new AbortController();void api<{notifications:AppNotification[]}>('/notifications',{signal:controller.signal}).then(r=>{setItems(r.notifications);setError('');}).catch(e=>{if(!controller.signal.aborted)setError((e as Error).message);});return()=>controller.abort();},[pathname,data?.profile.id,data?.progress.attempts.length,data?.classCode]);
 useEffect(()=>setOpen(false),[pathname]);
 useEffect(()=>{if(!open)return;const close=(e:MouseEvent)=>{if(root.current&&!root.current.contains(e.target as Node))setOpen(false);};const key=(e:KeyboardEvent)=>{if(e.key==='Escape')setOpen(false);};document.addEventListener('mousedown',close);document.addEventListener('keydown',key);return()=>{document.removeEventListener('mousedown',close);document.removeEventListener('keydown',key);};},[open]);
 async function read(id?:string){try{await api('/notifications/read',{method:'PATCH',body:JSON.stringify({id})});setItems(old=>old.map(item=>!id||id===item.id?{...item,read:true}:item));}catch(e){setError((e as Error).message);}}
 if(loading||pathname.startsWith('/proyeccion/'))return null;
 const unread=items.filter(i=>!i.read).length;
 return <div className="utility-header" ref={root}><HeaderSpeaker/><button type="button" className="icon-button notification-toggle" aria-label={`Notificaciones${unread?`, ${unread} sin leer`:''}`} aria-expanded={open} aria-controls="notification-panel" onClick={()=>setOpen(!open)}><Bell size={19}/>{unread>0&&<span>{unread>9?'9+':unread}</span>}</button>{open&&<section id="notification-panel" className="notification-panel" aria-label="Tus notificaciones"><header><div><span className="eyebrow">Al día con tu aventura</span><h2>Notificaciones</h2></div><button className="icon-button" aria-label="Cerrar notificaciones" onClick={()=>setOpen(false)}><X size={18}/></button></header>{items.length>0&&<button className="quiet-button mark-notifications" onClick={()=>void read()}><CheckCheck size={16}/>Marcar todas como leídas</button>}<div className="notification-list">{items.length?items.map(item=><button className={item.read?'':'unread'} key={item.id} onClick={()=>{void read(item.id);setOpen(false);navigate(item.href);}}><span className="notification-dot"/><span><strong>{item.title}</strong><span>{item.body}</span><small>{new Date(item.createdAt).toLocaleDateString('es-MX',{day:'numeric',month:'short',timeZone:'America/Mexico_City'})}</small></span><ChevronRight size={16}/></button>):<p>Estás al día. Aquí encontrarás novedades de tu aprendizaje.</p>}</div>{error&&<p className="inline-error" role="alert">{error}</p>}</section>}</div>;
}
