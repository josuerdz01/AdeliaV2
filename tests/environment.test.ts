import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {loadEnvironment} from '../server/environment';

test('una referencia local carga OpenAI sin cambiar el puerto ni la base de la app',()=>{
 const directory=mkdtempSync(join(tmpdir(),'adelia-env-'));
 try{
  const shared=join(directory,'previous.env');
  writeFileSync(shared,'OPENAI_API_KEY=test-key\nOPENAI_TUTOR_MODEL=test-model\nPORT=9999\nDATABASE_PATH=other.sqlite\n');
  writeFileSync(join(directory,'.env.local'),`ADELIA_ENV_FILE="${shared}"\nPORT=4173\nDATABASE_PATH=adelia.sqlite\n`);
  const env:NodeJS.ProcessEnv={};loadEnvironment(env,directory);
  assert.equal(env.OPENAI_API_KEY,'test-key');assert.equal(env.OPENAI_TUTOR_MODEL,'test-model');
  assert.equal(env.PORT,'4173');assert.equal(env.DATABASE_PATH,'adelia.sqlite');
  const existing:NodeJS.ProcessEnv={OPENAI_API_KEY:'existing-key'};loadEnvironment(existing,directory);
  assert.equal(existing.OPENAI_API_KEY,'existing-key');
 }finally{rmSync(directory,{recursive:true,force:true});}
});
