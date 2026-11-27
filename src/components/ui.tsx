import type {ButtonHTMLAttributes,ReactNode} from 'react';
import {UtilityHeader} from './utility-header';
import {Link,useNavigate} from 'react-router-dom';
import {ArrowLeft,ChevronRight,LoaderCircle,Sparkles} from 'lucide-react';
export function Brand({aula=false}:{aula?:boolean}){return <Link className="brand" to={aula?'/aula':'/inicio'} aria-label={aula?'ADELia Aula':'ADELia, inicio'}><img src="/assets/penguin_tutor_avatar.png" alt=""/><span>ADELia{aula&&<small>Aula</small>}</span></Link>;}
export function Button({children,variant='primary',busy=false,className='',...props}:ButtonHTMLAttributes<HTMLButtonElement>&{variant?:'primary'|'secondary'|'ghost'|'mint';busy?:boolean}){return <button {...props} disabled={props.disabled||busy} className={`button button-${variant} ${className}`}>{busy&&<LoaderCircle className="spin" size={19}/>} {children}</button>;}
export function BackHeader({title,to,children}:{title:string;to?:string;children?:ReactNode}){const navigate=useNavigate();return <div className="back-header"><button className="icon-button" aria-label="Volver" onClick={()=>to?navigate(to):navigate(-1)}><ArrowLeft size={22}/></button><span className="eyebrow-pill">{title}</span><div className="header-actions">{children}<UtilityHeader/></div></div>;}
export function MascotNote({children,tone='mint'}:{children:ReactNode;tone?:string}){return <div className={`mascot-note tone-${tone}`}><img src="/assets/penguin_tutor_avatar.png" alt="Guía ADELia"/><div className="header-actions">{children}<UtilityHeader/></div></div>;}
export function SectionTitle({title,subtitle,children}:{title:string;subtitle?:string;children?:ReactNode}){return <div className="section-heading"><div><h2>{title}</h2>{subtitle&&<p>{subtitle}</p>}</div>{children}</div>;}
export function EmptyState({title,children}:{title:string;children:ReactNode}){return <div className="empty-state"><Sparkles size={30}/><h3>{title}</h3><p>{children}</p></div>;}
export function TextLink({to,children}:{to:string;children:ReactNode}){return <Link className="text-link" to={to}>{children}<ChevronRight size={17}/></Link>;}
