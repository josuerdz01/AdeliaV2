import {lessonById} from './content';
import {DISCOVERY_FACTS} from './facts';
import type {Profile,Progress} from './types';
export type DiscoveryActivity={lessonId:string;factId?:string;views:number;opens:number;lastSeen:string|null};
export type DiscoveryCard={factId:string;lessonId:string;reason:'reinforce'|'continue'|'interest'|'curiosity';label:string};
export type DiscoveryPage={batchId:string;cards:DiscoveryCard[];catalogSize:number;nextCursor:string;cycle:number};
const labels={reinforce:'Otra forma de entenderlo',continue:'Un paso más en tu aventura',interest:'Sigue tu curiosidad',curiosity:'Una pregunta nueva para ti'};
function noise(seed:string,id:string){let n=2166136261;for(const c of seed+id){n^=c.charCodeAt(0);n=Math.imul(n,16777619);}return (n>>>0)/4294967296;}
// El acierto más reciente sustituye al error anterior. La actividad sirve para
// variar curiosidades, nunca para inferir capacidad ni cambiar un resultado.
export function discoveryOrder(profile:Profile,progress:Progress,activity:DiscoveryActivity[],seed:string,topic='',previous:string[]=[],now=Date.now()):DiscoveryCard[]{
 const matches=DISCOVERY_FACTS.filter(f=>!topic||`${f.category} ${lessonById(f.lessonId)!.category}`.toLocaleLowerCase('es').includes(topic.toLocaleLowerCase('es')));
 const pool=matches.length?matches:DISCOVERY_FACTS;
 const latest=new Map<string,Progress['attempts'][number]>();for(const a of [...progress.attempts].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)))if(!latest.has(a.lessonId))latest.set(a.lessonId,a);
 const signals=[...latest.values()].slice(0,8);
 const candidates=pool.map(fact=>{
  const lesson=lessonById(fact.lessonId)!,attempt=latest.get(lesson.id),seen=activity.find(a=>a.factId===fact.id);
  const needsPractice=!!attempt&&(!attempt.correct||attempt.hints>=2),unfinished=!!attempt?.correct&&!progress.completed.includes(lesson.id);
  const interest=profile.interests.some(i=>`${fact.category} ${lesson.category}`.toLocaleLowerCase('es').includes(i.toLocaleLowerCase('es'))||(i==='Lectura'&&lesson.skill==='reading')||(i==='Tecnología'&&(lesson.skill==='logic'||fact.category==='Tecnología cotidiana')));
  const skillNeed=signals.filter(a=>a.skill===lesson.skill).reduce((sum,a,i)=>sum+(!a.correct?2:a.hints>=2?1:0)/(i+1),0);
  const age=seen?.lastSeen?Math.max(0,now-Date.parse(seen.lastSeen)):Infinity;
  const reason:DiscoveryCard['reason']=needsPractice||skillNeed>=1?'reinforce':unfinished?'continue':interest?'interest':'curiosity';
  const score=(needsPractice?7:0)+(unfinished?4:0)+Math.min(3,skillNeed)+(interest?1.5:0)+(progress.saved.includes(fact.id)?1:0)
   +(!seen?.views?3:0)+Math.min(1,(seen?.opens??0)*.25)-(progress.completed.includes(lesson.id)?2:0)
   -(age<3600000?3:age<86400000?1.5:0)-(previous.includes(fact.id)?5:previous.includes(lesson.id)?2:0)-Math.min(2,Math.log2(1+(seen?.views??0))*.4)+noise(seed,fact.id)*2;
  return {fact,reason,score,seen:!!seen?.views};
 });
 const chosen:typeof candidates=[];
 while(candidates.length){
  const last=chosen.at(-1),before=chosen.at(-2);
  let eligible=candidates.filter(c=>!(last?.fact.category===before?.fact.category&&c.fact.category===last?.fact.category));if(!eligible.length)eligible=candidates;
  if(chosen.length%3===2){const explore=eligible.filter(c=>!c.seen&&!latest.has(c.fact.lessonId)&&c.reason!=='reinforce'&&c.reason!=='continue');if(explore.length)eligible=explore;}
  if(!chosen.length&&previous.length&&eligible.length>1){const fresh=eligible.filter(c=>!previous.slice(-8).includes(c.fact.id));if(fresh.length)eligible=fresh;}
  const score=(c:typeof candidates[number])=>c.score-(c.fact.category===last?.fact.category?3:0)-(c.fact.lessonId===last?.fact.lessonId?2:0);
  eligible.sort((a,b)=>score(b)-score(a));const pick=eligible[0];chosen.push(pick);candidates.splice(candidates.indexOf(pick),1);
 }
 return chosen.map(({fact,reason})=>({factId:fact.id,lessonId:fact.lessonId,reason,label:labels[reason]}));
}
// Útil para previsualizar el primer lote; el servidor conserva el orden completo
// de cada vuelta y entrega cursores privados para las siguientes páginas.
export function discoveryPage(profile:Profile,progress:Progress,activity:DiscoveryActivity[],batchId:string,topic='',previous:string[]=[],now=Date.now()):DiscoveryPage{
 const order=discoveryOrder(profile,progress,activity,batchId,topic,previous,now);return {batchId,catalogSize:order.length,cards:order.slice(0,6),nextCursor:`${batchId}.6`,cycle:0};
}
