import type {ReactNode} from 'react';
export function ActionDock({children,withNavigation=false}:{children:ReactNode;withNavigation?:boolean}){return <aside className={`action-dock ${withNavigation?'with-navigation':''}`} aria-label="Acciones disponibles">{children}</aside>;}
