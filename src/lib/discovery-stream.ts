import type {DiscoveryCard,DiscoveryPage} from '../../shared/discovery';
export type FeedEntry=DiscoveryCard&{batchId:string;key:string};
export type DiscoveryStream={cards:FeedEntry[];nextCursor:string;catalogSize:number;cycle:number;firstIndex:number};
export function appendDiscoveries(previous:DiscoveryStream|null,page:DiscoveryPage,active=0){
 const existing=new Set(previous?.cards.map(c=>c.key));
 const incoming=page.cards.map(card=>({...card,batchId:page.batchId,key:`${page.batchId}:${card.factId}`})).filter(card=>!existing.has(card.key));
 const cards=[...(previous?.cards??[]),...incoming];
 // Una ventana acotada evita acumular nodos, imágenes y registros de audio.
 // Solo retirar tarjetas alejadas de la vista; la página conserva su ancla.
 const removed=cards.length>72&&active>24?Math.min(12,active-12):0;
 return {removed,stream:{cards:cards.slice(removed),nextCursor:page.nextCursor,catalogSize:page.catalogSize,cycle:page.cycle,firstIndex:(previous?.firstIndex??0)+removed}};
}
