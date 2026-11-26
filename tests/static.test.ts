import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import type {AddressInfo} from 'node:net';
import {createApplication} from '../server/app';
import {serveFrontend} from '../server/static';

test('los archivos de producción incluyen el cuerpo aun con validadores antiguos y el HTML no se almacena',async()=>{
 const directory=mkdtempSync(join(tmpdir(),'adelia-static-'));
 writeFileSync(join(directory,'app.js'),'console.log("ADELia");');writeFileSync(join(directory,'index.html'),'<!doctype html><div id="root">ADELia</div>');
 const f=createApplication({dbPath:':memory:'});serveFrontend(f.app,directory);await new Promise<void>(r=>f.server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${(f.server.address() as AddressInfo).port}`;
 try{
  const validators:Record<string,string>[]=[{},{'If-Modified-Since':'Wed, 01 Jan 2031 00:00:00 GMT'},{'If-None-Match':'W/"old-release"'}];
  for(const headers of validators){
   const response=await fetch(base+'/app.js',{headers});assert.equal(response.status,200);assert.equal(await response.text(),'console.log("ADELia");');assert.equal(response.headers.get('etag'),null);assert.equal(response.headers.get('last-modified'),null);
  }
  const html=await fetch(base+'/descubre');assert.equal(html.status,200);assert.equal(html.headers.get('cache-control'),'no-store');assert.equal(html.headers.get('etag'),null);assert.match(await html.text(),/ADELia/);
 }finally{await f.close();rmSync(directory,{recursive:true,force:true});}
});
