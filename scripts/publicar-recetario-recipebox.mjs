import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
import { validateShared } from '../src/shared-state.js';
import { validateRecipeState } from '../src/recipes.js';
import { prepareRecipes } from './preparar-recipebox.mjs';

export function replaceRecipeBook(shared, replacement) {
 validateShared(shared);validateRecipeState(replacement);
 const next=structuredClone(shared);
 next.recipes={...next.recipes,
  categories:[...new Set([...next.recipes.categories,...replacement.categories])],
  recipes:structuredClone(replacement.recipes),
  seedBatches:[...new Set([...(next.recipes.seedBatches||[]),...(replacement.seedBatches||[])])]};
 return validateShared(next);
}

if(process.argv[1]===fileURLToPath(import.meta.url)) {
 const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
 const publish=process.argv.includes('--publicar');
 function git(args,allowFailure=false) {
  const r=spawnSync('git',['-c',`safe.directory=${root.replaceAll('\\','/')}`,...args],{cwd:root,encoding:'utf8',stdio:['inherit','pipe','pipe']});
  if(r.error||(!allowFailure&&r.status!==0))throw new Error(`No se pudo completar git ${args[0]}. Revisa conexión, autenticación y estado de la rama. No uses --force.`);
  return {ok:r.status===0,text:r.stdout?.trim()||''};
 }
 try {
  if(process.argv.slice(2).some(arg=>arg!=='--publicar'))throw new Error('Uso: node scripts/publicar-recetario-recipebox.mjs [--publicar]');
  const source=readFileSync(resolve(root,'../export_myrecipebox_csv_2026-11-29.csv'),'utf8');
  const book=prepareRecipes(source);
  if(git(['config','--get','remote.origin.url']).text!=='https://github.com/vicrg33/comidApp.git'||git(['symbolic-ref','--short','HEAD']).text!=='main')throw new Error('Repositorio o rama distintos de los acordados.');
  if(git(['diff','--cached','--name-only']).text)throw new Error('Hay cambios preparados para otro commit. Revísalos primero.');
  if(git(['status','--porcelain','--','data/shared.json']).text)throw new Error('Hay cambios locales en shared.json. Revísalos antes de sustituir el recetario.');
  console.log('Leyendo los últimos datos compartidos con la autenticación habitual de Git…');
  git(['fetch','origin','main']);
  if(!publish) {
   const previous=JSON.parse(git(['show','origin/main:data/shared.json']).text);
   const next=replaceRecipeBook(previous,book);
   mkdirSync(resolve(root,'.local'),{recursive:true});
   writeFileSync(resolve(root,'.local/shared-recipebox-preview.json'),JSON.stringify(next,null,2)+'\n');
   console.log(`Comprobación correcta: se sustituirán ${previous.recipes.recipes.length} recetas por ${book.recipes.length}. Menú y compra conservados. No se ha publicado nada.`);
  } else {
   git(['merge','--ff-only','origin/main']);
   if(git(['rev-parse','HEAD']).text!==git(['rev-parse','origin/main']).text)throw new Error('Hay commits locales pendientes. Revísalos antes de publicar solo los datos.');
   const oldText=readFileSync(resolve(root,'data/shared.json'),'utf8');
   const previous=JSON.parse(oldText),next=replaceRecipeBook(previous,book);
   if(JSON.stringify(previous)===JSON.stringify(next))console.log('El recetario ya contiene exactamente esta adaptación. No se ha creado otro commit.');
   else {
    writeFileSync(resolve(root,'data/shared.json'),JSON.stringify(next,null,2)+'\n');
    git(['add','--','data/shared.json']);
    git(['commit','-m','Sustituir recetario por 31 recetas de RecipeBox']);
    // Si la app escribe entre fetch y push, Git rechaza el avance sin forzar.
    git(['push','origin','main']);
    console.log(`Recetario publicado: ${book.recipes.length} recetas. Menú y compra conservados. Sin copia adicional del recetario anterior.`);
   }
  }
 } catch(error) {
  console.error(error.message);console.error('Proceso detenido. No se ha forzado la rama remota.');process.exitCode=1;
 }
}
