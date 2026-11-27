import {useEffect,useId} from 'react';
import {useSpeech} from '../lib/speech-context';
// El contenido registra su lectura; el único control visible está en el encabezado.
export function ReadAloud({text,label='Escuchar esta sección'}:{text:string;label?:string;className?:string}){const id=useId(),{enabled,register}=useSpeech();useEffect(()=>{if(enabled)return register(id,{text,label});},[enabled,id,text,label,register]);return enabled?<span hidden data-speech-id={id}/>:null;}
