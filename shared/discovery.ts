import {DISCOVERY_IDS,lessonById} from './content';
import type {Profile,Progress} from './types';

export type DiscoveryActivity={lessonId:string;views:number;opens:number;lastSeen:string|null};
export type DiscoveryCard={lessonId:string;reason:'reinforce'|'continue'|'interest'|'curiosity';label:string};
export type DiscoveryPage={batchId:string;cards:DiscoveryCard[];catalogSize:number};
const labels={reinforce:'Otra forma de entenderlo',continue:'Un paso más en tu aventura',interest:'Sigue tu curiosidad',curiosity:'Una pregunta nueva para ti'};

function noise(seed:string,id:string){let n=2166136261;for(const c of seed+id){n^=c.charCodeAt(0);n=Math.imul(n,16777619);}return (n>>>0)/4294967296;}

// Un acierto reciente sustituye al error anterior. Las vistas ayudan a variar la
// selección; nunca se interpretan como prueba de aprendizaje o de capacidad.
export function discoveryPage(profile:Profile,progress:Progress,activity:DiscoveryActivity[],batchId:string,topic='',previous:string[]=[],now=Date.now()):DiscoveryPage{
 const all=DISCOVERY_IDS.map(id=>lessonById(id)!);
 const filtered=all.filter(l=>!topic||l.category.toLocaleLowerCase('es').includes(topic.toLocaleLowerCase('es')));
 const pool=filtered.length?filtered:all;
 const attempts=[...progress.attempts].sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
 const latest=new Map<string,Progress['attempts'][number]>();for(const a of attempts)if(!latest.has(a.lessonId))latest.set(a.lessonId,a);
 const signals=[...latest.values()].slice(0,8);
 const candidates=pool.map(lesson=>{
  const attempt=latest.get(lesson.id),seen=activity.find(a=>a.lessonId===lesson.id);
  const needsPractice=!!attempt&&(!attempt.correct||attempt.hints>=2);
  const unfinished=!!attempt?.correct&&!progress.completed.includes(lesson.id);
  const interest=profile.interests.some(i=>i.toLocaleLowerCase('es')===lesson.category.toLocaleLowerCase('es')||(i==='Lectura'&&lesson.skill==='reading')||(i==='Tecnología'&&lesson.skill==='logic'));
  const skillNeed=signals.filter(a=>a.skill===lesson.skill).reduce((sum,a,i)=>sum+(!a.correct?2:a.hints>=2?1:0)/(i+1),0);
  const age=seen?.lastSeen?Math.max(0,now-Date.parse(seen.lastSeen)):Infinity;
  const reason:DiscoveryCard['reason']=needsPractice||skillNeed>=1?'reinforce':unfinished?'continue':interest?'interest':'curiosity';
  const score=(needsPractice?7:0)+(unfinished?4:0)+Math.min(3,skillNeed)+(interest?1.5:0)+(progress.saved.includes(lesson.id)?1:0)
   +(!seen?.views?3:0)+Math.min(1,(seen?.opens??0)*.25)-(progress.completed.includes(lesson.id)?2:0)
   -(age<3600000?3:age<86400000?1.5:0)-(previous.includes(lesson.id)?2:0)-Math.min(2,Math.log2(1+(seen?.views??0))*.4)+noise(batchId,lesson.id)*2;
  return {lesson,reason,score,seen:!!seen?.views};
 });
 const chosen:typeof candidates=[];
 while(candidates.length&&chosen.length<6){
  const last=chosen.at(-1),before=chosen.at(-2);
  let eligible=candidates.filter(c=>!(last?.lesson.category===before?.lesson.category&&c.lesson.category===last?.lesson.category));
  if(!eligible.length)eligible=candidates;
  // Reservar cada tercer espacio para explorar; no encerrar al estudiante en
  // sus errores ni en su materia favorita, incluso con mucho historial.
  if(chosen.length%3===2){const exploratory=eligible.filter(c=>!c.seen&&!latest.has(c.lesson.id));if(exploratory.length)eligible=exploratory;else{const different=eligible.filter(c=>!chosen.some(p=>p.lesson.category===c.lesson.category));if(different.length)eligible=different;}}
  if(!chosen.length&&previous.length&&eligible.length>1){const different=eligible.filter(c=>c.lesson.id!==previous.at(-1));if(different.length)eligible=different;}
  eligible.sort((a,b)=>(b.score-(b.lesson.category===last?.lesson.category?2:0))-(a.score-(a.lesson.category===last?.lesson.category?2:0)));
  const pick=eligible[0];chosen.push(pick);candidates.splice(candidates.indexOf(pick),1);
 }
 return {batchId,catalogSize:pool.length,cards:chosen.map(({lesson,reason})=>({lessonId:lesson.id,reason,label:labels[reason]}))};
}
