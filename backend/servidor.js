// Servidor local: API em /api e, se o frontend já foi compilado, os arquivos de frontend/dist.
//   npm start          (porta 3000)
//   PORTA=8080 npm start

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tratarApi } from './src/api/http.js';

const DIST = fileURLToPath(new URL('../frontend/dist', import.meta.url));
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.ico': 'image/x-icon', '.png': 'image/png', '.woff2': 'font/woff2' };

async function servirArquivo(caminho, res) {
  const relativo = normalize(decodeURIComponent(caminho)).replace(/^(\.\.[/\\])+/, '');
  for (const tentativa of [relativo === '/' ? 'index.html' : relativo, 'index.html']) {
    try {
      const arquivo = join(DIST, tentativa);
      if (!arquivo.startsWith(DIST)) break;
      const dados = await readFile(arquivo);
      res.writeHead(200, { 'Content-Type': TIPOS[extname(arquivo)] || 'application/octet-stream' });
      return res.end(dados);
    } catch {
      // tenta o próximo (index.html, para as rotas do app)
    }
  }
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Frontend não compilado. Rode "npm run build" ou use "npm run dev".');
}

const porta = Number(process.env.PORTA || process.env.PORT || 3000);
createServer((req, res) => {
  const { pathname } = new URL(req.url, 'http://local');
  if (pathname === '/api' || pathname.startsWith('/api/')) return tratarApi(req, res);
  return servirArquivo(pathname, res);
}).listen(porta, () => console.log(`Servidor em http://localhost:${porta}`));
