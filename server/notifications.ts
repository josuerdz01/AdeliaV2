import {randomUUID} from 'node:crypto';
import type {Store} from './store';
export function notify(db:Store,userId:string,title:string,body:string,href:string){
 db.prepare('INSERT INTO notifications VALUES (?,?,?,?,?,0,?)').run(randomUUID(),userId,title,body,href,new Date().toISOString());
 db.prepare('DELETE FROM notifications WHERE user_id=? AND rowid NOT IN (SELECT rowid FROM notifications WHERE user_id=? ORDER BY rowid DESC LIMIT 80)').run(userId,userId);
}
