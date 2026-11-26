export type Vector2={x:number;y:number};
export const dot=(a:Vector2,b:Vector2)=>a.x*b.x+a.y*b.y;
export function refract(direction:Vector2,normal:Vector2,ratio:number):Vector2|null{
 const c=-dot(direction,normal),k=1-ratio*ratio*(1-c*c);if(k<0)return null;
 return {x:ratio*direction.x+(ratio*c-Math.sqrt(k))*normal.x,y:ratio*direction.y+(ratio*c-Math.sqrt(k))*normal.y};
}
export function tracePrism(angle:number,index:number){
 const vertices=[{x:-1,y:-.8},{x:1,y:-.8},{x:0,y:1}];const entry={x:-.5,y:.1};const normLength=Math.hypot(1.8,1),normal={x:-1.8/normLength,y:1/normLength};const base=Math.atan2(-normal.y,-normal.x);const a=base+angle*Math.PI/180;const incoming={x:Math.cos(a),y:Math.sin(a)};const inside=refract(incoming,normal,1/index)!;
 let hit:{point:Vector2;outward:Vector2;distance:number}|null=null;
 const cross=(a:Vector2,b:Vector2)=>a.x*b.y-a.y*b.x;
 for(let i=0;i<2;i++){const p=vertices[i],q=vertices[(i+1)%3],edge={x:q.x-p.x,y:q.y-p.y},offset={x:p.x-entry.x,y:p.y-entry.y};const denom=cross(inside,edge);if(Math.abs(denom)<1e-8)continue;const t=cross(offset,edge)/denom,u=cross(offset,inside)/denom;if(t>.001&&u>=0&&u<=1&&(!hit||t<hit.distance)){const n=Math.hypot(edge.x,edge.y);hit={point:{x:entry.x+t*inside.x,y:entry.y+t*inside.y},outward:{x:edge.y/n,y:-edge.x/n},distance:t};}}
 if(!hit)return {entry,incoming,inside,exit:entry,outgoing:null};
 const outgoing=refract(inside,{x:-hit.outward.x,y:-hit.outward.y},index);return {entry,incoming,inside,exit:hit.point,outgoing};
}
