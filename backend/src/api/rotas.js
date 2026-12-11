// Tabela de rotas da API. Cada rota recebe o corpo (ou a query) já lido e devolve um objeto.

import * as lotofacil from '../lotofacil/servico.js';
import { criarBolao } from '../megasena/bolao.js';
import { avaliarAcumulado } from '../megasena/acumulado.js';
import { PRECO_JOGO, MAX_JOGOS, MAX_PARTICIPANTES, TOTAL_RESULTADOS, precoDaAposta } from '../megasena/constantes.js';
import { ErroDeEntrada } from '../comum/erros.js';

const ROTAS = {
  'GET /saude': () => ({ ok: true }),

  'GET /lotofacil/config': () => lotofacil.configuracao(),
  'GET /lotofacil/concursos': () => lotofacil.listarConcursos(),
  'POST /lotofacil/analise': (e) => lotofacil.analise(e),
  'POST /lotofacil/estatisticas': (e) => lotofacil.estatisticas(e),
  'POST /lotofacil/otimizar': (e) => lotofacil.otimizar(e),
  'POST /lotofacil/backtest': (e) => lotofacil.rodarBacktest(e),
  'POST /lotofacil/pontuar-sempre': (e) => lotofacil.pontuarSempre(e),
  'POST /lotofacil/evidencias': (e) => lotofacil.evidencias(e),

  'GET /megasena/config': () => ({
    precoJogo: PRECO_JOGO,
    maxJogos: MAX_JOGOS,
    maxParticipantes: MAX_PARTICIPANTES,
    totalResultados: TOTAL_RESULTADOS,
    tabelaDePrecos: [6, 7, 8, 9, 10].map((n) => ({ dezenas: n, preco: precoDaAposta(n) })),
  }),
  'POST /megasena/bolao': (e) => criarBolao(e),
  'POST /megasena/acumulado': (e) => avaliarAcumulado(e),
};

/** Executa uma rota. `caminho` vem sem o prefixo /api. Devolve { status, corpo }. */
export function executar(metodo, caminho, entrada) {
  const limpo = '/' + String(caminho || '').replace(/^\/+|\/+$/g, '');
  const rota = ROTAS[`${metodo} ${limpo}`];
  if (!rota) {
    const existe = Object.keys(ROTAS).some((k) => k.endsWith(' ' + limpo));
    return { status: existe ? 405 : 404, corpo: { erro: existe ? 'Método não permitido.' : 'Rota não encontrada.' } };
  }
  try {
    return { status: 200, corpo: rota(entrada ?? {}) };
  } catch (e) {
    if (e instanceof ErroDeEntrada) return { status: 400, corpo: { erro: e.message } };
    console.error(e);
    return { status: 500, corpo: { erro: 'Erro interno ao calcular. Tente novamente.' } };
  }
}
