export class TranscriptionError extends Error{constructor(message:string,public status=502){super(message);}}
export const audioFormats:Record<string,string>={'audio/webm':'webm','audio/mp4':'mp4','audio/ogg':'ogg','audio/wav':'wav','audio/x-wav':'wav','audio/mpeg':'mp3'};
export async function transcribeAudio(audio:Buffer,type:string,key:string,{fetcher=fetch,signal}:{fetcher?:typeof fetch;signal?:AbortSignal}={}){
 const extension=audioFormats[type];if(!extension||audio.length<100)throw new TranscriptionError('La grabación está vacía o no tiene un formato compatible.',400);
 const form=new FormData();form.append('model','gpt-transcribe');form.append('languages[]','es');form.append('file',new Blob([new Uint8Array(audio)],{type}),`explicacion.${extension}`);
 let response:Response;
 try{response=await fetcher('https://api.openai.com/v1/audio/transcriptions',{method:'POST',headers:{Authorization:`Bearer ${key}`},body:form,signal:signal?AbortSignal.any([signal,AbortSignal.timeout(30000)]):AbortSignal.timeout(30000)});}catch{throw new TranscriptionError('No pudimos conectar con el dictado. Puedes reintentar con la misma grabación.');}
 if(!response.ok)throw new TranscriptionError(response.status===429?'El dictado necesita una pausa breve. Reintenta en unos momentos.':'No pudimos transcribir el audio. Puedes volver a intentarlo.',response.status===429?429:502);
 const result=await response.json().catch(()=>null) as {text?:unknown}|null;
 if(typeof result?.text!=='string'||!result.text.trim())throw new TranscriptionError('No se detectaron palabras. Acerca el micrófono y vuelve a grabar.',422);
 return result.text.trim().slice(0,1500);
}
