import {useLayoutEffect,useRef} from 'react';
import {Link,useLocation} from 'react-router-dom';
import {AnimatedIcon} from './animated-icon';
import type {AnimatedIconName} from './animated-icon';
const ITEMS=[{to:'/inicio',label:'Inicio',name:'home'},{to:'/descubre',label:'Descubre',name:'compass'},{to:'/laboratorios',label:'Labs',name:'flask'},{to:'/ruleta',label:'Ruleta',name:'dices'},{to:'/perfil',label:'Mi perfil',name:'user'}];
export function Navigation(){
 const {pathname}=useLocation();const index=pathname.startsWith('/leccion')?2:Math.max(0,ITEMS.findIndex(i=>pathname.startsWith(i.to)));const pill=useRef<HTMLSpanElement>(null),previous=useRef(index),animation=useRef<Animation|null>(null);
 useLayoutEffect(()=>{const el=pill.current;if(!el||previous.current===index)return;const direction=index>previous.current?1:-1;const from=animation.current?.playState==='running'?getComputedStyle(el).transform:`translateX(${previous.current*100}%)`;animation.current?.cancel();if(!matchMedia('(prefers-reduced-motion:reduce)').matches)animation.current=el.animate([{transform:from},{transform:`translateX(${index*100+direction*10}%)`,offset:.68},{transform:`translateX(${index*100-direction*2}%)`,offset:.86},{transform:`translateX(${index*100}%)`}],{duration:600,easing:'cubic-bezier(.2,.65,.3,1)'});previous.current=index;},[index]);
 useLayoutEffect(()=>()=>animation.current?.cancel(),[]);
 return <nav className="main-nav" aria-label="Navegación principal"><span ref={pill} className="nav-pill" aria-hidden="true" style={{transform:`translateX(${index*100}%)`}}/>{ITEMS.map(({to,label,name},i)=><Link key={to} to={to} aria-current={i===index?'page':undefined}><AnimatedIcon name={name as AnimatedIconName} size={22} className={i===index?'nav-icon-active':''}/><span>{label}</span></Link>)}</nav>;
}
