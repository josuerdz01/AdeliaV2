import {createContext,useCallback,useContext,useEffect,useMemo,useRef,useState} from 'react';
import type {ReactNode} from 'react';
import type {AppNotification} from '../../shared/types';
import {useApp} from './app-context';
import {api} from './api';

type NotificationsState={items:AppNotification[];error:string;refresh:()=>Promise<void>;read:(id?:string)=>Promise<void>};
const Context=createContext<NotificationsState|null>(null);

// El estado pertenece a la sesión, no al encabezado que cambia entre pantallas.
// Un cambio de cuenta oculta los datos anteriores y cancela su petición.
export function NotificationsProvider({children}:{children:ReactNode}){
 const {data}=useApp(),userId=data?.profile.id??'';
 const [result,setResult]=useState<{owner:string;items:AppNotification[];error:string}>({owner:'',items:[],error:''});
 const request=useRef<AbortController|null>(null);
 const refresh=useCallback(async()=>{
  if(!userId)return;
  request.current?.abort();const controller=new AbortController();request.current=controller;
  try{
   const {notifications}=await api<{notifications:AppNotification[]}>('/notifications',{signal:controller.signal});
   if(!controller.signal.aborted)setResult({owner:userId,items:notifications,error:''});
  }catch(e){if(!controller.signal.aborted)setResult(old=>({owner:userId,items:old.owner===userId?old.items:[],error:(e as Error).message}));}
 },[userId]);
 useEffect(()=>{void refresh();return()=>request.current?.abort();},[refresh,data?.progress.attempts.length,data?.classCode,data?.profile.assessment,data?.profile.email]);
 const read=useCallback(async(id?:string)=>{
  // Un GET iniciado al abrir la ventana no debe restaurar avisos recién leídos.
  request.current?.abort();
  try{
   await api('/notifications/read',{method:'PATCH',body:JSON.stringify({id})});
   setResult(old=>old.owner===userId?{...old,error:'',items:old.items.map(item=>!id||id===item.id?{...item,read:true}:item)}:old);
  }catch(e){setResult(old=>old.owner===userId?{...old,error:(e as Error).message}:old);}
 },[userId]);
 const value=useMemo(()=>({items:result.owner===userId?result.items:[],error:result.owner===userId?result.error:'',refresh,read}),[result,userId,refresh,read]);
 return <Context value={value}>{children}</Context>;
}

export function useNotifications(){const value=useContext(Context);if(!value)throw new Error('Falta NotificationsProvider');return value;}
