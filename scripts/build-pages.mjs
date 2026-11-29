import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Solo estos recursos forman parte del sitio; los datos se leen desde la API.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = resolve(root, 'dist');
const files = ['index.html', 'manifest.webmanifest', 'sw.js', 'offline.html'];
function checkDirectory(path, extension) {
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    if (!entry.isFile() || !extension.test(entry.name)) {
      throw new Error(`Recurso inesperado para Pages: ${entry.name}`);
    }
  }
}
// No seguir enlaces ni incorporar accidentalmente datos, documentación o secretos.
for (const name of [...files, 'src', 'icons']) {
  if (lstatSync(resolve(root, name)).isSymbolicLink()) throw new Error('No se publican enlaces simbólicos.');
}
checkDirectory(resolve(root, 'src'), /\.(js|css)$/);
checkDirectory(resolve(root, 'icons'), /\.(png|svg)$/);
if (existsSync(output)) {
  if (!lstatSync(output).isDirectory() || lstatSync(output).isSymbolicLink()) {
    throw new Error('dist debe ser un directorio generado, sin enlaces.');
  }
  rmSync(output, { recursive: true });
}
mkdirSync(output);
for (const name of [...files, 'src', 'icons']) cpSync(resolve(root, name), resolve(output, name), { recursive: true });
writeFileSync(resolve(output, '.nojekyll'), '');
console.log('Sitio preparado en dist; sin JSON compartido, documentación ni credenciales.');
