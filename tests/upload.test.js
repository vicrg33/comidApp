import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, readFileSync, rmSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, sep, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

function fixture(t) {
 const dir=mkdtempSync(resolve(tmpdir(),'comidapp-upload-'));
 t.after(()=>{
   if(!resolve(dir).startsWith(resolve(tmpdir())+sep)||!basename(dir).startsWith('comidapp-upload-'))throw new Error('Directorio temporal inesperado');
   rmSync(dir,{recursive:true,force:true});
 });
 const app=resolve(dir,'app'),remote=resolve(dir,'remote.git'),seed=resolve(dir,'seed');
 mkdirSync(app);mkdirSync(seed);
 const env={...process.env,GIT_CONFIG_GLOBAL:resolve(dir,'empty-gitconfig'),GIT_CONFIG_NOSYSTEM:'1',GIT_TERMINAL_PROMPT:'0'};
 writeFileSync(env.GIT_CONFIG_GLOBAL,'');
 function git(cwd,...args) {
   const result=spawnSync('git',args,{cwd,env,encoding:'utf8'});
   assert.equal(result.status,0,result.stderr);return result.stdout.trim();
 }
 git(dir,'init','--bare','--initial-branch=main',remote);
 git(seed,'init','--initial-branch=main');
 git(seed,'config','user.name','Pruebas');git(seed,'config','user.email','tests@example.invalid');
 mkdirSync(resolve(seed,'data'));writeFileSync(resolve(seed,'README.md'),'# comidApp\n');
 const shared=JSON.stringify({schemaVersion:1,marker:'conservar datos remotos',recipes:{schemaVersion:1,categories:['Otros','Segundo'],recipes:[{id:'sushi',name:'Sushi',minutes:20,servings:2,kcal:500,macros:[20,50,30],categories:['Segundo'],ingredients:[{name:'arroz',quantity:100,unit:'g'}],steps:['Cocer.']}],seedBatches:[]},menu:{schemaVersion:1,defaultPeople:2,weeks:{}}})+'\n';writeFileSync(resolve(seed,'data/shared.json'),shared);
 git(seed,'add','.');git(seed,'commit','-m','Datos remotos existentes');
 const parent=git(seed,'rev-parse','HEAD');git(seed,'push',remote,'main');
 git(app,'init','--initial-branch=main');
 git(app,'config','user.name','Pruebas');git(app,'config','user.email','tests@example.invalid');
 git(app,'remote','add','origin','https://github.com/vicrg33/comidApp.git');
 git(app,'config',`url.${remote.replaceAll('\\','/')}.insteadOf`,'https://github.com/vicrg33/comidApp.git');
 for(const name of ['data','docs','icons','maquetas','scripts','src','tests','.github/workflows'])mkdirSync(resolve(app,name),{recursive:true});
 writeFileSync(resolve(app,'.github/workflows/pages.yml'),'name: Publicar web\n');
 for(const name of ['.gitignore','ESPECIFICACIONES.md','PROMPT_CODEX.md','README.md','index.html','package.json','manifest.webmanifest','sw.js','offline.html','data/README.md']) {
   writeFileSync(resolve(app,name),name==='package.json'?'{"type":"module"}':'Contenido del proyecto\n');
 }
 writeFileSync(resolve(app,'src/app.js'),'export const ejemplo = true;\n');
 copyFileSync(fileURLToPath(new URL('../scripts/subir-github.mjs',import.meta.url)),resolve(app,'scripts/subir-github.mjs'));
 copyFileSync(fileURLToPath(new URL('../scripts/preparar-recipebox.mjs',import.meta.url)),resolve(app,'scripts/preparar-recipebox.mjs'));
 for(const name of ['recipes','shared-state','menu','shopping','github'])copyFileSync(fileURLToPath(new URL(`../src/${name}.js`,import.meta.url)),resolve(app,`src/${name}.js`));
 const run=(...args)=>spawnSync(process.execPath,['scripts/subir-github.mjs',...args],{cwd:app,env,encoding:'utf8'});
 return {app,remote,seed,parent,shared,git,run};
}

test('La subida conserva datos e historial remotos y --comprobar no crea commits locales',t=>{
 const f=fixture(t);
 let result=f.run('--comprobar');assert.equal(result.status,0,result.stderr);
 assert.equal(spawnSync('git',['rev-parse','--verify','HEAD'],{cwd:f.app}).status,128);
 assert.equal(f.git(f.seed,'--git-dir',f.remote,'rev-parse','main'),f.parent);
 result=f.run();assert.equal(result.status,0,result.stderr);
 const uploaded=f.git(f.seed,'--git-dir',f.remote,'rev-parse','main');assert.notEqual(uploaded,f.parent);
 assert.equal(f.git(f.seed,'--git-dir',f.remote,'rev-parse','main^'),f.parent);
 assert.equal(f.git(f.seed,'--git-dir',f.remote,'show','main:data/shared.json'),f.shared.trim());
 assert.equal(readFileSync(resolve(f.app,'data/shared.json'),'utf8'),f.shared);
 assert.match(f.git(f.seed,'--git-dir',f.remote,'show','main:src/app.js'),/ejemplo/);
 assert.match(f.git(f.seed,'--git-dir',f.remote,'show','main:.github/workflows/pages.yml'),/Publicar web/);
 // Simular que la aplicación avanza el remoto mientras el código local queda atrás.
 f.git(f.seed,'fetch',f.remote,'main');f.git(f.seed,'reset','--hard','FETCH_HEAD');
 const advancedData=JSON.parse(f.shared);advancedData.menu.defaultPeople=3;
 writeFileSync(resolve(f.seed,'data/shared.json'),JSON.stringify(advancedData)+'\n');
 f.git(f.seed,'add','data/shared.json');f.git(f.seed,'commit','-m','Cambio desde otro dispositivo');
 f.git(f.seed,'push',f.remote,'main');const advanced=f.git(f.seed,'rev-parse','HEAD');
 result=f.run();assert.equal(result.status,0,result.stderr);
 assert.equal(f.git(f.seed,'--git-dir',f.remote,'rev-parse','main'),advanced);
 assert.equal(JSON.parse(readFileSync(resolve(f.app,'data/shared.json'),'utf8')).menu.defaultPeople,3);
});

test('Un solo comando publica código, edición de recetas y eliminación del publicador antiguo en un commit',t=>{
 const f=fixture(t);assert.equal(f.run().status,0);
 writeFileSync(resolve(f.app,'scripts/publicar-recetario-recipebox.mjs'),'// Antiguo publicador\n');
 assert.equal(f.run().status,0);
 const before=f.git(f.app,'rev-parse','HEAD');
 const shared=JSON.parse(readFileSync(resolve(f.app,'data/shared.json'),'utf8'));
 shared.recipes.recipes[0].kcal=555;
 writeFileSync(resolve(f.app,'data/shared.json'),JSON.stringify(shared)+'\n');
 writeFileSync(resolve(f.app,'src/app.js'),'export const actualizado=true;\n');
 unlinkSync(resolve(f.app,'scripts/publicar-recetario-recipebox.mjs'));
 assert.equal(f.run('--comprobar').status,0);
 assert.equal(f.git(f.app,'rev-parse','HEAD'),before);
 const result=f.run();assert.equal(result.status,0,result.stderr);
 assert.equal(f.git(f.app,'rev-parse','HEAD^'),before);
 const changed=f.git(f.app,'diff-tree','--no-commit-id','--name-only','-r','HEAD').split('\n');
 assert.deepEqual(changed.sort(),['data/shared.json','src/app.js','scripts/publicar-recetario-recipebox.mjs'].sort());
 assert.equal(JSON.parse(f.git(f.seed,'--git-dir',f.remote,'show','main:data/shared.json')).recipes.recipes[0].kcal,555);
 assert.deepEqual(JSON.parse(f.git(f.seed,'--git-dir',f.remote,'show','main:data/shared.json')).menu,JSON.parse(f.shared).menu);
});

test('La subida detiene conflictos de JSON por defecto y --preferir-local conserva el archivo local tras integrar main',t=>{
 const f=fixture(t);assert.equal(f.run().status,0);
 const before=f.git(f.app,'rev-parse','HEAD');
 writeFileSync(resolve(f.app,'data/shared.json'),'{}');
 assert.equal(f.run().status,1);assert.equal(f.git(f.app,'rev-parse','HEAD'),before);
 const local=JSON.parse(f.shared);local.recipes.recipes[0].kcal=777;
 writeFileSync(resolve(f.app,'data/shared.json'),JSON.stringify(local));
 const remote=JSON.parse(f.shared);remote.menu.defaultPeople=4;
 remote.recipes.recipes[0].kcal=888;
 f.git(f.seed,'fetch',f.remote,'main');f.git(f.seed,'reset','--hard','FETCH_HEAD');
 writeFileSync(resolve(f.seed,'data/shared.json'),JSON.stringify(remote));
 f.git(f.seed,'add','data/shared.json');f.git(f.seed,'commit','-m','Cambio de móvil');f.git(f.seed,'push',f.remote,'main');
 const result=f.run();assert.equal(result.status,1);assert.match(result.stderr,/versiones incompatibles/);
 assert.equal(JSON.parse(readFileSync(resolve(f.app,'data/shared.json'),'utf8')).recipes.recipes[0].kcal,777);
 assert.deepEqual(JSON.parse(f.git(f.seed,'--git-dir',f.remote,'show','main:data/shared.json')),remote);
 assert.equal(f.git(f.app,'rev-parse','HEAD'),before);
 assert.equal(f.git(f.app,'diff','--cached','--name-only'),'');
 const check=f.run('--comprobar','--preferir-local');assert.equal(check.status,0,check.stderr);
 const resultPreferLocal=f.run('--preferir-local');assert.equal(resultPreferLocal.status,0,resultPreferLocal.stderr);
 const published=JSON.parse(f.git(f.seed,'--git-dir',f.remote,'show','main:data/shared.json'));
 assert.equal(published.recipes.recipes[0].kcal,777);
 assert.equal(published.menu.defaultPeople,2);
 assert.equal(JSON.parse(readFileSync(resolve(f.app,'data/shared.json'),'utf8')).menu.defaultPeople,2);
 assert.equal(f.git(f.app,'merge-base','--is-ancestor',before,'HEAD'),'');
});

test('La subida normal combina recetas y purga los campos heredados del menú',t=>{
 const f=fixture(t);
 assert.equal(f.run().status,0);
 f.git(f.app,'config','core.autocrlf','true');
 const before=f.git(f.app,'rev-parse','HEAD');
 const local=JSON.parse(f.shared);
 local.recipes.recipes[0].kcal=650;
 const localText=JSON.stringify(local);
 writeFileSync(resolve(f.app,'data/shared.json'),localText);
 f.git(f.seed,'fetch',f.remote,'main');
 f.git(f.seed,'reset','--hard','FETCH_HEAD');
 const remote=JSON.parse(f.shared);
 remote.menu.defaultPeople=5;
 writeFileSync(resolve(f.seed,'data/shared.json'),JSON.stringify(remote));
 f.git(f.seed,'add','data/shared.json');
 f.git(f.seed,'commit','-m','Menú editado en móvil');
 f.git(f.seed,'push',f.remote,'main');
 const check=f.run('--comprobar');
 assert.equal(check.status,0,check.stderr);
 assert.equal(readFileSync(resolve(f.app,'data/shared.json'),'utf8'),localText);
 assert.equal(f.git(f.app,'rev-parse','HEAD'),before);
 const result=f.run();
 assert.equal(result.status,0,result.stderr);
 const published=JSON.parse(f.git(f.seed,'--git-dir',f.remote,'show','main:data/shared.json'));
 assert.equal(published.recipes.recipes[0].kcal,650);
 assert.equal('defaultPeople' in published.menu,false);
 assert.deepEqual(JSON.parse(readFileSync(resolve(f.app,'data/shared.json'),'utf8')),published);
});

test('La opción de categorías es explícita y una subida normal conserva las recetas editadas',t=>{
 const f=fixture(t);assert.equal(f.run().status,0);
 const original=JSON.parse(f.git(f.seed,'--git-dir',f.remote,'show','main:data/shared.json'));
 assert.deepEqual(original.recipes.recipes[0].categories,['Segundo']);
 const before=f.git(f.app,'rev-parse','HEAD');
 assert.equal(f.run('--categorias','--comprobar').status,0);
 assert.equal(f.git(f.app,'rev-parse','HEAD'),before);
 const result=f.run('--categorias');assert.equal(result.status,0,result.stderr);
 const updated=JSON.parse(f.git(f.seed,'--git-dir',f.remote,'show','main:data/shared.json'));
 assert.deepEqual(updated.recipes.recipes[0].categories,['Arroces','Pescados']);
 assert.equal(updated.recipes.recipes[0].kcal,original.recipes.recipes[0].kcal);
 assert.equal('defaultPeople' in updated.menu,false);
 assert.deepEqual(updated.menu.weeks,original.menu.weeks);
 const after=f.git(f.app,'rev-parse','HEAD');assert.equal(f.run().status,0);
 assert.equal(f.git(f.app,'rev-parse','HEAD'),after);
});

test('La subida rechaza credenciales sin mostrarlas ni modificar el remoto',t=>{
 const f=fixture(t),secret='github_pat_'+'z'.repeat(40);
 writeFileSync(resolve(f.app,'src/app.js'),`const token = '${secret}';`);
 const result=f.run();assert.equal(result.status,1);
 assert.match(result.stderr,/Posible credencial/);
 assert.ok(!`${result.stdout}${result.stderr}`.includes(secret));
 assert.equal(f.git(f.seed,'--git-dir',f.remote,'rev-parse','main'),f.parent);
});
