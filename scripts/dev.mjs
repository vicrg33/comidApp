import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.PORT || 4173);
const basePath = process.env.BASE_PATH || '/';
if(!/^\/(?:[a-zA-Z0-9_-]+\/)*$/.test(basePath))throw new Error('BASE_PATH debe ser / o una ruta como /comidApp/.');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };

const server = createServer(async (request, response) => {
  try {
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if(basePath!=='/'&&pathname===basePath.slice(0,-1)) {
      response.writeHead(308,{Location:basePath}).end();return;
    }
    if(!pathname.startsWith(basePath)) {response.writeHead(404).end('Recurso no disponible');return;}
    const segments = pathname.split(/[\\/]/);
    if (segments.some(segment => segment.startsWith('.') || segment === 'node_modules')) {
      response.writeHead(403).end('Acceso no permitido');
      return;
    }
    const relative=pathname.slice(basePath.length);
    const file = resolve(root, !relative||relative.endsWith('/') ? `${relative}index.html` : relative);
    if (!file.startsWith(root + sep)) {
      response.writeHead(403).end('Acceso no permitido');
      return;
    }
    const body = await readFile(file);
    response.writeHead(200, {
      'Content-Type': `${types[extname(file)] || 'application/octet-stream'}; charset=utf-8`,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch (error) {
    response.writeHead(error.code === 'ENOENT' ? 404 : 400).end('Recurso no disponible');
  }
});

server.on('error', error => {
  console.error(`No se pudo iniciar la vista previa: ${error.message}`);
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => console.log(`Vista previa local: http://127.0.0.1:${server.address().port}${basePath}`));
