import {useEffect,useState} from 'react';
import {useLocation,useNavigate} from 'react-router-dom';
import {Bell,CheckCheck,ChevronRight} from 'lucide-react';
import {HeaderSpeaker} from './header-speaker';
import {Modal} from './modal';
import {useApp} from '../lib/app-context';
import {api} from '../lib/api';
import type {AppNotification} from '../../shared/types';
export function UtilityHeader(){
 const {data,loading}=useApp(),{pathname}=useLocation(),navigate=useNavigate();const [items,setItems]=useState<AppNotification[]>([]),[open,setOpen]=useState(false),[error,setError]=useState('');
 useEffect(()=>{if(!data)return;const controller=new AbortController();void api<{notifications:AppNotification[]}>('/notifications',{signal:controller.signal}).then(r=>{setItems(r.notifications);setError('');}).catch(e=>{if(!controller.signal.aborted)setError((e as Error).message);});return()=>controller.abort();},[pathname,data?.profile.id,data?.progress.attempts.length,data?.classCode]);
 useEffect(()=>setOpen(false),[pathname]);
 async function read(id?:string){try{await api('/notifications/read',{method:'PATCH',body:JSON.stringify({id})});setItems(old=>old.map(item=>!id||id===item.id?{...item,read:true}:item));}catch(e){setError((e as Error).message);}}
 if(loading||pathname.startsWith('/proyeccion/'))return null;
 const unread=items.filter(i=>!i.read).length;
 return <div className="utility-header"><HeaderSpeaker/><button type="button" className="icon-button notification-toggle" aria-label={`Notificaciones${unread?`, ${unread} sin leer`:''}`} aria-haspopup="dialog" aria-expanded={open} onClick={()=>setOpen(true)}><Bell size={20}/>{unread>0&&<span>{unread>9?'9+':unread}</span>}</button>{open&&<Modal title="Notificaciones" variant="sheet" onClose={()=>setOpen(false)} footer={items.length>0&&<button className="button button-ghost" disabled={!unread} onClick={()=>void read()}><CheckCheck size={18}/>Marcar todas como leídas</button>}><p className="notification-intro">Pequeños recordatorios para seguir descubriendo.</p><div className="notification-list">{items.length?items.map(item=><button className={item.read?'':'unread'} key={item.id} onClick={()=>{void read(item.id);setOpen(false);navigate(item.href);}}><span className="notification-dot"/><span><strong>{item.title}</strong><span>{item.body}</span><small>{new Date(item.createdAt).toLocaleDateString('es-MX',{day:'numeric',month:'short',timeZone:'America/Mexico_City'})}</small></span><ChevronRight size={16}/></button>):<p>Estás al día. Aquí encontrarás novedades de tu aprendizaje.</p>}</div>{error&&<p className="inline-error" role="alert">{error}</p>}</Modal>}</div>;
}
