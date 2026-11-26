import {useEffect,useState} from 'react';
import {AccessibilityOptions} from './accessibility-options';
import {Button} from './ui';
import {useApp} from '../lib/app-context';
import {api} from '../lib/api';
import {DEFAULT_ACCESSIBILITY} from '../../shared/accessibility';
import type {Profile} from '../../shared/types';
export function AccessibilityPanel(){
 const {data,setProfile,toast}=useApp();const [value,setValue]=useState(data?.profile.accessibility??DEFAULT_ACCESSIBILITY),[busy,setBusy]=useState(false),[error,setError]=useState('');
 useEffect(()=>setValue(data?.profile.accessibility??DEFAULT_ACCESSIBILITY),[data?.profile.accessibility]);
 async function save(){setBusy(true);setError('');try{setProfile(await api<Profile>('/profile',{method:'PATCH',body:JSON.stringify({accessibility:value})}));toast('Tus apoyos de accesibilidad se guardaron.');}catch(e){setError((e as Error).message);}finally{setBusy(false);}}
 return <details className="accessibility-panel surface-card"><summary>Accesibilidad y voz</summary><AccessibilityOptions value={value} onChange={setValue} disabled={busy}/>{error&&<p role="alert" className="inline-error">{error}</p>}<Button busy={busy} onClick={()=>void save()}>Guardar mis apoyos</Button></details>;
}
