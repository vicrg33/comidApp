import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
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
// Una URL nueva para todos los módulos de cada versión evita mezclar código
// anterior almacenado por el navegador con el modelo de datos recién publicado.
const sources = readdirSync(resolve(root, 'src')).sort();
const hash = createHash('sha256');
for (const name of sources) hash.update(name).update(readFileSync(resolve(root, 'src', name)));
const version = hash.digest('hex').slice(0, 12);
const versioned = name => name.replace(/\.(js|css)$/, `.${version}.$1`);
for (const name of sources) {
  const source = readFileSync(resolve(root, 'src', name), 'utf8');
  const text = name.endsWith('.js') ? source.replace(/(from\s*['"]\.\/)([^'"]+\.js)(['"])/g, (_, prefix, file, quote) => prefix + versioned(file) + quote) : source;
  writeFileSync(resolve(output, 'src', versioned(name)), text);
  rmSync(resolve(output, 'src', name));
}
const htmlPath = resolve(output, 'index.html');
writeFileSync(htmlPath, readFileSync(htmlPath, 'utf8').replace(/\.\/src\/([^"']+\.(?:js|css))/g, (_, name) => './src/' + versioned(name)));
writeFileSync(resolve(output, '.nojekyll'), '');
console.log('Sitio preparado en dist; sin JSON compartido, documentación ni credenciales.');
