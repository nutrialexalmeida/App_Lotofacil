// Adaptador HTTP: liga requisições do Node (servidor local ou função da Vercel) às rotas.

import { executar } from './rotas.js';

const LIMITE_CORPO = 2 * 1024 * 1024;

async function lerCorpo(req) {
  if (req.body !== undefined) return typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body; // Vercel já entrega lido
  let tamanho = 0;
  const partes = [];
  for await (const parte of req) {
    tamanho += parte.length;
    if (tamanho > LIMITE_CORPO) throw Object.assign(new Error('grande'), { status: 413 });
    partes.push(parte);
  }
  const texto = Buffer.concat(partes).toString('utf8');
  return texto ? JSON.parse(texto) : {};
}

function responder(res, status, corpo) {
  const texto = JSON.stringify(corpo);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(texto);
}

/** Trata uma requisição cujo caminho começa com /api/. */
export async function tratarApi(req, res) {
  const url = new URL(req.url, 'http://local');
  const caminho = url.searchParams.get('rota') ?? url.pathname.replace(/^\/api/, '');
  let entrada = {};
  if (req.method === 'POST') {
    try {
      entrada = await lerCorpo(req);
    } catch (e) {
      return responder(res, e.status || 400, { erro: e.status === 413 ? 'Requisição grande demais.' : 'JSON inválido.' });
    }
  } else if (req.method !== 'GET') {
    return responder(res, 405, { erro: 'Método não permitido.' });
  }
  const r = executar(req.method, caminho, entrada);
  responder(res, r.status, r.corpo);
}
