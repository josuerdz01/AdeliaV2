import {MorphIcon} from 'morphicons/react';
import type {IconNode} from 'morphicons';
import {Home,Compass,FlaskConical,Dices,UserRound,Circle,CheckCircle2,Sparkles,ScanEye,Lightbulb,LoaderCircle,ArrowRight,ArrowLeft,X,Eye,EyeOff,Wifi,WifiOff,Volume2,VolumeX,ChevronDown,Check} from 'lucide';
const raw={home:Home,compass:Compass,flask:FlaskConical,dices:Dices,user:UserRound,circle:Circle,checkCircle:CheckCircle2,sparkles:Sparkles,scan:ScanEye,lightbulb:Lightbulb,loading:LoaderCircle,arrowRight:ArrowRight,arrowLeft:ArrowLeft,close:X,eye:Eye,eyeOff:EyeOff,wifi:Wifi,wifiOff:WifiOff,volume:Volume2,muted:VolumeX,chevronDown:ChevronDown,check:Check};
export type AnimatedIconName=keyof typeof raw;
// Lucide 0.468 expone una tupla SVG; Morphicons consume sus IconNodes, igual que Water Wiki.
const icons=Object.fromEntries(Object.entries(raw).map(([name,value])=>{const data=value as unknown as unknown[];return [name,(data[0]==='svg'?data[2]:data) as IconNode];})) as Record<AnimatedIconName,IconNode>;
export function AnimatedIcon({name,size=20,className='',strokeWidth=1.8}:{name:AnimatedIconName;size?:number;className?:string;strokeWidth?:number}){return <MorphIcon icon={icons[name]} size={size} strokeWidth={strokeWidth} spring="smooth" reducedMotion="user" className={className} aria-hidden="true"/>;}
