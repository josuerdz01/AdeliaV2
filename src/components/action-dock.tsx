import {useLayoutEffect,useState,type ReactNode} from 'react';
export function ActionDock({children,withNavigation=false}:{children:ReactNode;withNavigation?:boolean}){
 const [visible,setVisible]=useState(false);
 useLayoutEffect(()=>{
  const nav=document.querySelector('.main-nav');if(!withNavigation||!nav){setVisible(false);return;}
  const update=()=>{const box=nav.getBoundingClientRect(),style=getComputedStyle(nav);setVisible(box.height>0&&box.bottom>0&&box.top<innerHeight&&style.display!=='none'&&style.visibility!=='hidden');};
  update();const intersection=new IntersectionObserver(update),resize=new ResizeObserver(update),attributes=new MutationObserver(update);intersection.observe(nav);resize.observe(nav);attributes.observe(nav,{attributes:true,attributeFilter:['class','style','hidden']});window.addEventListener('resize',update);
  return()=>{intersection.disconnect();resize.disconnect();attributes.disconnect();window.removeEventListener('resize',update);};
 },[withNavigation]);
 return <aside className={`action-dock ${visible?'with-navigation':'edge-dock'}`} aria-label="Acciones disponibles">{children}</aside>;
}
