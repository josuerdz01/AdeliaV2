export type RecognitionResult={isFinal:boolean;0:{transcript:string}};
export type RecognitionResults={length:number;[index:number]:RecognitionResult};
export interface BrowserRecognition{
 lang:string;continuous:boolean;interimResults:boolean;
 onstart:(()=>void)|null;onend:(()=>void)|null;
 onresult:((event:{results:RecognitionResults})=>void)|null;
 onerror:((event:{error:string})=>void)|null;
 start():void;stop():void;abort():void;
}
export function recognitionConstructor(): (new()=>BrowserRecognition)|undefined{
 const browser=window as Window&{SpeechRecognition?:new()=>BrowserRecognition;webkitSpeechRecognition?:new()=>BrowserRecognition};
 return browser.SpeechRecognition??browser.webkitSpeechRecognition;
}
// Cada evento incluye el historial completo: reconstruir desde la base evita duplicar frases.
export function dictatedText(base:string,results:RecognitionResults,maxLength:number,includeInterim=false){
 const final:string[]=[];for(let i=0;i<results.length;i++)if(includeInterim||results[i].isFinal)final.push(results[i][0].transcript.trim());
 return [base.trimEnd(),...final].filter(Boolean).join(' ').slice(0,maxLength);
}
export function spokenText(text:string){return text.replace(/(\d+)\/(\d+)/g,'$1 sobre $2').replace(/→/g,', después, ').replace(/·/g,', ');}
