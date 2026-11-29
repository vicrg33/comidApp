import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeShared, equal, GitHubClient, toBase64, fromBase64, GitHubError, validateConfig } from '../src/github.js';
import { SyncEngine } from '../src/sync.js';
import { emptyShared, validateShared } from '../src/shared-state.js';
import { emptyWeek, planDish } from '../src/menu.js';
import { aggregate } from '../src/shopping.js';
import { validateRecipe } from '../src/recipes.js';
import { readFileSync } from 'node:fs';
const state=()=>({schemaVersion:1,recipes:{schemaVersion:1,categories:['Otros'],recipes:[{id:'a',name:'Arroz'},{id:'b',name:'Pasta'}]},menu:{schemaVersion:1,defaultPeople:2,weeks:{}}});
test('Combina recetas distintas y detecta edición concurrente de la misma receta',()=>{
 const base=state(),local=structuredClone(base),remote=structuredClone(base);local.recipes.recipes[0].name='Arroz local';remote.recipes.recipes[1].name='Pasta remota';
 let merged=mergeShared(base,local,remote);assert.equal(merged.conflicts.length,0);assert.deepEqual(merged.value.recipes.recipes.map(r=>r.name),['Arroz local','Pasta remota']);
 remote.recipes.recipes[0].name='Arroz remoto';merged=mergeShared(base,local,remote);assert.equal(merged.conflicts.length,1);
 const resolved=mergeShared(base,local,remote,{[merged.conflicts[0].id]:'local'});assert.equal(resolved.conflicts.length,0);assert.equal(resolved.value.recipes.recipes[0].name,'Arroz local');
});
test('Borrado frente a edición requiere resolución y nunca resucita silenciosamente',()=>{
 const base=state(),local=structuredClone(base),remote=structuredClone(base);local.recipes.recipes.shift();remote.recipes.recipes[0].name='Nueva versión';const merged=mergeShared(base,local,remote);assert.equal(merged.conflicts.length,1);const resolved=mergeShared(base,local,remote,{[merged.conflicts[0].id]:'local'});assert.equal(resolved.value.recipes.recipes.length,1);
});
test('Las marcas de distintos productos se combinan; borrar lista frente a editarla genera conflicto',()=>{
 const base=state();base.menu.weeks['2026-11-23']={days:[],shopping:{schemaVersion:1,signature:'x',items:[{id:'a',bought:false},{id:'b',bought:false}]}};
 const local=structuredClone(base),remote=structuredClone(base);local.menu.weeks['2026-11-23'].shopping.items[0].bought=true;remote.menu.weeks['2026-11-23'].shopping.items[1].bought=true;
 let merged=mergeShared(base,local,remote);assert.equal(merged.conflicts.length,0);assert.ok(merged.value.menu.weeks['2026-11-23'].shopping.items.every(i=>i.bought));local.menu.weeks['2026-11-23'].shopping=null;merged=mergeShared(base,local,remote);assert.equal(merged.conflicts.length,1);
});
test('Dos cambios en una comida se consideran conflicto, comidas distintas se combinan',()=>{
 const base=state();base.menu.weeks.w={days:Array.from({length:7},()=>({lunch:{notes:''},dinner:{notes:''}}))};
 const local=structuredClone(base),remote=structuredClone(base);local.menu.weeks.w.days[0].lunch.notes='A';remote.menu.weeks.w.days[0].dinner.notes='B';assert.equal(mergeShared(base,local,remote).conflicts.length,0);remote.menu.weeks.w.days[0].lunch.notes='C';assert.equal(mergeShared(base,local,remote).conflicts.length,1);
});
test('Base64 conserva español y rechaza cargas demasiado grandes',()=>{const data={name:'Salmón 🍽',note:'miércoles'};assert.deepEqual(fromBase64(toBase64(data)),data);assert.throws(()=>toBase64({text:'x'.repeat(900001)}));});
const config={owner:'vicrg33',repo:'comidApp',branch:'main'};
const response=(body,status=200,headers={})=>new Response(status===304?null:JSON.stringify(body),{status,headers});
test('El fetch predeterminado conserva el contexto global del navegador',async(t)=>{
 let calls=0;
 t.mock.method(globalThis,'fetch',async function(){
   if(this!==globalThis)throw new TypeError('Illegal invocation');
   calls++;return response({private:false});
 });
 const client=new GitHubClient(config,'test-only');
 await client.verifyRepository();
 assert.equal(calls,2);
});

test('La API envía token solo en cabecera, SHA esperado y conserva ETag',async()=>{
 const calls=[];const client=new GitHubClient(config,'test-only',async(url,options)=>{calls.push({url,options});if(options.method==='PUT')return response({content:{sha:'new'}},201);if(calls.length===2)return response(null,304);return response({type:'file',encoding:'base64',content:toBase64(state()),sha:'old'},200,{etag:'"v1"'});});
 const first=await client.read();await client.read();assert.equal(calls[1].options.headers['If-None-Match'],'"v1"');await client.write(first.value,first.sha);assert.equal(JSON.parse(calls[2].options.body).sha,'old');assert.equal(calls[2].options.headers.Authorization,'Bearer test-only');assert.ok(!calls[2].url.includes('test-only'));assert.ok(!calls[2].options.body.includes('test-only'));
});
test('Token inválido, límites y errores no reflejan respuestas ni secretos',async()=>{
 for(const status of [401,403,429]){const client=new GitHubClient(config,'test-only',async()=>response({message:'test-only'},status));await assert.rejects(client.read(),error=>error instanceof GitHubError&&error.name==='GitHubError'&&!error.message.includes('test-only'));}
 const client=new GitHubClient(config,'test-only',async()=>{throw new Error('test-only');});await assert.rejects(client.read(),error=>!error.message.includes('test-only'));
});
function engineSetup(base,local,remote) {
 let value=structuredClone(local),writes=0,status;
 const client={read:async()=>({value:structuredClone(remote),sha:'r'}),write:async(next)=>{writes++;remote=structuredClone(next);return {value:structuredClone(next),sha:'s'};}};
 const adapter={snapshot:()=>structuredClone(value),validate:()=>{},canApply:()=>true,apply:next=>value=structuredClone(next)};
 const engine=new SyncEngine({client,adapter,base,onStatus:s=>status=s});return {engine,client,adapter,value:()=>value,writes:()=>writes,status:()=>status};
}
test('Altas simultáneas de receta normal y preparada llegan al otro dispositivo y a la compra', async () => {
  const base = JSON.parse(readFileSync(new URL('../data/shared.json', import.meta.url), 'utf8'));
  const first = structuredClone(base), second = structuredClone(base);
  const normal = {id:'test-alta-normal',name:'Tomate de prueba',categories:[base.recipes.categories[0]],
    minutes:5,servings:1,kcal:30,macros:[10,80,10],
    ingredients:[{name:'tomate',quantity:1,unit:'unidades'}],steps:['Cortar el tomate.']};
  const prepared = {...normal,id:'test-alta-preparada',name:'Plato de prueba SIN RECETA',
    minutes:null,isPreparedMeal:true,ingredients:[],steps:[]};
  first.recipes.recipes.push(validateRecipe(normal,first.recipes.categories,first.recipes.recipes));
  second.recipes.recipes.push(validateRecipe(prepared,second.recipes.categories,second.recipes.recipes));
  const writer = engineSetup(base,first,base);
  const reader = engineSetup(base,second,base);
  reader.engine.client = writer.client;
  writer.adapter.validate = reader.adapter.validate = validateShared;
  await writer.engine.run();
  await reader.engine.run();
  await writer.engine.run();
  assert.equal(writer.status().kind,'saved');
  assert.equal(reader.status().kind,'saved');
  assert.equal(writer.writes(),2);
  const result = fromBase64(toBase64(writer.value()));
  assert.deepEqual(result,reader.value());
  assert.deepEqual(result.menu,base.menu);
  assert.deepEqual(result.recipes.recipes.filter(r=>r.id!==normal.id && r.id!==prepared.id),base.recipes.recipes);
  const week = emptyWeek();
  for(const id of [normal.id,prepared.id]) {
    week.days[0].lunch.dishes.push(planDish(result.recipes.recipes.find(r=>r.id===id),2,id));
  }
  assert.deepEqual(aggregate(week).map(({name,quantity,unit})=>({name,quantity,unit})),
    [{name:'tomate',quantity:2,unit:'unidades'}]);
});
test('Sincronización integra cambios ajenos sin commits innecesarios',async()=>{
 const base=state(),remote=structuredClone(base);remote.recipes.recipes[0].name='Remoto';const setup=engineSetup(base,base,remote);await setup.engine.run();assert.equal(setup.writes(),0);assert.equal(setup.value().recipes.recipes[0].name,'Remoto');assert.equal(setup.status().kind,'saved');
});
test('Fallo de guardado mantiene cambios locales y estado de error',async()=>{
 const base=state(),local=structuredClone(base);local.menu.defaultPeople=3;const setup=engineSetup(base,local,base);setup.client.write=async()=>{throw new GitHubError('Fallo de red');};await setup.engine.run();assert.equal(setup.value().menu.defaultPeople,3);assert.equal(setup.engine.base.menu.defaultPeople,2);assert.equal(setup.status().kind,'error');
});
test('409 relee y combina cambios, sin forzar sobrescritura',async()=>{
 const base=state(),local=structuredClone(base),remote=structuredClone(base);local.menu.defaultPeople=3;remote.recipes.recipes[1].name='Cambio remoto';const setup=engineSetup(base,local,base);let writes=0;setup.client.read=async()=>({value:writes?remote:base,sha:writes?'nuevo':'viejo'});setup.client.write=async(value,sha)=>{writes++;if(writes===1)throw new GitHubError('Conflicto',409);assert.equal(sha,'nuevo');assert.equal(value.recipes.recipes[1].name,'Cambio remoto');return {value,sha:'guardado'};};await setup.engine.run();assert.equal(writes,2);assert.equal(setup.status().kind,'saved');
});
test('Conflicto no escribe y cambios nuevos invalidan resoluciones antiguas',async()=>{
 const base=state(),local=structuredClone(base),remote=structuredClone(base);local.menu.defaultPeople=3;remote.menu.defaultPeople=4;const setup=engineSetup(base,local,remote);await setup.engine.run();assert.equal(setup.writes(),0);assert.equal(setup.status().kind,'conflict');const pending=setup.engine.pending;setup.client.read=async()=>({value:{...remote,menu:{...remote.menu,defaultPeople:5}},sha:'otra'});await setup.engine.run({[pending.conflicts[0].id]:'local'});assert.equal(setup.writes(),0);assert.equal(setup.engine.pending.conflicts[0].remote,5);
});
test('No aplica datos encima de formularios abiertos y se detiene al olvidar token',async()=>{
 const setup=engineSetup(state(),state(),state());setup.adapter.canApply=()=>false;await setup.engine.run();assert.equal(setup.status().kind,'pending');setup.engine.stop();assert.equal(setup.client.token,'');assert.equal(setup.writes(),0);assert.ok(equal(setup.value(),state()));
});
test('Cambios locales durante una escritura se conservan y quedan pendientes',async()=>{
 const base=state(),local=structuredClone(base);local.recipes.recipes[0].name='A local';const setup=engineSetup(base,local,base);
 setup.client.write=async(value)=>{const later=structuredClone(local);later.recipes.recipes[1].name='B posterior';setup.adapter.apply(later);return {value,sha:'confirmado'};};
 await setup.engine.run();assert.equal(setup.value().recipes.recipes[1].name,'B posterior');assert.equal(setup.engine.base.recipes.recipes[1].name,'Pasta');assert.equal(setup.status().kind,'pending');
});

test('Editar de nuevo la misma receta durante su guardado no crea conflicto con la escritura propia',async()=>{
 const base=state(),local=structuredClone(base);local.recipes.recipes[0].name='Primera edición';
 const setup=engineSetup(base,local,base);
 setup.client.write=async(value)=>{
   const later=structuredClone(local);later.recipes.recipes[0].name='Segunda edición';setup.adapter.apply(later);
   return {value,sha:'confirmado'};
 };
 await setup.engine.run();
 assert.equal(setup.status().kind,'pending');
 assert.equal(setup.engine.pending,null);
 assert.equal(setup.value().recipes.recipes[0].name,'Segunda edición');
 assert.equal(setup.engine.base.recipes.recipes[0].name,'Primera edición');
});

test('Recibir una nota de otro navegador sin cambios locales no crea conflicto ni escritura',async()=>{
 const base=state();base.menu.weeks.w={days:Array.from({length:7},()=>({lunch:{notes:''},dinner:{notes:''}}))};
 const remote=structuredClone(base);remote.menu.weeks.w.days[0].dinner.notes='Prueba de sincronización';
 const setup=engineSetup(base,base,remote);await setup.engine.run();
 assert.equal(setup.status().kind,'saved');assert.equal(setup.writes(),0);assert.equal(setup.engine.pending,null);
 assert.equal(setup.value().menu.weeks.w.days[0].dinner.notes,'Prueba de sincronización');
});

test('Formulario abierto durante el guardado y reanudación conservan edición propia y cambios remotos',async()=>{
 const base=state(),local=structuredClone(base),remote=structuredClone(base);
 local.recipes.recipes[0].name='Primera edición';remote.recipes.recipes[1].name='Cambio del otro navegador';
 const setup=engineSetup(base,local,remote);let cached;
 setup.engine.onCommit=value=>cached=structuredClone(value);
 setup.client.write=async(value)=>{
   setup.adapter.canApply=()=>false;
   return {value:structuredClone(value),sha:'confirmado'};
 };
 await setup.engine.run();
 assert.equal(setup.status().kind,'pending');assert.equal(cached.recipes.recipes[0].name,'Primera edición');
 const later=setup.value();later.recipes.recipes[0].name='Segunda edición';
 const confirmed=structuredClone(remote);confirmed.recipes.recipes[0].name='Primera edición';
 const resumed=engineSetup(cached,later,confirmed);
 await resumed.engine.run();
 assert.equal(resumed.status().kind,'saved');assert.equal(resumed.engine.pending,null);
 assert.equal(resumed.value().recipes.recipes[0].name,'Segunda edición');
 assert.equal(resumed.value().recipes.recipes[1].name,'Cambio del otro navegador');
 assert.equal(resumed.writes(),1);
});

test('Una nueva edición remota de la misma entidad sigue requiriendo resolver el conflicto',async()=>{
 const base=state(),local=structuredClone(base);local.recipes.recipes[0].name='Edición local';
 const setup=engineSetup(base,local,base);await setup.engine.run();
 const later=setup.value();later.recipes.recipes[0].name='Otra edición local';
 const remote=structuredClone(setup.engine.base);remote.recipes.recipes[0].name='Otra edición remota';
 const resumed=engineSetup(setup.engine.base,later,remote);await resumed.engine.run();
 assert.equal(resumed.status().kind,'conflict');assert.equal(resumed.writes(),0);
 assert.equal(resumed.engine.pending.conflicts[0].local.name,'Otra edición local');
 assert.equal(resumed.engine.pending.conflicts[0].remote.name,'Otra edición remota');
});

test('Dos clientes con esquema completo reciben notas, combinan comidas distintas y resuelven conflictos de edición',async()=>{
 const initial=emptyShared();initial.menu.weeks['2026-11-23']=emptyWeek();
 let remote=structuredClone(initial),revision=1,writes=0;
 const fetcher=async(url,options)=>{
   if(options.method==='PUT') {
     const body=JSON.parse(options.body);
     if(body.sha!==String(revision))return response({},409);
     remote=fromBase64(body.content);validateShared(remote);revision++;writes++;
     return response({content:{sha:String(revision)}},200);
   }
   return response({type:'file',encoding:'base64',content:toBase64(remote),sha:String(revision)});
 };
 function browser() {
   let local=structuredClone(initial),savedBase;
   const adapter={snapshot:()=>structuredClone(local),validate:validateShared,canApply:()=>true,apply:value=>local=structuredClone(value)};
   const engine=new SyncEngine({client:new GitHubClient(config,'test-only',fetcher),adapter,base:structuredClone(initial),onCommit:value=>savedBase=structuredClone(value)});
   engine.lastWrite=-Infinity;
   return {engine,read:()=>local,base:()=>savedBase};
 }
 const first=browser(),second=browser();
 const meal=b=>b.read().menu.weeks['2026-11-23'].days[6].lunch;
 meal(first).notes='Prueba';await first.engine.run();await second.engine.run();
 assert.equal(meal(second).notes,'Prueba');assert.equal(second.engine.pending,null);assert.equal(writes,1);
 meal(first).notes='Prueba de sinc';await first.engine.run();await second.engine.run();
 assert.equal(meal(second).notes,'Prueba de sinc');assert.equal(second.engine.pending,null);assert.equal(writes,2);
 first.read().menu.weeks['2026-11-23'].days[0].dinner.notes='Cambio independiente';
 meal(second).notes='Cambio en otra comida';
 await first.engine.run();await second.engine.run();await first.engine.run();
 assert.ok(equal(first.read(),second.read()));
 assert.equal(first.read().menu.weeks['2026-11-23'].days[0].dinner.notes,'Cambio independiente');
 assert.equal(meal(first).notes,'Cambio en otra comida');
 meal(first).notes='Conflicto A';meal(second).notes='Conflicto B';
 await first.engine.run();const beforeConflict=writes;await second.engine.run();
 assert.equal(writes,beforeConflict);assert.equal(second.engine.pending.conflicts.length,1);
 await second.engine.run({[second.engine.pending.conflicts[0].id]:'local'});
 await first.engine.run();
 assert.equal(meal(first).notes,'Conflicto B');assert.equal(first.engine.pending,null);
 assert.ok(equal(first.read(),second.read()));assert.ok(equal(second.base(),remote));
});
test('Respeta la espera por límites y errores locales no se convierten en guardados',async()=>{
 const setup=engineSetup(state(),state(),state());let reads=0;setup.client.read=async()=>{reads++;throw new GitHubError('Límite',429,Date.now()+60000);};await setup.engine.run();await setup.engine.run();assert.equal(reads,1);assert.equal(setup.status().kind,'error');
 setup.engine.retryAt=0;setup.adapter.canApply=()=>{throw new Error('Datos locales corruptos');};await setup.engine.run();assert.equal(reads,1);assert.equal(setup.status().kind,'error');
});
test('Rechaza configuraciones que no identifican un repositorio concreto',()=>{assert.throws(()=>validateConfig({branch:'main'}));assert.throws(()=>validateConfig({owner:'https://github.com/vicrg33',repo:'comidApp',branch:'main'}));});
