import { spawnSync } from 'node:child_process';
import { readFileSync, existsSync, realpathSync } from 'node:fs';
import { dirname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// Se ejecuta en la terminal del usuario, con la autenticación propia de Git.
// No recibe ni lee el PAT utilizado por la aplicación.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const expectedRemote = 'https://github.com/vicrg33/comidApp.git';
const paths = ['.gitignore', '.github/workflows/pages.yml', 'ESPECIFICACIONES.md', 'PROMPT_CODEX.md', 'README.md',
  'index.html', 'package.json', 'manifest.webmanifest', 'sw.js', 'offline.html', 'data/README.md', 'docs', 'icons', 'maquetas', 'scripts', 'src', 'tests'];
const checkOnly = process.argv.includes('--comprobar');
if (process.argv.slice(2).some(arg => arg !== '--comprobar')) {
  console.error('Uso: node scripts/subir-github.mjs [--comprobar]');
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
  const listed = git(['ls-files', '--cached', '--others', '--exclude-standard', '-z', '--', ...paths]).text;
  const files = [...new Set(listed.split('\0').filter(Boolean))];
  for (const path of files) {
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
  console.log('Consultando main de vicrg33/comidApp con Git…');
  git(['fetch', 'origin', 'main']);
  const remoteHead = git(['rev-parse', 'refs/remotes/origin/main']).text;
  const hasHead = git(['rev-parse', '--verify', 'HEAD'], true).ok;
  const sharedPath = resolve(root, 'data/shared.json');
  if (!hasHead) {
    const remotePaths = git(['ls-tree', '-r', '--name-only', remoteHead]).text.split('\n').filter(Boolean);
    if (!remotePaths.every(path => ['README.md', 'data/shared.json'].includes(path))) {
      throw new Error('El remoto ya contiene otros archivos. Hay que reconciliarlos antes de la primera subida.');
    }
    if (existsSync(sharedPath)) {
      throw new Error('Existe un shared.json local. Hay que compararlo con GitHub antes de inicializar la rama.');
    }
    if (checkOnly) {
      console.log('Comprobación correcta. Se conservarán el historial remoto y el JSON compartido. No se ha preparado ni publicado ningún cambio.');
      process.exit(0);
    }
    // Repositorio local sin commits: enlazarlo al remoto sin reemplazar el código local.
    git(['reset', '--mixed', remoteHead]);
    if (remotePaths.includes('data/shared.json')) git(['restore', '--worktree', '--', 'data/shared.json']);
  } else {
    if (!git(['merge-base', '--is-ancestor', remoteHead, 'HEAD'], true).ok) {
      throw new Error('Hay commits remotos que aún no están en la rama local. Hay que integrarlos conservando los datos antes de subir.');
    }
    if (checkOnly) {
      console.log('Comprobación correcta. No se ha preparado ni publicado ningún cambio.');
      process.exit(0);
    }
  }
  git(['add', '--', ...paths]);
  console.log(git(['diff', '--cached', '--stat']).text || 'No hay cambios de código nuevos.');
  if (!git(['diff', '--cached', '--quiet'], true).ok) {
    git(['commit', '-m', 'Actualizar comidApp y preparar publicación PWA']);
  }
  // Una sincronización puede haber avanzado main: push rechazará ese caso, sin forzar.
  git(['push', '-u', 'origin', 'main']);
  console.log('Código subido a https://github.com/vicrg33/comidApp. Revisa el despliegue en Actions; Pages debe usar GitHub Actions.');
} catch (error) {
  console.error(error.message);
  console.error('Subida detenida. No se ha forzado ni sustituido la rama remota.');
  process.exitCode = 1;
}
