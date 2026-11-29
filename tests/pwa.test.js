import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createPwa } from '../src/pwa.js';

class Events {
  listeners=new Map();
  addEventListener(type,fn){if(!this.listeners.has(type))this.listeners.set(type,[]);this.listeners.get(type).push(fn);}
  emit(type,event={}){for(const fn of this.listeners.get(type)||[])fn(event);}
}
function setup({waiting=false,editable=false,controller=true,secure=true}={}) {
  const host=new Events(),doc=new Events(),serviceWorker=new Events(),worker=new Events(),registration=new Events();
  const nodes=Object.fromEntries(['install','message','update-banner','update-message'].map(key=>[key,{}]));
  let reloads=0,posted=[],registerArgs,dialog,canReload=!editable;
  host.isSecureContext=secure;host.matchMedia=()=>({matches:false});host.location={reload:()=>reloads++};
  doc.hidden=false;doc.querySelectorAll=selector=>nodes[selector.slice(10,-1)]?[nodes[selector.slice(10,-1)]]:[];
  worker.postMessage=value=>posted.push(value);
  registration.waiting=waiting?worker:null;registration.update=async()=>{};
  serviceWorker.controller=controller?{}:null;
  serviceWorker.register=async(...args)=>{registerArgs=args;return registration;};
  const nav={serviceWorker,onLine:true};
  const pwa=createPwa({host,doc,nav,appUrl:new URL('https://example.test/comidApp/'),canReload:()=>canReload,openDialog:(...args)=>dialog=args});
  const click=name=>doc.emit('click',{target:{closest:()=>({hasAttribute:key=>key===`data-pwa-${name}`})}});
  return {pwa,host,doc,nav,nodes,registration,worker,click,posted,reloads:()=>reloads,args:()=>registerArgs,dialog:()=>dialog,allowReload:value=>canReload=value};
}
test('El manifiesto y sus iconos funcionan en raíz y subdirectorio',()=>{
  const manifest=JSON.parse(readFileSync(new URL('../manifest.webmanifest',import.meta.url),'utf8'));
  for(const base of ['https://example.test/','https://example.test/comidApp/']) {
    assert.equal(new URL(manifest.scope,base).href,base);
    assert.equal(new URL(manifest.start_url,base).href,base);
    // Sin id explícito, la identidad utiliza start_url y conserva el subdirectorio.
    assert.equal(manifest.id,undefined);
    for(const icon of manifest.icons)assert.ok(new URL(icon.src,base).href.startsWith(base));
  }
  for(const icon of manifest.icons) {
    const png=readFileSync(new URL(`../${icon.src}`,import.meta.url));
    assert.equal(png.subarray(1,4).toString(),'PNG');
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`,icon.sizes);
  }
  assert.ok(manifest.icons.some(icon=>icon.purpose==='maskable'));
});
test('Registro con scope propio y actualización que espera a terminar el formulario',async()=>{
  const s=setup({waiting:true,editable:true});await s.pwa.start();
  assert.deepEqual(s.args(),['https://example.test/comidApp/sw.js',{scope:'https://example.test/comidApp/',updateViaCache:'none'}]);
  s.click('update');assert.equal(s.posted.length,0);assert.equal(s.reloads(),0);
  s.allowReload(true);s.click('update');assert.deepEqual(s.posted,[{type:'ACTIVATE_UPDATE'}]);
  s.nav.serviceWorker.emit('controllerchange');assert.equal(s.reloads(),1);
});
test('La activación desde otra pestaña y la apertura tardía de un formulario no fuerzan recarga',async()=>{
  const s=setup({waiting:true});await s.pwa.start();
  s.nav.serviceWorker.emit('controllerchange');assert.equal(s.reloads(),0);
  s.click('update');s.allowReload(false);s.nav.serviceWorker.emit('controllerchange');assert.equal(s.reloads(),0);
  s.registration.waiting=null;s.allowReload(true);s.click('update');assert.equal(s.reloads(),1);
});
test('La instalación solo se solicita al pulsar y no se afirma instalada antes de su confirmación',async()=>{
  const s=setup();let prompts=0,prevented=false;
  s.host.emit('beforeinstallprompt',{preventDefault:()=>prevented=true,prompt:async()=>prompts++,userChoice:Promise.resolve({outcome:'accepted'})});
  assert.ok(prevented);assert.equal(prompts,0);
  s.click('install');await new Promise(setImmediate);assert.equal(prompts,1);
  assert.ok(!s.pwa.settingsMarkup().includes('Aplicación instalada'));
  s.host.emit('appinstalled');assert.ok(s.pwa.settingsMarkup().includes('Aplicación instalada'));
});
test('Sin oferta de instalación hay instrucciones, y un fallo de registro no afecta a los datos',async()=>{
  const s=setup({secure:false});await s.pwa.start();s.click('install');
  assert.equal(s.dialog()[0],'Instalar Nuestro menú');assert.equal(s.args(),undefined);
  const failed=setup();failed.nav.serviceWorker.register=async()=>{throw Error('secreto-de-prueba');};await failed.pwa.start();
  assert.match(failed.pwa.settingsMarkup(),/No se pudo preparar/);
  assert.ok(!failed.pwa.settingsMarkup().includes('secreto-de-prueba'));
});

function serviceWorker() {
  const listeners=new Map(),puts=[],deleted=[],requests=[];
  let offline=false;
  const self={registration:{scope:'https://example.test/comidApp/'},clients:{claim:async()=>{}},skipWaiting:async()=>{},addEventListener:(type,fn)=>listeners.set(type,fn)};
  const cache={put:async(url,response)=>puts.push(url),match:async()=>new Response('Aviso sin conexión')};
  const caches={open:async()=>cache,keys:async()=>['otra-app','nuestro-menu-offline:/otra/:v0','nuestro-menu-offline:/comidApp/:v0','nuestro-menu-offline:/comidApp/:v1','nuestro-menu-offline:/comidApp/:v2','nuestro-menu-offline:/comidApp/:v3','nuestro-menu-offline:/comidApp/:v4','nuestro-menu-offline:/comidApp/:v5'],delete:async key=>deleted.push(key)};
  const fetch=async(request,options)=>{requests.push({request,options});if(offline)throw Error('Red caída');return new Response('Red actual');};
  vm.runInNewContext(readFileSync(new URL('../sw.js',import.meta.url),'utf8'),{self,caches,fetch,URL,Response});
  function navigation(url='https://example.test/comidApp/',extras={}) {
    let response;
    listeners.get('fetch')({request:{method:'GET',url,mode:'navigate',headers:new Headers(),...extras},respondWith:value=>response=value});
    return response;
  }
  async function lifecycle(name) {let done;listeners.get(name)({waitUntil:promise=>done=promise});await done;}
  return {navigation,lifecycle,puts,deleted,requests,goOffline:()=>offline=true};
}
test('El worker almacena solo el aviso y limpia únicamente sus cachés antiguas del mismo scope',async()=>{
  const s=serviceWorker();await s.lifecycle('install');await s.lifecycle('activate');
  assert.deepEqual(s.puts,['https://example.test/comidApp/offline.html']);
  assert.deepEqual(s.deleted,['nuestro-menu-offline:/comidApp/:v0','nuestro-menu-offline:/comidApp/:v1','nuestro-menu-offline:/comidApp/:v2','nuestro-menu-offline:/comidApp/:v3','nuestro-menu-offline:/comidApp/:v4']);
});
test('El worker no interviene en JSON, escrituras, peticiones autenticadas ni otros orígenes',()=>{
  const s=serviceWorker();
  assert.equal(s.navigation('https://api.github.com/repos/vicrg33/comidApp/contents/data/shared.json'),undefined);
  assert.equal(s.navigation('https://example.test/comidApp/data/shared.json'),undefined);
  assert.equal(s.navigation(undefined,{method:'PUT'}),undefined);
  assert.equal(s.navigation(undefined,{headers:new Headers({Authorization:'Bearer prueba'})}),undefined);
  assert.equal(s.navigation('https://example.test/otra/'),undefined);
  assert.equal(s.requests.length,0);
});
test('Las navegaciones piden red sin caché y sin red ofrecen solo el aviso',async()=>{
  const s=serviceWorker();assert.equal(await (await s.navigation()).text(),'Red actual');
  assert.equal(s.requests[0].options.cache,'no-store');
  s.goOffline();assert.equal(await (await s.navigation()).text(),'Aviso sin conexión');
  assert.equal(s.puts.length,0);
});
