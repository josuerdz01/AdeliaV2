import {existsSync,readFileSync} from 'node:fs';

const sharedSettings=new Set(['OPENAI_API_KEY','OPENAI_DIAGNOSTIC_MODEL','OPENAI_TUTOR_MODEL','OPENAI_SPEECH_MODEL','OPENAI_SPEECH_VOICE']);
export function loadEnvironment(env:NodeJS.ProcessEnv=process.env,directory='.'){
 function read(file:string,shared=false){
  if(!existsSync(file))return;
  for(const line of readFileSync(file,'utf8').split('\n')){
   const match=line.match(/^\s*(?:export\s+)?([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
   if(match&&(!shared||sharedSettings.has(match[1]))&&!env[match[1]])env[match[1]]=match[2].replace(/^(['"])(.*)\1$/,'$2');
  }
 }
 const external=env.ADELIA_ENV_FILE;
 if(external)read(external,true);
 read(`${directory}/.env.local`);read(`${directory}/.env`);
 // Una referencia local puede apuntar a la configuración autorizada anterior.
 // Solo se comparten ajustes de OpenAI; el puerto y la base siguen siendo de esta app.
 if(!external&&env.ADELIA_ENV_FILE)read(env.ADELIA_ENV_FILE,true);
}
