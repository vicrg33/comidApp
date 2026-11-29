import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, readFileSync, rmSync } from 'node:fs';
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
 const shared='{"marker":"conservar datos remotos"}\n';writeFileSync(resolve(seed,'data/shared.json'),shared);
 git(seed,'add','.');git(seed,'commit','-m','Datos remotos existentes');
 const parent=git(seed,'rev-parse','HEAD');git(seed,'push',remote,'main');
 git(app,'init','--initial-branch=main');
 git(app,'config','user.name','Pruebas');git(app,'config','user.email','tests@example.invalid');
 git(app,'remote','add','origin','https://github.com/vicrg33/comidApp.git');
 git(app,'config',`url.${remote.replaceAll('\\','/')}.insteadOf`,'https://github.com/vicrg33/comidApp.git');
 for(const name of ['data','docs','icons','maquetas','scripts','src','tests','.github/workflows'])mkdirSync(resolve(app,name),{recursive:true});
 writeFileSync(resolve(app,'.github/workflows/pages.yml'),'name: Publicar web\n');
 for(const name of ['.gitignore','ESPECIFICACIONES.md','PROMPT_CODEX.md','README.md','index.html','package.json','manifest.webmanifest','sw.js','offline.html','data/README.md']) {
   writeFileSync(resolve(app,name),name==='package.json'?'{}':'Contenido del proyecto\n');
 }
 writeFileSync(resolve(app,'src/app.js'),'export const ejemplo = true;\n');
 copyFileSync(fileURLToPath(new URL('../scripts/subir-github.mjs',import.meta.url)),resolve(app,'scripts/subir-github.mjs'));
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
 writeFileSync(resolve(f.seed,'data/shared.json'),'Nueva versión compartida\n');
 f.git(f.seed,'add','data/shared.json');f.git(f.seed,'commit','-m','Cambio desde otro dispositivo');
 f.git(f.seed,'push',f.remote,'main');const advanced=f.git(f.seed,'rev-parse','HEAD');
 result=f.run();assert.equal(result.status,1);assert.match(result.stderr,/commits remotos/);
 assert.equal(f.git(f.seed,'--git-dir',f.remote,'rev-parse','main'),advanced);
});

test('La subida rechaza credenciales sin mostrarlas ni modificar el remoto',t=>{
 const f=fixture(t),secret='github_pat_'+'z'.repeat(40);
 writeFileSync(resolve(f.app,'src/app.js'),`const token = '${secret}';`);
 const result=f.run();assert.equal(result.status,1);
 assert.match(result.stderr,/Posible credencial/);
 assert.ok(!`${result.stdout}${result.stderr}`.includes(secret));
 assert.equal(f.git(f.seed,'--git-dir',f.remote,'rev-parse','main'),f.parent);
});
