import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, realpathSync } from 'node:fs';
import { dirname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateShared, normalizeShared } from '../src/shared-state.js';
import { mergeShared } from '../src/github.js';
import { prepareRecipes, replaceRecipeBook, reassignRecipeCategories } from './preparar-recipebox.mjs';

// Se ejecuta en la terminal del usuario, con la autenticación propia de Git.
// No recibe ni lee el PAT utilizado por la aplicación.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const expectedRemote = 'https://github.com/vicrg33/comidApp.git';
const paths = ['.gitignore', '.github/workflows/pages.yml', 'ESPECIFICACIONES.md', 'PROMPT_CODEX.md', 'README.md',
  'index.html', 'package.json', 'manifest.webmanifest', 'sw.js', 'offline.html', 'data/README.md', 'data/shared.json', 'docs', 'icons', 'maquetas', 'scripts', 'src', 'tests'];
const checkOnly = process.argv.includes('--comprobar');
const categoriesOnly = process.argv.includes('--categorias');
const recipebox = process.argv.includes('--recipebox');
const preferLocal = process.argv.includes('--preferir-local');
if (process.argv.slice(2).some(arg => !['--comprobar','--categorias','--recipebox','--preferir-local'].includes(arg)) || (categoriesOnly && recipebox) || (preferLocal && (categoriesOnly || recipebox))) {
  console.error('Uso: node scripts/subir-github.mjs [--comprobar] [--preferir-local | --categorias | --recipebox]');
  process.exit(1);
}

function git(args, allowFailure = false) {
  const result = spawnSync('git', ['-c', `safe.directory=${root.replaceAll('\\', '/')}`, ...args],
    { cwd: root, encoding: 'utf8', stdio: ['inherit', 'pipe', 'pipe'] });
  if (result.error || (result.status !== 0 && !allowFailure)) {
    throw new Error(`No se pudo completar git ${args[0]}. ${result.error?.code === 'ENOENT'
      ? 'Instala Git y vuelve a abrir la terminal.'
      : 'Revisa el acceso a GitHub, la autenticación de Git, la identidad de commits y el estado de la rama. No uses --force.'}`);
  }
  return { ok: result.status === 0, text: (result.stdout || '').trim() };
}
function allowed(path) {
  return paths.some(item => path === item || (!item.includes('.') && path.startsWith(`${item}/`)));
}
function assertCleanIndex() {
  const staged = git(['diff', '--cached', '--name-only']).text.split('\n').filter(Boolean);
  if (staged.length) throw new Error('Hay cambios ya preparados en Git. Revísalos antes de ejecutar esta subida.');
}
function inspectSources() {
  const deleted = new Set(git(['diff', '--name-only', '--diff-filter=D', '--', ...paths]).text.split('\n'));
  const listed = git(['ls-files', '--cached', '--others', '--exclude-standard', '-z', '--', ...paths]).text;
  const files = [...new Set(listed.split('\0').filter(Boolean))];
  for (const path of files) {
    if(deleted.has(path)) {
      if(path==='data/shared.json')throw new Error('No se permite borrar el archivo compartido. Edita su recetario conservando menú y compra.');
      continue;
    }
    const absolute = resolve(root, path);
    if (!allowed(path) || !realpathSync(absolute).startsWith(realpathSync(root) + sep)) {
      throw new Error('Se encontró un archivo fuera de las rutas previstas. Revisa el proyecto antes de subir.');
    }
    if (path !== '.gitignore' && !/\.(md|js|mjs|css|html|json|webmanifest|svg|png|yml)$/i.test(path)) {
      throw new Error(`Archivo no previsto para publicación: ${path}`);
    }
    if (!path.endsWith('.png')) {
      const text = readFileSync(absolute, 'utf8');
      if (/(github_pat_[A-Za-z0-9_]{30,}|gh[pousr]_[A-Za-z0-9]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/.test(text)) {
        throw new Error(`Posible credencial en ${path}. No se ha publicado. Retírala del proyecto antes de seguir.`);
      }
    }
  }
  console.log(`Revisados ${files.length} archivos de código, documentación y referencias.`);
}

function validateData(text) {
  try {return normalizeShared(JSON.parse(text));}
  catch {throw new Error('data/shared.json no contiene un JSON compartido válido. Corrígelo antes de publicar.');}
}
function proposedData(text,replacement) {
  const current=validateData(text);
  return normalizeShared(categoriesOnly?reassignRecipeCategories(current):replacement?replaceRecipeBook(current,replacement):current);
}

try {
  if (git(['rev-parse', '--show-toplevel']).text.replaceAll('\\', '/').toLowerCase() !== root.replaceAll('\\', '/').toLowerCase()) {
    throw new Error('Ejecuta la herramienta dentro del repositorio nuestro_menu previsto.');
  }
  if (git(['config', '--get', 'remote.origin.url']).text !== expectedRemote) {
    throw new Error('origin no coincide con el repositorio acordado. No se ha cambiado el remoto.');
  }
  if (git(['symbolic-ref', '--short', 'HEAD']).text !== 'main') {
    throw new Error('La rama actual debe ser main. No se ha cambiado de rama.');
  }
  if (!git(['var', 'GIT_AUTHOR_IDENT'], true).ok) {
    throw new Error('Configura user.name y user.email para los commits de este repositorio y repite la subida.');
  }
  assertCleanIndex();
  inspectSources();
  const sharedPath = resolve(root, 'data/shared.json');
  if(existsSync(sharedPath))validateData(readFileSync(sharedPath,'utf8'));
  // La carga del CSV es puntual y explícita, nunca parte de una subida normal.
  const replacement=recipebox?prepareRecipes(readFileSync(resolve(root,'../export_myrecipebox_csv_2026-11-29.csv'),'utf8')):null;
  console.log('Consultando main de vicrg33/comidApp con Git…');
  git(['fetch', 'origin', 'main']);
  const remoteHead = git(['rev-parse', 'refs/remotes/origin/main']).text;
  const hasHead = git(['rev-parse', '--verify', 'HEAD'], true).ok;
  if (!hasHead) {
    const remotePaths = git(['ls-tree', '-r', '--name-only', remoteHead]).text.split('\n').filter(Boolean);
    if (!remotePaths.every(path => ['README.md', 'data/shared.json'].includes(path))) {
      throw new Error('El remoto ya contiene otros archivos. Hay que reconciliarlos antes de la primera subida.');
    }
    if (existsSync(sharedPath)) {
      throw new Error('Existe un shared.json local. Hay que compararlo con GitHub antes de inicializar la rama.');
    }
    if (checkOnly) {
      const remoteData=git(['show',`${remoteHead}:data/shared.json`],true);
      if(remoteData.ok)proposedData(remoteData.text,replacement);
      else if(categoriesOnly||recipebox)throw new Error('No existe el documento compartido al que aplicar el cambio de recetas.');
      console.log('Comprobación correcta. Se conservarán el historial remoto y el JSON compartido. No se ha preparado ni publicado ningún cambio.');
      process.exit(0);
    }
    // Repositorio local sin commits: enlazarlo al remoto sin reemplazar el código local.
    git(['reset', '--mixed', remoteHead]);
    if (remotePaths.includes('data/shared.json')) git(['restore', '--worktree', '--', 'data/shared.json']);
  } else {
    const remoteIsAncestor=git(['merge-base','--is-ancestor',remoteHead,'HEAD'],true).ok;
    if(!remoteIsAncestor) {
      if(!git(['merge-base','--is-ancestor','HEAD',remoteHead],true).ok)throw new Error('Hay divergencia entre commits locales y remotos. Revisa ambos antes de subir; no uses --force.');
      const localDataChanged=!!git(['status','--porcelain','--','data/shared.json']).text;
      const remoteDataChanged=!!git(['diff','--name-only','HEAD',remoteHead,'--','data/shared.json']).text;
      const dataConflict=localDataChanged&&remoteDataChanged;
      let combinedShared=null;
      if(dataConflict&&!preferLocal) {
        const base=validateData(git(['show','HEAD:data/shared.json']).text);
        const local=validateData(readFileSync(sharedPath,'utf8'));
        const remote=validateData(git(['show',remoteHead+':data/shared.json']).text);
        const combined=mergeShared(base,local,remote);
        if(combined.conflicts.length) {
          throw new Error('Hay versiones incompatibles del mismo dato: '+combined.conflicts.map(conflict=>conflict.path.join(' / ')).join(', ')+'. Resuélvelas antes de publicar. Los archivos locales se conservan.');
        }
        validateData(JSON.stringify(combined.value));
        combinedShared=JSON.stringify(combined.value,null,2)+'\n';
        console.log('Cambios compatibles de recetas, menú y compra combinados automáticamente.');
      }
      if(checkOnly&&dataConflict&&preferLocal)console.log('Se conservará el shared.json local autorizado y se integrará primero el avance remoto de main.');
      if(!checkOnly) {
        const localShared=dataConflict?readFileSync(sharedPath,'utf8'):null;
        let integrated=false;
        try {
          if(localShared!==null) {
            git(['restore','--source=HEAD','--worktree','--','data/shared.json']);
            // Reconstruir la entrada del archivo restaurado aplica los filtros de
            // finales de línea y actualiza sus estadísticas antes del merge.
            git(['add','--','data/shared.json']);
            if(!git(['diff','--cached','--quiet','--','data/shared.json'],true).ok) {
              git(['restore','--source=HEAD','--staged','--','data/shared.json']);
              throw new Error('Git no pudo preparar la versión base de shared.json para integrar el remoto. El JSON local se conserva.');
            }
          }
          git(['merge','--ff-only',remoteHead]);
          integrated=true;
        } finally {
          if(localShared!==null)writeFileSync(sharedPath,integrated&&combinedShared!==null?combinedShared:localShared,'utf8');
        }
      }
    }
    if (checkOnly) {
      const candidate=existsSync(sharedPath)&&(remoteIsAncestor||git(['status','--porcelain','--','data/shared.json']).text)?readFileSync(sharedPath,'utf8'):git(['show',`${remoteHead}:data/shared.json`],true).text;
      if(candidate)proposedData(candidate,replacement);
      else if(categoriesOnly||recipebox)throw new Error('No existe el documento compartido al que aplicar el cambio de recetas.');
      console.log('Comprobación correcta. No se ha preparado ni publicado ningún cambio.');
      process.exit(0);
    }
  }
  if(existsSync(sharedPath)) {
    const oldText=readFileSync(sharedPath,'utf8'),next=proposedData(oldText,replacement);
    if((categoriesOnly||recipebox)&&JSON.stringify(JSON.parse(oldText))!==JSON.stringify(next))writeFileSync(sharedPath,JSON.stringify(next,null,2)+'\n');
  } else if(categoriesOnly||recipebox)throw new Error('No existe el documento compartido al que aplicar el cambio de recetas.');
  // Revisar también el JSON recién incorporado y cualquier cambio generado.
  inspectSources();
  git(['add', '--', ...paths]);
  console.log(git(['diff', '--cached', '--stat']).text || 'No hay cambios de código nuevos.');
  if (!git(['diff', '--cached', '--quiet'], true).ok) {
    git(['commit', '-m', 'Actualizar código y datos de comidApp']);
  }
  // Una sincronización puede haber avanzado main: push rechazará ese caso, sin forzar.
  git(['push', '-u', 'origin', 'main']);
  console.log('Cambios subidos a https://github.com/vicrg33/comidApp. Los cambios de datos llegan al sincronizar; los de la web se publican mediante Actions.');
} catch (error) {
  console.error(error.message);
  console.error('Subida detenida. No se ha forzado ni sustituido la rama remota.');
  process.exitCode = 1;
}
