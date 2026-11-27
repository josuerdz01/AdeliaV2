export type DictationState='starting'|'listening'|'processing'|'idle';
type Callbacks={state:(value:DictationState)=>void;text:(text:string)=>void;error:(message:string,retryable:boolean)=>void};
export function canRecord(){return typeof MediaRecorder!=='undefined'&&!!navigator.mediaDevices?.getUserMedia;}
// La sesión posee tanto el micrófono como la petición: cambiar de pantalla cancela ambos.
export function recordDictation(callbacks:Callbacks,dependencies={getStream:()=>navigator.mediaDevices.getUserMedia({audio:true}),Recorder:MediaRecorder,fetcher:fetch}){
 let active=true,stopping=false,stream:MediaStream|undefined,recorder:MediaRecorder|undefined,timer:ReturnType<typeof setTimeout>|undefined,blob:Blob|undefined;
 const controller=new AbortController(),chunks:Blob[]=[];
 const release=()=>{clearTimeout(timer);const input=stream;stream=undefined;input?.getTracks().forEach(track=>track.stop());};
 const idle=()=>{if(active)callbacks.state('idle');};
 const transcribe=async()=>{
  if(!active||!blob)return;callbacks.state('processing');
  try{const response=await dependencies.fetcher('/api/transcription',{method:'POST',credentials:'same-origin',headers:{'Content-Type':blob.type||'audio/webm'},body:blob,signal:AbortSignal.any([controller.signal,AbortSignal.timeout(40000)])});const data=await response.json().catch(()=>({error:'La conexión se interrumpió. Reintenta con la misma grabación.'}));if(!response.ok)throw new Error(data.error??'No pudimos transcribir el audio.');if(typeof data.text!=='string')throw new Error('No se recibieron palabras.');if(active){callbacks.text(data.text);blob=undefined;}}
  catch(error){if(active){const failure=error as Error;callbacks.error(failure instanceof TypeError||failure.name==='TimeoutError'?'La conexión se interrumpió. Reintenta con la misma grabación.':failure.message,true);}}finally{idle();}
 };
 const stop=()=>{if(!active)return;stopping=true;clearTimeout(timer);if(!recorder){idle();active=false;return;}if(recorder.state==='recording'){callbacks.state('processing');recorder.stop();}};
 const cancel=()=>{active=false;controller.abort();clearTimeout(timer);if(recorder){recorder.ondataavailable=null;recorder.onstop=null;recorder.onerror=null;if(recorder.state!=='inactive')recorder.stop();}release();blob=undefined;};
 callbacks.state('starting');
 void dependencies.getStream().then(input=>{
  stream=input;if(!active||stopping){release();idle();return;}
  const type=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus'].find(type=>dependencies.Recorder.isTypeSupported(type));
  recorder=new dependencies.Recorder(input,type?{mimeType:type}:undefined);
  recorder.ondataavailable=e=>{if(active&&e.data.size)chunks.push(e.data);};
  recorder.onerror=()=>{if(recorder){recorder.onstop=null;if(recorder.state!=='inactive')recorder.stop();}release();if(active){callbacks.error('La grabación se interrumpió. Comprueba tu micrófono y vuelve a intentarlo.',false);idle();}};
  recorder.onstop=()=>{release();if(!active)return;blob=new Blob(chunks,{type:recorder!.mimeType||type||'audio/webm'});if(blob.size<100){callbacks.error('No se grabó audio. Vuelve a intentarlo y habla cerca del micrófono.',false);idle();return;}void transcribe();};
  recorder.start();callbacks.state('listening');timer=setTimeout(stop,60000);
 }).catch(error=>{release();if(active){callbacks.error(error?.name==='NotAllowedError'?'Permite el micrófono en el navegador para dictar. Tu texto se conserva.':error?.name==='NotFoundError'?'No encontramos un micrófono. Conéctalo y vuelve a intentarlo.':'No pudimos abrir el micrófono. Puedes reintentar o escribir tu explicación.',false);idle();}});
 return {stop,cancel,retry:()=>void transcribe()};
}
