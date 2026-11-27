import {createContext,useCallback,useContext,useEffect,useMemo,useState} from 'react';
import type {ReactNode} from 'react';
import type {Bootstrap,Profile,Progress} from '../../shared/types';
import {api} from './api';
type AppState={data:Bootstrap|null;loading:boolean;error:string;refresh:()=>Promise<void>;setProfile:(profile:Profile)=>void;setProgress:(progress:Progress)=>void;toast:(text:string)=>void};
const Context=createContext<AppState|null>(null);
let bootstrapRequest:Promise<Bootstrap>|null=null;
export function AppProvider({children}:{children:ReactNode}){
 const [data,setData]=useState<Bootstrap|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const refresh=useCallback(async()=>{try{setData(await api<Bootstrap>('/bootstrap'));setError('');}catch(e){setError((e as Error).message);}finally{setLoading(false);}},[]);
 useEffect(()=>{let alive=true;bootstrapRequest??=api<Bootstrap>('/bootstrap').finally(()=>{bootstrapRequest=null;});void bootstrapRequest.then(result=>{if(alive){setData(result);setLoading(false);setError('');}}).catch(e=>{if(alive){setError((e as Error).message);setLoading(false);}});return()=>{alive=false;};},[]);useEffect(()=>{if(!notice)return;const t=setTimeout(()=>setNotice(''),4200);return()=>clearTimeout(t);},[notice]);
 useEffect(()=>{const root=document.documentElement;const vision=data?.profile.accessibility?.vision??'standard';root.dataset.vision=vision;root.style.setProperty('--text-scale',String(Math.max(data?.profile.textScale??1,vision==='low-vision'?1.3:1)));},[data?.profile.textScale,data?.profile.accessibility?.vision]);
 const setProfile=useCallback((profile:Profile)=>setData(d=>d?{...d,profile}:d),[]);
 const setProgress=useCallback((progress:Progress)=>setData(d=>d?{...d,progress}:d),[]);
 const value=useMemo(()=>({data,loading,error,refresh,setProfile,setProgress,toast:setNotice}),[data,loading,error,refresh,setProfile,setProgress]);
 return <Context value={value}>{children}{notice&&<div className="toast" role="status">{notice}</div>}</Context>;
}
export function useApp(){const state=useContext(Context);if(!state)throw new Error('ADELia necesita AppProvider');return state;}
