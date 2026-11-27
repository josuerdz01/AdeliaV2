import {randomUUID} from 'node:crypto';
import type {Store} from './store';
import {getProfile,getProgress} from './store';
import {discoveryOrder} from '../shared/discovery';
import type {DiscoveryActivity,DiscoveryCard,DiscoveryPage} from '../shared/discovery';
import {factById} from '../shared/facts';
type Feed={id:string;topic:string;cycle:number;cards:string;next_id:string|null;created_at:string};
export class FeedExpired extends Error{}
export function nextDiscoveries(db:Store,userId:string,{cursor='',topic='',item=''}:{cursor?:string;topic?:string;item?:string}={}):DiscoveryPage{
 const activity=()=>db.prepare('SELECT fact_id AS factId,lesson_id AS lessonId,views,opens,last_seen AS lastSeen FROM discovery_fact_activity WHERE user_id=?').all(userId) as DiscoveryActivity[];
 function create(topic:string,cycle:number,previous:string[]=[],pinned=''){
  const id=randomUUID(),cards=discoveryOrder(getProfile(db,userId),getProgress(db,userId),activity(),id,topic,previous);
  const index=cards.findIndex(c=>c.factId===pinned);if(index>0)cards.unshift(cards.splice(index,1)[0]);
  db.prepare('INSERT INTO discovery_feeds VALUES (?,?,?,?,?,NULL,?)').run(id,userId,topic,cycle,JSON.stringify(cards),new Date().toISOString());
  return {id,topic,cycle,cards:JSON.stringify(cards),next_id:null,created_at:new Date().toISOString()} as Feed;
 }
 let offset=0,feed:Feed;
 if(cursor){const [id,value]=cursor.split('.');offset=Number(value);const found=db.prepare('SELECT * FROM discovery_feeds WHERE id=? AND user_id=?').get(id,userId) as Feed|undefined;if(!found||Date.now()-Date.parse(found.created_at)>48*3600000)throw new FeedExpired('Tu selección se renovó. Prepararemos más curiosidades.');feed=found;}
 else{db.prepare('DELETE FROM discovery_feeds WHERE user_id=? AND created_at<?').run(userId,new Date(Date.now()-48*3600000).toISOString());feed=create(topic,0,[],factById(item)?.id);}
 let cards=JSON.parse(feed.cards) as DiscoveryCard[];
 if(offset>cards.length)throw new FeedExpired('Esta selección ya no está disponible.');
 if(offset===cards.length){
  const next=feed.next_id?db.prepare('SELECT * FROM discovery_feeds WHERE id=? AND user_id=?').get(feed.next_id,userId) as Feed|undefined:undefined;
  if(next)feed=next;else{const next=create(feed.topic,feed.cycle+1,cards.slice(-8).map(c=>c.factId));db.prepare('UPDATE discovery_feeds SET next_id=? WHERE id=? AND user_id=?').run(next.id,feed.id,userId);feed=next;}
  cards=JSON.parse(feed.cards);offset=0;
 }
 return {batchId:feed.id,cycle:feed.cycle,catalogSize:cards.length,cards:cards.slice(offset,offset+6),nextCursor:`${feed.id}.${Math.min(offset+6,cards.length)}`};
}
