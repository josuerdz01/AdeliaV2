import express from 'express';
import type {Express} from 'express';
import {resolve} from 'node:path';

export function serveFrontend(app:Express,directory=resolve('dist/client')){
 // El proxy de producción almacenó respuestas 304 y las sirvió a clientes
 // sin copia local. Sin validadores, el origen entrega siempre el archivo.
 app.use(express.static(directory,{maxAge:'1h',index:false,etag:false,lastModified:false}));
 app.get('*',(_req,res)=>{
  res.setHeader('Cache-Control','no-store');
  res.sendFile(resolve(directory,'index.html'),{etag:false,lastModified:false,cacheControl:false});
 });
}
