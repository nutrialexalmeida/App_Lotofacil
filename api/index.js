// Ponto de entrada do backend na Vercel: todas as chamadas a /api/... chegam aqui
// (ver "rewrites" em vercel.json) e são entregues às rotas de backend/src/api.

import { tratarApi } from '../backend/src/api/http.js';

export default function handler(req, res) {
  return tratarApi(req, res);
}
