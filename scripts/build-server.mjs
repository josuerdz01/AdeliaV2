import {build} from 'esbuild';
await build({entryPoints:['server/index.ts'],outfile:'dist/server/index.js',platform:'node',format:'esm',bundle:true,packages:'external',target:'node22',sourcemap:true});
