import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';

test('La vista bajo /comidApp/ sirve PWA con sus tipos y mantiene bloqueadas las rutas privadas',async t=>{
  const child=spawn(process.execPath,['scripts/dev.mjs'],{cwd:new URL('../',import.meta.url),env:{...process.env,PORT:'0',BASE_PATH:'/comidApp/'},stdio:['ignore','pipe','pipe']});
  t.after(async()=>{if(child.exitCode===null){const stopped=once(child,'exit');child.kill();await stopped;}});
  const base=await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('No arrancó la vista de prueba')),5000);
    child.once('error',error=>{clearTimeout(timer);reject(error);});
    child.once('exit',code=>{clearTimeout(timer);reject(Error(`La vista terminó antes de arrancar: ${code}`));});
    child.stdout.on('data',chunk=>{const url=String(chunk).match(/http:\/\/127\.0\.0\.1:\d+\/comidApp\//)?.[0];if(url){clearTimeout(timer);resolve(url);}});
  });
  for(const [path,type] of [['','text/html'],['manifest.webmanifest','application/manifest+json'],['sw.js','text/javascript'],['src/pwa.js','text/javascript'],['offline.html','text/html'],['icons/icon-192.png','image/png']]) {
    const response=await fetch(new URL(path,base));assert.equal(response.status,200,path);
    assert.ok(response.headers.get('content-type').startsWith(type),path);
    assert.equal(response.headers.get('cache-control'),'no-store');
  }
  assert.equal((await fetch(new URL('.git/config',base))).status,403);
  assert.equal((await fetch(new URL('/',base))).status,404);
  const redirect=await fetch(base.slice(0,-1),{redirect:'manual'});assert.equal(redirect.status,308);assert.equal(redirect.headers.get('location'),'/comidApp/');
});
