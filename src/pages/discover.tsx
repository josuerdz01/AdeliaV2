import {UtilityHeader} from '../components/utility-header';
import {useCallback,useEffect,useLayoutEffect,useRef,useState} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {ArrowDown,ArrowUp,Bookmark,ChevronRight,Compass,LoaderCircle,RefreshCw,Sparkles} from 'lucide-react';
import {Brand,Button} from '../components/ui';
import {ReadAloud} from '../components/read-aloud';
import {useApp} from '../lib/app-context';
import {api,ApiError,post} from '../lib/api';
import {useSpeech} from '../lib/speech-context';
import {factById} from '../../shared/facts';
import {lessonById} from '../../shared/content';
import {appendDiscoveries} from '../lib/discovery-stream';
import type {DiscoveryStream} from '../lib/discovery-stream';
import type {Progress} from '../../shared/types';
import type {DiscoveryPage} from '../../shared/discovery';
export function Discover(){
 const {data,setProgress,toast}=useApp(),{stop}=useSpeech();const [params]=useSearchParams(),topic=params.get('tema')??'',pinned=params.get('item')??'';
 const [stream,setStream]=useState<DiscoveryStream|null>(null),[active,setActive]=useState(0),[loading,setLoading]=useState(true),[error,setError]=useState(''),[saving,setSaving]=useState(false);
 const root=useRef<HTMLDivElement>(null),sections=useRef(new Map<string,HTMLElement>()),request=useRef<AbortController|null>(null),current=useRef(stream),activeRef=useRef(active),busy=useRef(false),pendingReset=useRef(false),pendingAdvance=useRef(false),anchor=useRef<{key:string;top:number}|null>(null);
 current.current=stream;activeRef.current=active;
 const load=useCallback(async(reset=false)=>{
  if(!reset&&(busy.current||!current.current?.nextCursor))return;
  if(reset){request.current?.abort();current.current=null;setStream(null);activeRef.current=0;setActive(0);pendingReset.current=true;pendingAdvance.current=false;stop();}
  const controller=new AbortController();request.current=controller;busy.current=true;setLoading(true);setError('');
  const fetchPage=(cursor:string)=>api<DiscoveryPage>(`/discover?${new URLSearchParams({topic,item:pinned,cursor})}`,{signal:controller.signal});
  try{
   let page:DiscoveryPage;try{page=await fetchPage(reset?'':current.current?.nextCursor??'');}catch(e){if(!reset&&e instanceof ApiError&&e.status===410)page=await fetchPage('');else throw e;}
   if(controller.signal.aborted||request.current!==controller)return;
   const previous=current.current,index=activeRef.current,{stream:next,removed}=appendDiscoveries(previous,page,index);
   if(removed){const key=previous!.cards[index].key,element=sections.current.get(key);if(element)anchor.current={key,top:element.getBoundingClientRect().top};activeRef.current=index-removed;setActive(index-removed);}
   current.current=next;setStream(next);
  }catch(e){if(!controller.signal.aborted&&request.current===controller)setError((e as Error).message);}
  finally{if(!controller.signal.aborted&&request.current===controller){busy.current=false;setLoading(false);}}
 },[topic,pinned,stop]);
 useEffect(()=>{void load(true);return()=>{request.current?.abort();busy.current=false;};},[load]);
 const scrollTo=useCallback((index:number)=>{const feed=root.current,entry=current.current?.cards[index],section=entry&&sections.current.get(entry.key);if(!feed||!section)return;feed.scrollTo({top:feed.scrollTop+section.getBoundingClientRect().top-feed.getBoundingClientRect().top,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.dataset.vision==='nonvisual'?'instant':'smooth'});},[]);
 useLayoutEffect(()=>{
  const feed=root.current;if(!feed||!stream)return;
  if(pendingReset.current){feed.scrollTo({top:0,behavior:'instant'});pendingReset.current=false;}
  else if(anchor.current){const element=sections.current.get(anchor.current.key);if(element)feed.scrollTo({top:feed.scrollTop+element.getBoundingClientRect().top-anchor.current.top,behavior:'instant'});anchor.current=null;}
  if(pendingAdvance.current&&activeRef.current+1<stream.cards.length){pendingAdvance.current=false;scrollTo(activeRef.current+1);}
 },[stream,scrollTo]);
 useEffect(()=>{
  const feed=root.current;if(!stream||!feed)return;let frame=0;
  const update=()=>{const top=feed.getBoundingClientRect().top;let nearest=0,distance=Infinity;current.current?.cards.forEach((card,index)=>{const section=sections.current.get(card.key);if(!section)return;const delta=Math.abs(section.getBoundingClientRect().top-top);if(delta<distance){distance=delta;nearest=index;}});activeRef.current=nearest;setActive(nearest);};
  const scroll=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(update);};feed.addEventListener('scroll',scroll,{passive:true});const resize=new ResizeObserver(scroll);resize.observe(feed);update();return()=>{feed.removeEventListener('scroll',scroll);resize.disconnect();cancelAnimationFrame(frame);};
 },[!!stream]);
 // Preparar el siguiente lote con tres tarjetas de margen, sin mover la actual.
 useEffect(()=>{if(stream&&active>=stream.cards.length-3&&!loading&&!error)void load();},[active,stream?.cards.length,loading,error,load]);
 const track=useCallback((kind:'view'|'open',index:number)=>{const card=current.current?.cards[index];if(card)void post('/discover/events',{batchId:card.batchId,factId:card.factId,lessonId:card.lessonId,kind}).catch(()=>{});},[]);
 const activeKey=stream?.cards[active]?.key;
 useEffect(()=>{
  stop();if(!activeKey)return;let timer:ReturnType<typeof setTimeout>|undefined;
  const schedule=()=>{clearTimeout(timer);if(document.visibilityState==='visible')timer=setTimeout(()=>track('view',activeRef.current),2500);};schedule();document.addEventListener('visibilitychange',schedule);return()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',schedule);};
 },[activeKey,track,stop]);
 function move(direction:number){const length=current.current?.cards.length??0,target=activeRef.current+direction;if(target>=length){pendingAdvance.current=true;void load();}else scrollTo(Math.max(0,target));}
 async function save(id:string){setSaving(true);try{const saved=!data?.progress.saved.includes(id);const result=await api<{progress:Progress}>(`/saved/${id}`,{method:'PUT',body:JSON.stringify({saved})});setProgress(result.progress);toast(saved?'Curiosidad guardada en Mi perfil.':'Curiosidad quitada de tus guardados.');}catch(e){toast((e as Error).message);}finally{setSaving(false);}}
 const cards=stream?.cards??[],position=(stream?.firstIndex??0)+active+1;
 return <main className="discover-page"><header className="discover-header"><Brand/><span className="eyebrow-pill">Un tema, una nueva pregunta</span><div className="header-actions"><button type="button" className="icon-button discover-refresh" aria-label="Nuevas curiosidades" title="Nuevas curiosidades" onClick={()=>void load(true)} disabled={loading}><RefreshCw size={18}/></button><UtilityHeader/></div></header>
 <div className="discover-layout"><aside className="discover-aside"><span className="eyebrow">Sigue tu curiosidad</span><h1>El mundo<br/>no deja de<br/><em>sorprender.</em></h1><p>Pequeños datos curiosos para mirar el mundo de otra manera. Si una idea te atrapa, prueba un ejercicio relacionado.</p><div className="discover-counter"><span>{String(position).padStart(2,'0')}</span><span>Para ti</span></div><small>Sigue explorando, a tu ritmo. Tu actividad da forma a los siguientes descubrimientos.</small></aside>
 <div className="discovery-feed" ref={root} role="feed" aria-label="Descubrimientos para ti, desplázate verticalmente" aria-busy={loading} tabIndex={0} onKeyDown={e=>{if(e.target===e.currentTarget&&(e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();move(e.key==='ArrowDown'?1:-1);}}}>
 {!cards.length&&<section className="discovery-slide is-active discovery-placeholder"><Compass size={36}/><h2>{loading?'Buscando tu próxima pregunta…':'Volvamos a conectar.'}</h2>{error&&<><p role="alert">{error}</p><Button onClick={()=>void load(true)}>Reintentar</Button></>}</section>}
 {cards.map((card,i)=>{const fact=factById(card.factId)!,lesson=lessonById(fact.lessonId)!,saved=!!data?.progress.saved.includes(fact.id);return <section data-index={(stream?.firstIndex??0)+i} data-fact-id={fact.id} data-card-key={card.key} ref={el=>{if(el)sections.current.set(card.key,el);else sections.current.delete(card.key);}} key={card.key} className={`discovery-slide ${active===i?'is-active':''}`}><article className={`discovery-card tone-${lesson.color}`} aria-label={fact.title} aria-posinset={(stream?.firstIndex??0)+i+1} aria-setsize={-1}><div className={`discovery-image ${fact.id.startsWith('daily-')?'is-illustration':''}`} style={{backgroundColor:fact.imageBackground}}><img src={`/assets/${fact.image}`} alt="" loading={i>active+1?'lazy':'eager'}/><span className={`tag tone-${lesson.color}`}>{fact.category}</span></div><div className="discovery-copy"><span className="discovery-reason"><Sparkles size={13} aria-hidden="true"/>{card.label}</span><span className="eyebrow">¿Sabías que…?</span><h2>{fact.title}</h2><p>{fact.body}</p>{Math.abs(active-i)<=1&&<ReadAloud text={`${fact.title}. ${fact.body}`}/>}{fact.source&&<a className="discovery-source" href={fact.source.url} target="_blank" rel="noopener noreferrer">Fuente: {fact.source.name}<ChevronRight size={11}/></a>}<div className="related-exercises"><span>Ejercicios relacionados</span><div>{fact.related.map(id=><Link key={id} to={`/leccion/${id}`} onClick={()=>track('open',i)}>{lessonById(id)?.title}<ChevronRight size={13}/></Link>)}</div></div><div className="discovery-actions"><span className="discovery-save-label">Una idea para llevar contigo</span><button className={`icon-button ${saved?'is-saved':''}`} disabled={saving} aria-label={saved?'Quitar curiosidad de guardados':'Guardar curiosidad en mi perfil'} aria-pressed={saved} onClick={()=>void save(fact.id)}><Bookmark size={20} fill={saved?'currentColor':'none'}/></button></div><span className="swipe-hint"><ArrowUp size={14}/>Desliza para seguir descubriendo</span></div></article></section>;})}
 {!!cards.length&&<div className="discovery-load-more" role="status" aria-live="polite">{error?<><p>{error}</p><Button variant="secondary" onClick={()=>void load()}>Reintentar carga</Button></>:loading?<><LoaderCircle className="spin" size={22}/><span>Preparando más curiosidades…</span></>:<span>Tu siguiente descubrimiento está cerca.</span>}</div>}
 </div>
 {!!cards.length&&<div className="feed-controls"><button className="icon-button" aria-label="Tema anterior" disabled={active===0} onClick={()=>move(-1)}><ArrowUp/></button><span className="feed-position" aria-label={`Curiosidad ${position}`}>{String(position).padStart(2,'0')}</span><button className="icon-button" aria-label="Tema siguiente" onClick={()=>move(1)}><ArrowDown/></button></div>}
 </div></main>;
}
