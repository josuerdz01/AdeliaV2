import {getDiagnostic} from '../../shared/diagnostics';

export const DEMO_CASES=[
 {id:'fracciones',label:'Fracciones',stage:'Secundaria',answers:[0,3],alias:'Sofía',reasoning:'En la primera pregunta dudé al comparar las partes de la barra. En la receta tomé la mitad de media taza y obtuve un cuarto de taza. Quiero practicar cómo representar cantidades con partes del mismo tamaño.'},
 {id:'balanza',label:'El misterio de la caja',stage:'Preparatoria',answers:[2,2],alias:'Diego',reasoning:'Para el envío sumé los veinte pesos fijos y cinco pesos por cada uno de los cuatro kilos: cuarenta pesos. En la encuesta convertí tres de cada cinco a sesenta de cada cien.'},
] as const;
export type DemoCase=typeof DEMO_CASES[number];
export type DemoCheckpoint='questionnaire'|'analysis'|'laboratory'|'check'|'feedback';

export function demoDelay(ms:number,signal:AbortSignal){
 return new Promise<void>((resolve,reject)=>{
  const cancel=()=>{clearTimeout(timer);reject(new DOMException('Demo pausada','AbortError'));};
  const timer=setTimeout(()=>{signal.removeEventListener('abort',cancel);resolve();},ms);
  if(signal.aborted)cancel();else signal.addEventListener('abort',cancel,{once:true});
 });
}

// El presentador utiliza los mismos controles que una persona. No llama a la API,
// altera estados de React ni sustituye las respuestas o recomendaciones de la IA.
export class DemoPlayback{
 constructor(private frame:HTMLIFrameElement,private signal:AbortSignal,private status:(text:string)=>void){}
 document(){this.signal.throwIfAborted();const doc=this.frame.contentDocument;if(!doc)throw new Error('Espera a que cargue la aplicación.');return doc;}
 async wait<T>(read:()=>T|undefined|null|false,timeout=12000):Promise<T>{
  const until=Date.now()+timeout;
  while(Date.now()<until){this.signal.throwIfAborted();const value=read();if(value)return value;await demoDelay(90,this.signal);}
  throw new Error('La pantalla está tardando. Puedes continuar manualmente y retomar con Play.');
 }
 async find<T extends Element=HTMLElement>(selector:string){return this.wait(()=>this.document().querySelector<T>(selector));}
 async click(element:HTMLElement,scroll=true){
  this.signal.throwIfAborted();if(!element.isConnected||element.ownerDocument!==this.document())throw new Error('La pantalla cambió. Pulsa Play para retomar.');
  if(element.matches(':disabled'))throw new Error('Completa el paso pendiente y vuelve a pulsar Play.');
  if(scroll){element.scrollIntoView({block:'center',behavior:'smooth'});await demoDelay(350,this.signal);}
  this.signal.throwIfAborted();element.click();await demoDelay(550,this.signal);
 }
 async button(text:string,scope:ParentNode=this.document(),scroll=true){
  const button=await this.wait(()=>Array.from(scope.querySelectorAll<HTMLButtonElement>('button')).find(el=>el.textContent?.trim()===text&&!el.disabled));
  await this.click(button,scroll);
 }
 async type(element:HTMLInputElement|HTMLTextAreaElement,text:string,preserve=false){
  if(preserve&&element.value.trim()&&!text.startsWith(element.value))return;
  element.scrollIntoView({block:'center',behavior:'smooth'});element.focus({preventScroll:true});
  const win=element.ownerDocument.defaultView!;
  const prototype=element.tagName==='TEXTAREA'?win.HTMLTextAreaElement.prototype:win.HTMLInputElement.prototype;
  const setter=Object.getOwnPropertyDescriptor(prototype,'value')!.set!;
  const start=text.startsWith(element.value)?element.value.length:0;
  for(let i=start;i<text.length;i++){
   this.signal.throwIfAborted();if(!element.isConnected)throw new Error('La pantalla cambió. Pulsa Play para retomar.');
   setter.call(element,text.slice(0,i+1));element.dispatchEvent(new win.Event('input',{bubbles:true}));
   await demoDelay(24,this.signal);
  }
  element.dispatchEvent(new win.Event('change',{bubbles:true}));await demoDelay(350,this.signal);
 }
 async navigate(path:string,fresh=false){
  this.signal.throwIfAborted();
  if(fresh){const old=this.frame.contentDocument;this.frame.contentWindow!.location.assign(path);await this.wait(()=>this.frame.contentDocument!==old&&this.frame.contentDocument?.readyState==='complete',15000);}
  else this.frame.contentWindow!.postMessage({type:'adelia:navigate',href:path},location.origin);
  await this.wait(()=>this.document().location.pathname===path&&this.document().querySelector('main'));
 }
 async start(){
  this.status('Eligiendo el perfil de estudiante…');
  await this.navigate('/elige-perfil',true);
  await demoDelay(800,this.signal);
  await this.click(await this.find<HTMLAnchorElement>('.role-reference-card[href="/conocernos"]'));
  await this.find('.reference-quiz');
 }
 async questionnaire(scenario:DemoCase){
  this.status('Completando el cuestionario…');
  for(let guard=0;guard<12;guard++){
   const quiz=await this.find<HTMLElement>('.reference-quiz');
   const step=Number(quiz.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow'));
   if(step===9){
    await this.type(await this.find<HTMLTextAreaElement>('.reference-quiz textarea'),scenario.reasoning,true);
    await this.type(await this.find<HTMLInputElement>('.reference-quiz input[maxlength="35"]'),scenario.alias);
    const next=await this.find<HTMLButtonElement>('.reference-next');next.scrollIntoView({block:'end',behavior:'smooth'});
    return;
   }
   const option=async(text:string)=>this.button(text,quiz);
   if(step===1){const input=quiz.querySelector<HTMLInputElement>('input[value="standard"]');if(input&&!input.checked)await this.click(input.closest('label')!);}
   else if(step===2)await option(scenario.stage);
   else if(step===3){
    for(const selected of Array.from(quiz.querySelectorAll<HTMLButtonElement>('.reference-option[aria-pressed="true"]')))if(selected.textContent?.trim()!=='Matemáticas')await this.click(selected);
    const math=Array.from(quiz.querySelectorAll<HTMLButtonElement>('.reference-option')).find(el=>el.textContent?.trim()==='Matemáticas')!;
    if(math.getAttribute('aria-pressed')!=='true')await this.click(math);
   }
   else if(step===4){const format=Array.from(quiz.querySelectorAll<HTMLButtonElement>('.reference-option')).find(el=>el.querySelector('strong')?.textContent==='Experimentar en un laboratorio')!;await this.click(format);}
   else if(step===5)await option('Mucho');
   else if(step===6)await option('Lo entiendo con facilidad');
   else if(step===7||step===8){
    const question=getDiagnostic('Matemáticas',scenario.stage).questions[step-7];
    await option(question.options[scenario.answers[step-7]]);
   }else throw new Error('Vuelve al cuestionario o pulsa Replay para empezar.');
   const next=await this.wait(()=>{const button=quiz.querySelector<HTMLButtonElement>('.reference-next');return button&&!button.disabled?button:null;});
   await this.click(next);
   await this.wait(()=>Number(this.document().querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow'))!==step);
  }
 }
 async analysis(){
  this.status('Preparando la ruta con la aplicación…');
  if(!this.document().querySelector('.reference-quiz[aria-busy="true"]'))await this.button('Preparar mi ruta');
  await this.wait(()=>{
   const doc=this.document();const error=doc.querySelector('.reference-quiz .inline-error');if(error)throw new Error('La aplicación mostró un error al preparar la ruta. Puedes reintentar manualmente.');
   return doc.querySelector('.reference-result');
  },60000);
 }
 async openLab(id:string){
  const link=this.document().querySelector<HTMLAnchorElement>(`.learning-path a[href="/leccion/${id}"]`);
  if(link){const details=link.closest('details');if(details&&!details.open)await this.click(details.querySelector('summary')!);await this.click(link);}
  else await this.navigate(`/leccion/${id}`);
  await this.find(`.lesson-${id}`);
 }
 async laboratory(id:'fracciones'|'balanza'){
  this.status('Explorando el laboratorio…');
  const doc=this.document();
  const transfer=id==='fracciones'&&!doc.querySelector('.choco-lab');
  if(!transfer){
   const lab=await this.find<HTMLElement>(id==='fracciones'?'.choco-lab':'.seesaw-lab');
   lab.scrollIntoView({block:'center',behavior:'smooth'});await demoDelay(800,this.signal);
   if(id==='fracciones'){
    // Reanuda desde el corte actual; no reinicia lo que hizo el presentador.
    for(let i=0;i<7;i++){
     const description=lab.querySelector('.choco-scene,.choco-flat')?.getAttribute('aria-label')??'';
     if(description.includes('12 rebanadas iguales'))break;
     await this.click(lab.querySelector<HTMLButtonElement>('.choco-knife')!,false);
    }
    for(const button of Array.from(lab.querySelectorAll<HTMLButtonElement>('.choco-move')))if(button.getAttribute('aria-label')?.startsWith('Pasar')&&!button.disabled)await this.click(button,false);
   }else{
    for(let i=0;i<10;i++){
     const left=parseInt(lab.querySelector('.seesaw-readout strong')?.textContent??'2'),right=parseInt((lab.querySelector('.seesaw-readout>span')?.textContent??'vs 5').replace('vs',''));
     if(left===0&&right===3)break;
     const sides=lab.querySelectorAll<HTMLElement>('.seesaw-side');
     if(left>0)await this.button('Quitar 1 kg',sides[0],false);
     if(right>3)await this.button('Quitar 1 kg',sides[1],false);
     else if(right<3)await this.button('Poner 1 kg',sides[1],false);
    }
   }
   await demoDelay(800,this.signal);
   await this.button('Entender lo que pasó');await demoDelay(1200,this.signal);
  }
  const challenge=await this.find<HTMLElement>('.lesson-question');
  const correct=transfer?2:1;
  const selected=challenge.querySelectorAll<HTMLButtonElement>('.choice-list button')[correct];
  if(!selected.disabled)await this.click(selected);
  const text=transfer?'Representé la mitad como tres sextos y un tercio como dos sextos. Al juntarlos obtuve cinco sextos.':id==='fracciones'?'Corté los dos pasteles en doce partes iguales. Los tres cuartos son nueve rebanadas y el sexto son dos. Junté once de las doce partes.':'Quité dos pesas de cada lado. La balanza siguió nivelada y la caja quedó sola frente a tres pesas de un kilo. Por eso pesa tres kilos.';
  const input=challenge.querySelector<HTMLTextAreaElement>('textarea')!;
  if(!input.disabled)await this.type(input,text,true);
  challenge.querySelector('.lesson-submit')?.scrollIntoView({block:'end',behavior:'smooth'});
 }
 async submit(){
  this.status('Comprobando la idea con la aplicación…');
  await this.button('Comprobar mi idea');
  await this.wait(()=>{
   const doc=this.document();const error=doc.querySelector('.lesson-question .inline-error');if(error)throw new Error(error.textContent??'Revisa la respuesta antes de continuar.');
   return doc.querySelector('dialog .discovery-feedback');
  },60000);
 }
}
