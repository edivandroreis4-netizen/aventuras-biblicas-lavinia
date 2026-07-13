'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = Number(process.env.PORT) || 4173;
const ROOT = __dirname;
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp'
};

function safePath(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0]);
  const requested = decoded === '/' ? '/index.html' : decoded;
  const filePath = path.normalize(path.join(ROOT, requested));
  return filePath.startsWith(ROOT) ? filePath : null;
}

const server = http.createServer((request, response) => {
  const filePath = safePath(request.url || '/');
  if (!filePath) {
    response.writeHead(403).end('Acesso negado');
    return;
  }

  fs.stat(filePath, (statError, stats) => {
    if (statError || !stats.isFile()) {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Arquivo não encontrado');
      return;
    }

    const extension = path.extname(filePath).toLowerCase();
    response.writeHead(200, {
      'Content-Type': MIME_TYPES[extension] || 'application/octet-stream',
      'Cache-Control': extension === '.html' ? 'no-cache' : 'public, max-age=3600',
      'Service-Worker-Allowed': './'
    });
    fs.createReadStream(filePath).pipe(response);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('\nAventuras Bíblicas da Lavínia está funcionando.');
  console.log(`Computador: http://localhost:${PORT}`);

  const interfaces = os.networkInterfaces();
  Object.values(interfaces).flat().forEach((item) => {
    if (item && item.family === 'IPv4' && !item.internal) {
      console.log(`Rede local: http://${item.address}:${PORT}`);
    }
  });
  console.log('\nPressione Ctrl + C para encerrar.\n');
});
