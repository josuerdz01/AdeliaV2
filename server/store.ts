import {SCHOOL_STAGES,LEARNING_FORMATS,schoolInterests,schoolSubject} from '../shared/school';
import {DatabaseSync} from 'node:sqlite';
import {mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
import {randomUUID,randomBytes,createHash} from 'node:crypto';
import type {Profile,Progress,Attempt} from '../shared/types';
import {DEFAULT_ACCESSIBILITY} from '../shared/accessibility';
export function openStore(path:string){
 if(path!==':memory:')mkdirSync(dirname(path),{recursive:true});
 const db=new DatabaseSync(path); db.exec(`PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL;
 CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,alias TEXT NOT NULL,email TEXT UNIQUE,password_hash TEXT,profile TEXT NOT NULL,created_at TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id),expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS attempts(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id),lesson_id TEXT NOT NULL,skill TEXT NOT NULL,correct INTEGER NOT NULL,hints INTEGER NOT NULL,explanation TEXT NOT NULL,completed INTEGER NOT NULL,created_at TEXT NOT NULL,client_id TEXT NOT NULL,UNIQUE(user_id,client_id));
 CREATE TABLE IF NOT EXISTS saved(user_id TEXT NOT NULL REFERENCES users(id),lesson_id TEXT NOT NULL,PRIMARY KEY(user_id,lesson_id));
 CREATE TABLE IF NOT EXISTS classes(id TEXT PRIMARY KEY,owner_id TEXT NOT NULL REFERENCES users(id),name TEXT NOT NULL,code TEXT NOT NULL UNIQUE,is_demo INTEGER NOT NULL DEFAULT 0);
 CREATE TABLE IF NOT EXISTS enrollments(class_id TEXT NOT NULL REFERENCES classes(id),user_id TEXT NOT NULL REFERENCES users(id),PRIMARY KEY(class_id,user_id));
 CREATE TABLE IF NOT EXISTS projections(code TEXT PRIMARY KEY,owner_id TEXT NOT NULL REFERENCES users(id),class_id TEXT NOT NULL REFERENCES classes(id),state TEXT NOT NULL,updated_at TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS usage(user_id TEXT NOT NULL,day TEXT NOT NULL,count INTEGER NOT NULL,PRIMARY KEY(user_id,day));
 CREATE TABLE IF NOT EXISTS notifications(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id),title TEXT NOT NULL,body TEXT NOT NULL,href TEXT NOT NULL,is_read INTEGER NOT NULL DEFAULT 0,created_at TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS discovery_activity(user_id TEXT NOT NULL REFERENCES users(id),lesson_id TEXT NOT NULL,views INTEGER NOT NULL DEFAULT 0,opens INTEGER NOT NULL DEFAULT 0,last_seen TEXT,PRIMARY KEY(user_id,lesson_id));
 CREATE TABLE IF NOT EXISTS discovery_events(user_id TEXT NOT NULL REFERENCES users(id),batch_id TEXT NOT NULL,lesson_id TEXT NOT NULL,kind TEXT NOT NULL,created_at TEXT NOT NULL,PRIMARY KEY(user_id,batch_id,lesson_id,kind));`);
 db.exec(`CREATE TABLE IF NOT EXISTS discovery_feeds(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id),topic TEXT NOT NULL,cycle INTEGER NOT NULL,cards TEXT NOT NULL,next_id TEXT,created_at TEXT NOT NULL);
 CREATE INDEX IF NOT EXISTS discovery_feeds_user ON discovery_feeds(user_id,created_at);
 CREATE TABLE IF NOT EXISTS discovery_fact_activity(user_id TEXT NOT NULL REFERENCES users(id),fact_id TEXT NOT NULL,lesson_id TEXT NOT NULL,views INTEGER NOT NULL DEFAULT 0,opens INTEGER NOT NULL DEFAULT 0,last_seen TEXT,PRIMARY KEY(user_id,fact_id));
 CREATE TABLE IF NOT EXISTS discovery_fact_events(user_id TEXT NOT NULL REFERENCES users(id),batch_id TEXT NOT NULL,fact_id TEXT NOT NULL,kind TEXT NOT NULL,created_at TEXT NOT NULL,PRIMARY KEY(user_id,batch_id,fact_id,kind));`);
 return db;
}
export type Store=ReturnType<typeof openStore>;
export const hash=(value:string)=>createHash('sha256').update(value).digest('hex');
export function createUser(db:Store,alias='Explorador'){
 const id=randomUUID();const profile:Profile={id,alias,stage:'Secundaria',interests:[],preference:LEARNING_FORMATS[0].label,onboarded:false,email:null,assessment:null,textScale:1,accessibility:{...DEFAULT_ACCESSIBILITY}};
 db.prepare('INSERT INTO users(id,alias,profile,created_at) VALUES (?,?,?,?)').run(id,alias,JSON.stringify(profile),new Date().toISOString());return profile;
}
export function getProfile(db:Store,id:string):Profile{
 const row=db.prepare('SELECT profile,alias,email FROM users WHERE id=?').get(id) as {profile:string;alias:string;email:string|null};
 const profile=JSON.parse(row.profile) as Profile;const diagnostic=profile.assessment?.observed?.diagnostic;if(diagnostic){const topic=schoolSubject(diagnostic.topic);if(topic)diagnostic.topic=topic;}return {...profile,stage:SCHOOL_STAGES.some(stage=>stage===profile.stage)?profile.stage:'',interests:schoolInterests(profile.interests),accessibility:{...DEFAULT_ACCESSIBILITY,...profile.accessibility},alias:row.alias,email:row.email};
}
export function updateProfile(db:Store,profile:Profile){db.prepare('UPDATE users SET alias=?,profile=? WHERE id=?').run(profile.alias,JSON.stringify(profile),profile.id);}
export function sessionFor(db:Store,token:string){
 if(!token||token.length>200)return null;
 const row=db.prepare('SELECT user_id FROM sessions WHERE token_hash=? AND expires>?').get(hash(token),Date.now()) as {user_id:string}|undefined;
 return row?.user_id??null;
}
export function newSession(db:Store,userId:string){const token=randomBytes(32).toString('hex');db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(hash(token),userId,Date.now()+1000*60*60*24*90);return token;}
export function getProgress(db:Store,userId:string):Progress{
 const rows=db.prepare('SELECT * FROM attempts WHERE user_id=? ORDER BY created_at DESC,rowid DESC').all(userId) as Record<string,unknown>[];
 const attempts:Attempt[]=rows.map(r=>({id:String(r.id),lessonId:String(r.lesson_id),skill:r.skill as Attempt['skill'],correct:!!r.correct,hints:Number(r.hints),explanation:String(r.explanation),createdAt:String(r.created_at),completed:!!r.completed}));
 const saved=(db.prepare('SELECT lesson_id FROM saved WHERE user_id=?').all(userId) as {lesson_id:string}[]).map(r=>r.lesson_id);
 return {attempts,completed:[...new Set(attempts.filter(a=>a.completed).map(a=>a.lessonId))],saved};
}
