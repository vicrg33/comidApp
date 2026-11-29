import test from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

test('Pages publica recursos completos sin datos, secretos ni archivos residuales', t => {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const dir = mkdtempSync(resolve(tmpdir(), 'comidapp-pages-'));
  t.after(() => {
    if (!dir.startsWith(resolve(tmpdir()) + sep) || !basename(dir).startsWith('comidapp-pages-')) throw new Error('Temporal inesperado');
    rmSync(dir, { recursive: true, force: true });
  });
  for (const name of ['index.html', 'manifest.webmanifest', 'sw.js', 'offline.html', 'src', 'icons']) {
    cpSync(resolve(root, name), resolve(dir, name), { recursive: true });
  }
  mkdirSync(resolve(dir, 'scripts'));
  cpSync(resolve(root, 'scripts/build-pages.mjs'), resolve(dir, 'scripts/build-pages.mjs'));
  for (const name of ['data', 'docs', 'dist']) mkdirSync(resolve(dir, name));
  writeFileSync(resolve(dir, 'data/shared.json'), '{"sentinel":"datos privados de prueba"}');
  writeFileSync(resolve(dir, '.env'), 'sentinel=secreto-de-prueba');
  writeFileSync(resolve(dir, 'dist/shared.json'), 'residuo de despliegue anterior');
  const run = () => spawnSync(process.execPath, ['scripts/build-pages.mjs'], { cwd: dir, encoding: 'utf8' });
  const result = run();
  assert.equal(result.status, 0, result.stderr);
  const output = resolve(dir, 'dist');
  assert.deepEqual(readdirSync(output).sort(), ['.nojekyll', 'icons', 'index.html', 'manifest.webmanifest', 'offline.html', 'src', 'sw.js'].sort());
  const html = readFileSync(resolve(output, 'index.html'), 'utf8');
  assert.match(html, /src\/app\.[a-f0-9]{12}\.js/);
  for (const file of readdirSync(resolve(output, 'src')).filter(name => name.endsWith('.js'))) {
    const source = readFileSync(resolve(output, 'src', file), 'utf8');
    for (const [, dependency] of source.matchAll(/from\s*['"]\.\/([^'"]+)['"]/g)) {
      assert.match(dependency, /\.[a-f0-9]{12}\.js$/);
      assert.ok(existsSync(resolve(output, 'src', dependency)));
    }
  }
  for (const [, link] of html.matchAll(/(?:src|href)="(\.\/[^"#]+)"/g)) {
    assert.ok(existsSync(resolve(output, link)), `Falta el recurso ${link}`);
  }
  const manifest = JSON.parse(readFileSync(resolve(output, 'manifest.webmanifest'), 'utf8'));
  for (const icon of manifest.icons) assert.ok(existsSync(resolve(output, icon.src)));
  // Un archivo de datos añadido accidentalmente a src no debe llegar a Pages.
  writeFileSync(resolve(dir, 'src/accidental.json'), '{}');
  assert.notEqual(run().status, 0);
  assert.ok(!existsSync(resolve(output, 'src/accidental.json')));
});
