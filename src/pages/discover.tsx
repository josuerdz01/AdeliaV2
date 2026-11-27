import {useCallback,useEffect,useLayoutEffect,useRef,useState} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {ArrowDown,ArrowUp,Bookmark,ChevronRight,Compass,RefreshCw,Sparkles} from 'lucide-react';
import {Brand,Button} from '../components/ui';
import {ReadAloud} from '../components/read-aloud';
import {useApp} from '../lib/app-context';
import {api,post} from '../lib/api';
import {useSpeech} from '../lib/speech-context';
import {factFor} from '../../shared/facts';
import {lessonById} from '../../shared/content';
import type {Progress} from '../../shared/types';
import type {DiscoveryPage} from '../../shared/discovery';

export function Discover(){
 const {data,setProgress,toast}=useApp(),{stop}=useSpeech();const [params]=useSearchParams(),topic=params.get('tema')??'';
 const [page,setPage]=useState<DiscoveryPage|null>(null),[active,setActive]=useState(0),[loading,setLoading]=useState(true),[error,setError]=useState(''),[saving,setSaving]=useState(false);
 const root=useRef<HTMLDivElement>(null),sections=useRef<(HTMLElement|null)[]>([]),request=useRef<AbortController|null>(null),currentPage=useRef(page),busy=useRef(false);
 currentPage.current=page;
 const load=useCallback(async(refresh=false)=>{
  if(refresh&&busy.current)return;request.current?.abort();const controller=new AbortController();request.current=controller;busy.current=true;setLoading(true);setError('');stop();
  try{
   const previous=refresh?currentPage.current?.cards.map(c=>c.lessonId).join(',')??'':'';
   const result=await api<DiscoveryPage>(`/discover?${new URLSearchParams({topic,previous})}`,{signal:controller.signal});
   if(controller.signal.aborted)return;setPage(result);setActive(0);root.current?.scrollTo({top:0,behavior:'instant'});
  }catch(e){if(!controller.signal.aborted)setError((e as Error).message);}
  finally{if(!controller.signal.aborted){setLoading(false);busy.current=false;}}
 },[topic,stop]);
 useEffect(()=>{setPage(null);void load();return()=>request.current?.abort();},[load]);
 useLayoutEffect(()=>{if(page)root.current?.scrollTo({top:0,behavior:'instant'});},[page]);
 useEffect(()=>{
  const feed=root.current;if(!page||!feed)return;let frame=0;
  // Medir la posición dentro del feed permite tarjetas más altas con texto
  // ampliado. Un umbral de intersección no llegaba a activarlas en ese caso.
  const update=()=>{const top=feed.getBoundingClientRect().top;let nearest=0,distance=Infinity;sections.current.slice(0,page.cards.length+1).forEach((section,index)=>{if(!section)return;const delta=Math.abs(section.getBoundingClientRect().top-top);if(delta<distance){distance=delta;nearest=index;}});setActive(nearest);};
  const scroll=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(update);};
  feed.addEventListener('scroll',scroll,{passive:true});const resize=new ResizeObserver(scroll);resize.observe(feed);update();
  return()=>{feed.removeEventListener('scroll',scroll);resize.disconnect();cancelAnimationFrame(frame);};
 },[page]);
 const track=useCallback((kind:'view'|'open',index:number)=>{
  const snapshot=currentPage.current,card=snapshot?.cards[index];if(!snapshot||!card)return;
  void post('/discover/events',{batchId:snapshot.batchId,lessonId:card.lessonId,kind}).catch(()=>{/* La tarjeta sigue disponible si falla esta señal secundaria. */});
 },[]);
 useEffect(()=>{
  stop();if(!page||active>=page.cards.length)return;let timer:ReturnType<typeof setTimeout>|undefined;
  const schedule=()=>{if(timer)clearTimeout(timer);if(document.visibilityState==='visible')timer=setTimeout(()=>track('view',active),2500);};
  schedule();document.addEventListener('visibilitychange',schedule);return()=>{if(timer)clearTimeout(timer);document.removeEventListener('visibilitychange',schedule);};
 },[active,page,track,stop]);
 const scrollTo=useCallback((index:number)=>{const feed=root.current,section=sections.current[index];if(!feed||!section)return;feed.scrollTo({top:feed.scrollTop+section.getBoundingClientRect().top-feed.getBoundingClientRect().top,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.dataset.vision==='nonvisual'?'instant':'smooth'});},[]);
 function move(direction:number){scrollTo(Math.min(page?.cards.length??0,Math.max(0,active+direction)));}
 async function save(id:string){
  setSaving(true);try{const saved=!data?.progress.saved.includes(id);const result=await api<{progress:Progress}>(`/saved/${id}`,{method:'PUT',body:JSON.stringify({saved})});setProgress(result.progress);toast(saved?'Guardado en Mi perfil.':'Descubrimiento quitado de tus guardados.');}catch(e){toast((e as Error).message);}finally{setSaving(false);}
 }
 const cards=page?.cards??[],atEnd=!!page&&active===cards.length;
 return <main className="discover-page"><header className="discover-header"><Brand/><span className="eyebrow-pill">Un tema, una nueva pregunta</span><Link to="/perfil" className="avatar-button" aria-label="Mi perfil"><img src="/assets/0954a9c1fbf4.png" alt=""/></Link></header>
  <div className="discover-layout"><aside className="discover-aside"><span className="eyebrow">Sigue tu curiosidad</span><h1>El mundo<br/>no deja de<br/><em>sorprender.</em></h1><p>Pequeños datos curiosos para mirar el mundo de otra manera. Si una idea te atrapa, prueba un ejercicio relacionado.</p><div className="discover-counter"><span>{atEnd?'✦':String(active+1).padStart(2,'0')}</span><span>{page&&!atEnd?`/ ${String(cards.length).padStart(2,'0')}`:'Para ti'}</span></div><small>Tu actividad da forma a los siguientes descubrimientos.</small></aside>
  <div className="discovery-feed" ref={root} role="region" aria-label="Descubrimientos para ti, desplázate verticalmente" aria-busy={loading} tabIndex={0} onKeyDown={e=>{if(e.target===e.currentTarget&&(e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();move(e.key==='ArrowDown'?1:-1);}}}>
   {!page&&<section className="discovery-slide is-active discovery-placeholder"><Compass size={36}/><h2>{loading?'Buscando tu próxima pregunta…':'Volvamos a conectar.'}</h2>{error&&<><p role="alert">{error}</p><Button onClick={()=>void load()}>Reintentar</Button></>}</section>}
   {cards.map((card,i)=>{const lesson=lessonById(card.lessonId)!,fact=factFor(card.lessonId,page!.batchId);return <section data-index={i} ref={el=>{sections.current[i]=el;}} key={`${page!.batchId}-${lesson.id}`} className={`discovery-slide ${active===i?'is-active':''}`} aria-label={`${i+1} de ${cards.length}: ${fact.title}`}><article className={`discovery-card tone-${lesson.color}`}><div className="discovery-image"><img src={`/assets/${lesson.image}`} alt={lesson.eyebrow} loading={i>1?'lazy':'eager'}/><span className={`tag tone-${lesson.color}`}>{lesson.category}</span></div><div className="discovery-copy"><span className="discovery-reason"><Sparkles size={13} aria-hidden="true"/>{card.label}</span><span className="eyebrow">¿Sabías que…?</span><h2>{fact.title}</h2><p>{fact.body}</p><ReadAloud text={`${fact.title}. ${fact.body}`}/><div className="related-exercises"><span>Ejercicios relacionados</span><div>{fact.related.map(id=><Link key={id} to={`/leccion/${id}`} onClick={()=>track('open',i)}>{lessonById(id)?.title}<ChevronRight size={13}/></Link>)}</div></div><div className="discovery-actions"><span className="discovery-save-label">Una idea para llevar contigo</span><button className={`icon-button ${data?.progress.saved.includes(lesson.id)?'is-saved':''}`} disabled={saving} aria-label={data?.progress.saved.includes(lesson.id)?'Quitar de guardados':'Guardar en mi perfil'} aria-pressed={!!data?.progress.saved.includes(lesson.id)} onClick={()=>void save(lesson.id)}><Bookmark size={20} fill={data?.progress.saved.includes(lesson.id)?'currentColor':'none'}/></button></div><span className="swipe-hint"><ArrowUp size={14}/>Desliza para explorar</span></div></article></section>;})}
   {page&&<section data-index={cards.length} ref={el=>{sections.current[cards.length]=el;}} className={`discovery-slide discovery-end ${atEnd?'is-active':''}`} aria-label="Llegaste al final de esta selección"><div className="discovery-end-card"><span className="discovery-end-spark"><Sparkles size={36}/></span><span className="eyebrow">La curiosidad sigue</span><h2>¿Qué más te gustaría descubrir?</h2><p>Mezclemos nuevas preguntas con ideas que puedes seguir practicando.</p><Button busy={loading} onClick={()=>void load(true)}><RefreshCw size={18}/>Actualizar descubrimientos</Button><small>{page.catalogSize} temas para explorar a tu ritmo. Puedes volver a una idea y verla de otra manera.</small>{error&&<p role="alert">{error}</p>}</div></section>}
  </div>
  {page&&<div className="feed-controls"><button className="icon-button" aria-label="Tema anterior" disabled={active===0} onClick={()=>move(-1)}><ArrowUp/></button><div className="feed-dots">{cards.map((card,i)=><button key={card.lessonId} aria-label={`Ir al tema ${i+1}`} aria-current={active===i?'step':undefined} onClick={()=>scrollTo(i)}/>)}<button aria-label="Ir a actualizar descubrimientos" aria-current={atEnd?'step':undefined} onClick={()=>scrollTo(cards.length)}/></div><button className="icon-button" aria-label={atEnd?'Actualizar descubrimientos':'Tema siguiente'} disabled={loading} onClick={()=>atEnd?void load(true):move(1)}>{atEnd?<RefreshCw/>:<ArrowDown/>}</button></div>}
  </div>
 </main>;
}
