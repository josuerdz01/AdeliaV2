import {useState} from 'react';
import {Link} from 'react-router-dom';
import {Bookmark,Check,ChevronRight} from 'lucide-react';
import {useApp} from '../lib/app-context';
import {lessonById} from '../../shared/content';
import {factById} from '../../shared/facts';
import {EmptyState,TextLink} from './ui';

export function ProfileLibrary(){
 const {data}=useApp();const [tab,setTab]=useState<'Completadas'|'Guardados'>('Completadas');
 const progress=data?.progress,ids=tab==='Completadas'?progress?.completed??[]:progress?.saved??[];
 return <div className="profile-library"><div className="profile-tabs library-tabs" role="group" aria-label="Contenido de mi biblioteca">{(['Completadas','Guardados'] as const).map(t=><button key={t} aria-pressed={tab===t} onClick={()=>setTab(t)}>{t==='Completadas'?<Check size={17}/>:<Bookmark size={17}/>} {t}<span>{t==='Completadas'?progress?.completed.length??0:progress?.saved.length??0}</span></button>)}</div><div className="library-list">{ids.length?ids.map(id=>{
  const fact=factById(id);
  if(fact)return <Link className="library-item" key={id} to={`/descubre?item=${encodeURIComponent(id)}`}><img src={`/assets/${fact.image}`} alt=""/><div><span className="eyebrow">{fact.category} · Curiosidad</span><h3>{fact.title}</h3><small>Volver a descubrir</small></div><ChevronRight size={20}/></Link>;
  const lesson=lessonById(id);
  return lesson?<Link className="library-item" key={id} to={`/leccion/${id}`}><img src={`/assets/${lesson.image}`} alt=""/><div><span className="eyebrow">{lesson.category}</span><h3>{lesson.title}</h3><small>{tab==='Completadas'?'Reto y avance registrados':'Listo para volver a explorar'}</small></div><ChevronRight size={20}/></Link>:null;
 }):<EmptyState title={tab==='Completadas'?'Aquí vivirán tus descubrimientos.':'Una idea para volver después.'}>{tab==='Completadas'?'Resuelve una lección y comparte cómo pensaste. Cada paso irá formando tu mapa de aprendizaje.':'Guarda los temas que te den curiosidad desde Descubre. Los encontrarás aquí.'}<br/><TextLink to="/descubre">Explorar descubrimientos</TextLink></EmptyState>}</div></div>;
}
