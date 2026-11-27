import {learningDay} from '../shared/time';
import {randomUUID,randomBytes} from 'node:crypto';
import {createUser,getProgress,type Store} from './store';
import {LESSONS,SKILLS} from '../shared/content';
import type {Classroom,ClassroomStudent,Skill} from '../shared/types';
export const code=()=>randomBytes(4).toString('hex').slice(0,6).toUpperCase();
export function createClassroom(db:Store,ownerId:string,name:string,isDemo=false){const id=randomUUID();db.prepare('INSERT INTO classes VALUES (?,?,?,?,?)').run(id,ownerId,name,code(),isDemo?1:0);return id;}
export function getClassroom(db:Store,id:string,ownerId:string):Classroom|null{
 const group=db.prepare('SELECT * FROM classes WHERE id=? AND owner_id=?').get(id,ownerId) as {id:string;name:string;code:string;is_demo:number}|undefined;if(!group)return null;
 // Los miembros precargados de esta clase son fixtures privados del propietario.
 // Su actividad de exploración se almacena igual que la del recorrido de presentación.
 if(group.is_demo){const fixtures=db.prepare('SELECT user_id FROM enrollments WHERE class_id=? AND user_id!=?').all(id,ownerId) as {user_id:string}[];for(const fixture of fixtures){const attempts=getProgress(db,fixture.user_id).attempts;for(const [i,attempt]of attempts.entries())db.prepare('INSERT OR IGNORE INTO discovery_activity VALUES (?,?,?,?,?)').run(fixture.user_id,attempt.lessonId,3+i,1+i,attempt.createdAt);}}
 const students=(db.prepare('SELECT u.id,u.alias FROM users u JOIN enrollments e ON e.user_id=u.id WHERE e.class_id=? ORDER BY u.alias').all(id) as {id:string;alias:string}[]).map(u=>{
  const progress=getProgress(db,u.id);const focus=(Object.entries(SKILLS) as [Skill,string][]).map(([skill,label])=>{const attempts=progress.attempts.filter(a=>a.skill===skill);const last=attempts[0];return {skill,label,status:!last?'none':!last.correct||last.hints>=2?'practice':'progress',evidence:!last?'Todavía no hay una actividad registrada.':last.correct?last.hints?`Resolvió el último reto con ${last.hints} pista${last.hints===1?'':'s'}. Conviene comprobarlo sin ayuda.`:'Resolvió el último reto sin pistas; falta comprobarlo en otro contexto.':'El último intento necesita revisión. Proponer una actividad guiada.'} as ClassroomStudent['focus'][number];});
  const activityRows=db.prepare('SELECT views,opens FROM discovery_activity WHERE user_id=?').all(u.id) as {views:number;opens:number}[];
  const week=Array.from({length:7},(_,i)=>{const date=learningDay(new Date(Date.now()-(6-i)*86400000));const items=progress.attempts.filter(a=>learningDay(a.createdAt)===date);return {date,attempts:items.length,correct:items.filter(a=>a.correct).length};});
  const activity={daysActive:new Set(progress.attempts.map(a=>learningDay(a.createdAt))).size,discoveriesViewed:activityRows.reduce((n,r)=>n+r.views,0),exercisesOpened:activityRows.reduce((n,r)=>n+r.opens,0),week,recent:progress.attempts.slice(0,5),skills:(Object.keys(SKILLS) as Skill[]).map(skill=>({skill,attempts:progress.attempts.filter(a=>a.skill===skill).length,correct:progress.attempts.filter(a=>a.skill===skill&&a.correct).length}))};
  return {...u,activity,completed:progress.completed,attempts:progress.attempts.length,correct:progress.attempts.filter(a=>a.correct).length,hints:progress.attempts.reduce((s,a)=>s+a.hints,0),focus,lastActivity:progress.attempts[0]?.createdAt??null};
 });
 return {id:group.id,name:group.name,code:group.code,isDemo:!!group.is_demo,students,summary:{studentCount:students.length,activeCount:students.filter(s=>s.attempts).length,completedCount:students.reduce((n,s)=>n+s.completed.length,0),focus:(Object.entries(SKILLS) as [Skill,string][]).map(([skill,label])=>({skill,label,count:students.filter(s=>s.focus.some(f=>f.skill===skill&&f.status==='practice')).length}))}};
}
export function demoClassroom(db:Store,ownerId:string){
 const existing=db.prepare('SELECT id FROM classes WHERE owner_id=? AND is_demo=1').get(ownerId) as {id:string}|undefined;if(existing){db.prepare('UPDATE classes SET name=? WHERE id=? AND name=?').run('2.º B · Matemáticas',existing.id,'2.º B · Aula de demostración');return existing.id;}
 const id=createClassroom(db,ownerId,'2.º B · Matemáticas',true);
 const students=[{name:'Sofía L.',items:[['fracciones',false,2],['rios',true,0],['arte',true,1]]},{name:'Mateo R.',items:[['fracciones',true,0],['rios',false,2],['venus',true,1]]},{name:'Valentina G.',items:[['fracciones',false,3],['rios',true,0],['optica',false,1]]},{name:'Diego C.',items:[['fracciones',true,1],['rios',true,0],['venus',true,0]]}];
 for(const s of students){const user=createUser(db,s.name);db.prepare('INSERT INTO enrollments VALUES (?,?)').run(id,user.id);for(const [itemIndex,[lessonId,correct,hints]]of s.items.entries()){const lesson=LESSONS.find(l=>l.id===lessonId)!;db.prepare('INSERT INTO attempts VALUES (?,?,?,?,?,?,?,?,?,?)').run(randomUUID(),user.id,String(lessonId),lesson.skill,correct?1:0,Number(hints),'Explicación de ejemplo para mostrar el reporte docente.',correct?1:0,new Date(Date.now()-(itemIndex+1)*86400000+(students.indexOf(s)+1)*3600000).toISOString(),randomUUID());}}
 return id;
}
