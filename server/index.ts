import {existsSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import express from 'express';
import {createApplication} from './app';
// ADELIA_ENV_FILE permite reutilizar una clave autorizada sin copiarla a este repositorio.
for(const file of [process.env.ADELIA_ENV_FILE,'.env.local','.env'].filter(Boolean) as string[]){if(existsSync(file)){for(const line of readFileSync(file,'utf8').split('\n')){const m=line.match(/^\s*(?:export\s+)?([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);if(m&&!process.env[m[1]])process.env[m[1]]=m[2].replace(/^(['"])(.*)\1$/,'$2');}}}
const production=process.env.NODE_ENV==='production';
const {app,server}=createApplication({dbPath:process.env.DATABASE_PATH??'.local/adelia.sqlite',apiKey:process.env.OPENAI_API_KEY,model:process.env.OPENAI_MODEL??'gpt-4.1-mini',speechModel:process.env.OPENAI_SPEECH_MODEL,speechVoice:process.env.OPENAI_SPEECH_VOICE,secureCookies:production&&process.env.COOKIE_SECURE==='true'});
if(production){app.use(express.static(resolve('dist/client'),{maxAge:'1h',index:false}));app.get('*',(_req,res)=>res.sendFile(resolve('dist/client/index.html')));}else{const {createServer}=await import('vite');const vite=await createServer({server:{middlewareMode:true,hmr:{server,path:'/__vite_hmr',clientPort:Number(process.env.PORT??4173)}},appType:'spa'});app.use(vite.middlewares);}
const port=Number(process.env.PORT??4173),host=process.env.HOST??(production?'0.0.0.0':'127.0.0.1');server.listen(port,host,()=>console.log(`ADELia V2 · http://${host}:${port}`));
