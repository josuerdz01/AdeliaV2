import {randomUUID} from 'node:crypto';
import type {Store} from './store';
export function notify(db:Store,userId:string,title:string,body:string,href:string){
 db.prepare('INSERT INTO notifications VALUES (?,?,?,?,?,0,?)').run(randomUUID(),userId,title,body,href,new Date().toISOString());
 db.prepare("DELETE FROM notifications WHERE user_id=? AND id NOT LIKE 'initial:%' AND rowid NOT IN (SELECT rowid FROM notifications WHERE user_id=? ORDER BY rowid DESC LIMIT 80)").run(userId,userId);
}

export function seedNotifications(db:Store,userId:string){
 // Sustituir el único aviso inicial de la versión anterior sin tocar avisos de actividad.
 db.prepare("DELETE FROM notifications WHERE user_id=? AND title=? AND body=? AND href=?").run(userId,'Una nueva pregunta te espera','Explora los datos curiosos y encuentra tu siguiente descubrimiento.','/descubre');
 const examples=[
  ['welcome','¡Bienvenido a ADELia!','Cada pregunta puede ser el inicio de un gran descubrimiento. Tu aventura empieza aquí.','/inicio'],
  ['diagnostic','Descubre tu punto de partida','Cuéntanos cómo prefieres aprender y prueba unas preguntas para encontrar tu siguiente paso.','/bienvenida?revisar=1'],
  ['curiosity','Tu próxima curiosidad te espera','Explora datos sorprendentes y encuentra ejercicios relacionados para probar tus ideas.','/descubre'],
 ];
 const insert=db.prepare('INSERT OR IGNORE INTO notifications VALUES (?,?,?,?,?,0,?)');
 for(const [kind,title,body,href] of examples)insert.run(`initial:${userId}:${kind}`,userId,title,body,href,new Date().toISOString());
}
