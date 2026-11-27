import React from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter,Routes,Route,Navigate,Outlet,useLocation} from 'react-router-dom';
import {LoaderCircle} from 'lucide-react';
import {AppProvider,useApp} from './lib/app-context';
import {UtilityHeader} from './components/utility-header';
import {SpeechProvider} from './lib/speech-context';
import {Brand,Button} from './components/ui';
import {Navigation} from './components/navigation';
import {Welcome,ChooseRole} from './pages/onboarding';
import {GetToKnow} from './pages/get-to-know';
import {Home,Discover,Labs,Roulette} from './pages/explore';
import {ProfilePage} from './pages/profile';
import {LessonPage} from './pages/lesson';
import {ClassroomPage,ProjectionController,ProjectionScreen} from './pages/classroom';
import './tokens.css';
import './styles.css';
import './accessibility.css';
import './discovery.css';
import './presentation.css';
function Root(){const {data,loading,error,refresh}=useApp();if(loading)return <div className="app-loading"><Brand/><LoaderCircle className="spin"/><p>Preparando un pequeño descubrimiento…</p></div>;if(error)return <div className="app-loading"><Brand/><h1>Volvamos a conectar.</h1><p>{error}</p><Button onClick={()=>void refresh()}>Reintentar</Button></div>;return <Navigate to={data?.profile.onboarded?'/inicio':'/bienvenida'} replace/>;}
function RouteScroll(){const {pathname}=useLocation();React.useLayoutEffect(()=>{window.scrollTo({top:0,behavior:'instant'});requestAnimationFrame(()=>{const main=document.querySelector('main');if(main){main.id='main-content';main.tabIndex=-1;}});},[pathname]);return null;}
function Shell(){return <div className="app-shell"><Outlet/><Navigation/></div>;}
function App(){const {loading,error,refresh}=useApp();const location=useLocation();React.useEffect(()=>{const main=document.querySelector('main');if(main){main.id='main-content';main.tabIndex=-1;}},[loading,location.pathname]);if(loading)return <div className="app-loading"><Brand/><LoaderCircle className="spin"/></div>;if(error)return <div className="app-loading"><Brand/><p>{error}</p><Button onClick={()=>void refresh()}>Reintentar</Button></div>;return <Routes><Route path="/" element={<Root/>}/><Route path="/bienvenida" element={<Welcome/>}/><Route path="/elige-perfil" element={<ChooseRole/>}/><Route path="/conocernos" element={<GetToKnow/>}/><Route element={<Shell/>}><Route path="/inicio" element={<Home/>}/><Route path="/descubre" element={<Discover/>}/><Route path="/laboratorios" element={<Labs/>}/><Route path="/ruleta" element={<Roulette/>}/><Route path="/perfil" element={<ProfilePage/>}/><Route path="/leccion/:id" element={<LessonPage/>}/></Route><Route path="/aula" element={<ClassroomPage/>}/><Route path="/aula/control/:code" element={<ProjectionController/>}/><Route path="/proyeccion/:code" element={<ProjectionScreen/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes>;}
createRoot(document.getElementById('root')!).render(<React.StrictMode><BrowserRouter><RouteScroll/><AppProvider><SpeechProvider><a className="skip-link" href="#main-content">Saltar al contenido</a><UtilityHeader/><App/></SpeechProvider></AppProvider></BrowserRouter></React.StrictMode>);
