import {useEffect,useState} from 'react';
import {AccessibilityOptions} from './accessibility-options';
import {Button} from './ui';
import {Modal} from './modal';
import {ChevronRight,PersonStanding} from 'lucide-react';
import {useApp} from '../lib/app-context';
import {api} from '../lib/api';
import {DEFAULT_ACCESSIBILITY} from '../../shared/accessibility';
import type {Profile} from '../../shared/types';
export function AccessibilityPanel(){
 const {data,setProfile,toast}=useApp();const [open,setOpen]=useState(false),[value,setValue]=useState(data?.profile.accessibility??DEFAULT_ACCESSIBILITY),[busy,setBusy]=useState(false),[error,setError]=useState('');
 useEffect(()=>setValue(data?.profile.accessibility??DEFAULT_ACCESSIBILITY),[data?.profile.accessibility]);
 async function save(){setBusy(true);setError('');try{setProfile(await api<Profile>('/profile',{method:'PATCH',body:JSON.stringify({accessibility:value})}));setOpen(false);toast('Tus opciones de accesibilidad y aprendizaje se guardaron.');}catch(e){setError((e as Error).message);}finally{setBusy(false);}}
 const saved=data?.profile.accessibility??DEFAULT_ACCESSIBILITY;const changed=value.vision!==saved.vision||value.dictation!==saved.dictation||!!value.readAloud!==!!saved.readAloud;
 function close(){if(busy)return;setValue(saved);setError('');setOpen(false);}
 return <><button className="profile-dialog-link accessibility-launch" aria-haspopup="dialog" onClick={()=>{setValue(saved);setError('');setOpen(true);}}><PersonStanding size={22}/><span><strong>Accesibilidad y aprendizaje</strong><small>Presentación, lectura con voz y dictado.</small></span><ChevronRight size={19}/></button>{open&&<Modal title="Accesibilidad y aprendizaje" variant="sheet" dismissible={!busy} onClose={close} footer={changed?<div className="profile-modal-actions"><Button variant="secondary" disabled={busy} onClick={close}>Cancelar</Button><Button busy={busy} onClick={()=>void save()}>Guardar mis apoyos</Button></div>:<Button onClick={close}>Listo</Button>}><AccessibilityOptions value={value} onChange={setValue} disabled={busy}/>{error&&<p role="alert" className="inline-error">{error}</p>}{!changed&&<p className="accessibility-choice-note">Estos son tus apoyos guardados.</p>}</Modal>}</>;
}
