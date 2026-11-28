import {LESSONS} from './content';
import {isInteractiveLesson} from './activities';
import {schoolSubject} from './school';
import type {Lesson} from './types';
export const normalizeSearch=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const concepts=[['ia','inteligencia artificial','programacion','codigo','algoritmo','robot','tecnologia'],['futbol','balon','pelota','goles','deportes','tiros'],['musica','cancion','sonido','ritmo','entretenimiento'],['pintura','dibujar','colores','arte'],['cuentas','sumar','numeros','matematicas','fracciones','balanza'],['mapa','orientacion','brujula','geografia'],['leer','lectura','cuento','historia escrita','pistas lectura'],['logica','reglas','llaves','puente','foco'],['luz','arcoiris','prisma','optica','sombras'],['pasado','mexico','fechas','independencia','historia']];
const contains=(text:string,term:string)=>term.length<=3?` ${text} `.includes(` ${term} `):text.includes(term);
function near(a:string,b:string){if(Math.abs(a.length-b.length)>1||a.length<4)return false;const row=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let previous=row[0];row[0]=i;for(let j=1;j<=b.length;j++){const old=row[j];row[j]=Math.min(row[j]+1,row[j-1]+1,previous+(a[i-1]===b[j-1]?0:1));previous=old;}}return row[b.length]<=1;}
export function searchLabs(query:string,category='Todos',catalog:Lesson[]=LESSONS){
 const subject=schoolSubject(category)??category;
 const candidates=catalog.filter(l=>isInteractiveLesson(l.id)&&(subject==='Todos'||l.category===subject));
 const q=normalizeSearch(query),tokens=q.split(' ').filter(t=>t.length>1&&!['de','del','la','el','los','las','un','una','por','con','para','ejercicio','ejercicios','sobre','quiero','aprender'].includes(t));
 if(!q||!tokens.length)return {kind:'all' as const,lessons:candidates};
 const corpus=(l:Lesson)=>normalizeSearch(`${l.id} ${l.title} ${l.category} ${l.eyebrow} ${l.description} ${l.text}`);
 const exact=candidates.filter(l=>tokens.every(t=>contains(corpus(l),t)));
 if(exact.length)return {kind:'matches' as const,lessons:exact};
 const expanded=concepts.filter(group=>group.some(word=>contains(q,word)||tokens.some(t=>near(t,word)))).flat();
 const ranked=candidates.map(lesson=>{const text=corpus(lesson),words=text.split(' ');return {lesson,score:tokens.reduce((n,t)=>n+(contains(text,t)?4:words.some(w=>near(t,w))?2:0),0)+expanded.reduce((n,t)=>n+(contains(text,t)?1:0),0)};}).filter(r=>r.score>0).sort((a,b)=>b.score-a.score);
 return ranked.length?{kind:'related' as const,lessons:ranked.slice(0,6).map(r=>r.lesson)}:{kind:'empty' as const,lessons:[]};
}
