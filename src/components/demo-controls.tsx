import {useEffect,useRef,useState,type RefObject} from 'react';
import {Pause,Play,RotateCcw} from 'lucide-react';
import {DEMO_CASES,DemoPlayback,type DemoCheckpoint} from '../lib/demo-playback';
import './demo-controls.css';

export function DemoControls({frame,mobile}:{frame:RefObject<HTMLIFrameElement|null>;mobile:boolean}){
 const [caseId,setCaseId]=useState<'fracciones'|'balanza'>('fracciones');
 const [running,setRunning]=useState(false),[message,setMessage]=useState('');
 const controller=useRef<AbortController|null>(null),checkpoint=useRef<DemoCheckpoint>('questionnaire'),started=useRef(false),lab=useRef<'fracciones'|'balanza'>('fracciones');
 function pause(text='En pausa · puedes explorar y retomar con Play'){
  controller.current?.abort();controller.current=null;setRunning(false);setMessage(text);
 }
 useEffect(()=>{
  const element=frame.current;if(!element)return;
  let cleanup=()=>{};
  const interrupt=(event:Event)=>{if(event.isTrusted&&controller.current)pause();};
  const attach=()=>{
   cleanup();const doc=element.contentDocument;if(!doc?.body)return;
   // Guarda también los pasos que el presentador completa manualmente. El
   // checkpoint vive fuera del iframe y sobrevive al cambio de pantalla.
   const sync=()=>{
    if(controller.current||!started.current)return;
    if(doc.querySelector('.reference-result')&&checkpoint.current==='analysis'){
     checkpoint.current='laboratory';setMessage('Ruta lista · Play para el laboratorio');
    }
    const id=doc.location.pathname.split('/').at(-1);
    if(id==='fracciones'||id==='balanza'){
     lab.current=id;
     if(doc.querySelector('.lesson-success-summary'))checkpoint.current='feedback';
     else if(doc.querySelector('.choco-lab,.seesaw-lab')&&checkpoint.current==='analysis')checkpoint.current='laboratory';
    }
   };
   const observer=new MutationObserver(sync);observer.observe(doc.body,{childList:true,subtree:true});sync();
   for(const name of ['pointerdown','keydown','wheel'])doc.addEventListener(name,interrupt,{capture:true,passive:true});
   cleanup=()=>{observer.disconnect();for(const name of ['pointerdown','keydown','wheel'])doc.removeEventListener(name,interrupt,true);};
  };
  attach();element.addEventListener('load',attach);window.addEventListener('popstate',interrupt);
  const resize=()=>{if(!matchMedia('(min-width:980px)').matches&&controller.current)pause();};window.addEventListener('resize',resize);
  return()=>{cleanup();element.removeEventListener('load',attach);window.removeEventListener('popstate',interrupt);window.removeEventListener('resize',resize);controller.current?.abort();};
 },[frame]);
 async function play(replay=false){
  if(running&&!replay){pause();return;}
  controller.current?.abort();const control=new AbortController();controller.current=control;setRunning(true);
  const selected=DEMO_CASES.find(item=>item.id===caseId)!;
  const player=new DemoPlayback(frame.current!,control.signal,setMessage);
  const stop=(next:DemoCheckpoint,text:string)=>{checkpoint.current=next;setMessage(text);};
  try{
   if(replay||!started.current){started.current=true;lab.current=caseId;checkpoint.current='questionnaire';await player.start();await player.questionnaire(selected);stop('analysis','En pausa · Play para generar la ruta');return;}
   const doc=player.document();
   if(doc.querySelector('.role-reference-page')){
    await player.click(await player.find<HTMLAnchorElement>('.role-reference-card[href="/conocernos"]'));
    await player.questionnaire(selected);stop('analysis','En pausa · Play para generar la ruta');return;
   }
   if(doc.querySelector('.reference-quiz')){
    const step=Number(doc.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow'));
    if(doc.querySelector('.reference-quiz[aria-busy="true"]')||(step===9&&checkpoint.current==='analysis')){await player.analysis();stop('laboratory','Ruta lista · Play para el laboratorio');}
    else{await player.questionnaire(selected);stop('analysis','En pausa · Play para generar la ruta');}
    return;
   }
   if(doc.querySelector('.reference-result')){lab.current=caseId;await player.openLab(caseId);await player.laboratory(caseId);stop('check','En pausa · Play para comprobar tu idea');return;}
   const current=doc.location.pathname.split('/').at(-1);
   if(current==='fracciones'||current==='balanza'){
    lab.current=current;
    const feedback=doc.querySelector<HTMLElement>('dialog:has(.discovery-feedback)');
    const transfer=Array.from((feedback??doc).querySelectorAll<HTMLButtonElement>('button')).find(button=>button.textContent?.trim()==='Probar con un reto nuevo');
    if(transfer){await player.click(transfer);await player.laboratory(current);stop('check','En pausa · Play para comprobar el reto nuevo');return;}
    if(feedback||doc.querySelector('.lesson-success-summary')){stop('feedback','Demo completada · puedes explorar o pulsar Replay');return;}
    const ready=doc.querySelector<HTMLButtonElement>('.lesson-submit .button-primary');
    if(checkpoint.current==='check'&&ready&&!ready.disabled){await player.submit();stop('feedback','Resultado listo · puedes explorar y retomar con Play');}
    else{await player.laboratory(current);stop('check','En pausa · Play para comprobar tu idea');}
    return;
   }
   if(checkpoint.current==='questionnaire'||checkpoint.current==='analysis'){
    await player.navigate('/conocernos',true);await player.questionnaire(selected);stop('analysis','En pausa · Play para generar la ruta');
   }else{
    await player.openLab(lab.current);await player.laboratory(lab.current);stop('check','En pausa · Play para comprobar tu idea');
   }
  }catch(error){if(!control.signal.aborted)setMessage((error as Error).message);}
  finally{if(controller.current===control){controller.current=null;setRunning(false);}}
 }
 return <div className="demo-controls" data-mobile-preview={mobile} role="group" aria-label="Demostración automatizada">
  <select aria-label="Elegir ruta de demostración" value={caseId} onChange={event=>{pause('Ruta seleccionada · Play para iniciar');setCaseId(event.target.value as typeof caseId);started.current=false;checkpoint.current='questionnaire';}}>{DEMO_CASES.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}</select>
  <button className="demo-play" aria-label={running?'Pausar demostración':'Continuar demostración'} title={running?'Pausar demostración':'Play · continuar demostración'} onClick={()=>void play()}>{running?<Pause size={19}/>:<Play size={19}/>}</button>
  <button aria-label="Reiniciar demostración" title="Replay · reiniciar el caso elegido" onClick={()=>void play(true)}><RotateCcw size={18}/></button>
  {message&&<span className="demo-status" role="status">{message}</span>}
 </div>;
}
