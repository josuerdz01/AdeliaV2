import {loadEnvironment} from './environment';
import {createApplication} from './app';
import {serveFrontend} from './static';
// ADELIA_ENV_FILE permite reutilizar una clave autorizada sin copiarla a este repositorio.
loadEnvironment();
const production=process.env.NODE_ENV==='production';
const {app,server}=createApplication({dbPath:process.env.DATABASE_PATH??'.local/adelia.sqlite',apiKey:process.env.OPENAI_API_KEY,model:process.env.OPENAI_DIAGNOSTIC_MODEL??'gpt-6-luna',tutorModel:process.env.OPENAI_TUTOR_MODEL??'gpt-6-luna',speechModel:process.env.OPENAI_SPEECH_MODEL,speechVoice:process.env.OPENAI_SPEECH_VOICE,secureCookies:production&&process.env.COOKIE_SECURE==='true'});
if(production){serveFrontend(app);}else{const {createServer}=await import('vite');const vite=await createServer({server:{middlewareMode:true,hmr:{server,path:'/__vite_hmr',clientPort:Number(process.env.PORT??4173)}},appType:'spa'});app.use(vite.middlewares);}
const port=Number(process.env.PORT??4173),host=process.env.HOST??(production?'0.0.0.0':'127.0.0.1');server.listen(port,host,()=>console.log(`ADELia V2 · http://${host}:${port}`));
