// Chamadas da Lotofácil. A tela trabalha com máscaras de bits e com os nomes de campo
// que os componentes já usavam; aqui é feita a tradução de/para o formato da API.

import { get, post } from './api.js';
import { maskToNums, numsToMask } from '../lib/mascaras.js';

export const buscarConfig = () => get('/lotofacil/config');
export const buscarConcursos = () => get('/lotofacil/concursos');

/** periodo: '5y' (últimos ~5 anos) ou 'all'. */
export const buscarAnalise = (periodo, extras, semente) =>
  post('/lotofacil/analise', { periodo: periodo === 'all' ? 'tudo' : '5a', extras, semente });

function historico(h) {
  return {
    n: h.concursos,
    cost: h.custo,
    ret: h.retorno,
    cpc: h.custoPorConcurso,
    tier: h.faixas,
    rateAny: h.taxa[11],
    rate12: h.taxa[12],
    rate13: h.taxa[13],
    rate14: h.taxa[14],
    rate15: h.taxa[15],
    wins: h.premiados.map((p) => ({ c: p.concurso, pts: p.pontos })),
    series: (h.serie || []).map((s) => ({ c: s.c, cost: s.custo, ret: s.retorno })),
  };
}

export async function otimizar({ poolNums, fixedMask, B, strategy, targetId, pm, extras }) {
  const r = await post('/lotofacil/otimizar', {
    pool: poolNums,
    fixas: maskToNums(fixedMask),
    jogos: B,
    estrategia: strategy === 'wheel' ? 'fechamento' : 'espalhar',
    alvo: targetId,
    premios: { 14: pm[14], 15: pm[15] },
    extras,
  });
  const espalhar = r.estrategia === 'espalhar';
  return {
    result: {
      tickets: r.jogos.map(numsToMask),
      coverage: r.cobertura,
      fullCovered: r.completo,
      coverageExact: r.coberturaExata,
      used: r.usados,
      B: r.pedidos,
      heur: false,
      target: espalhar ? { spread: true, g: '—', t: r.pool.length, prob: 0 } : { ...r.alvo },
      fixedMask: numsToMask(r.fixas),
      F: r.fixas.length,
      strategy: espalhar ? 'spread' : 'wheel',
      hr: historico(r.historico),
    },
    matrix: r.matriz.map((l) => ({
      j: l.acertosNoPool,
      minScore: l.garantia,
      best: l.melhor,
      prob: l.prob,
      sampled: l.amostrado,
    })),
  };
}

export async function rodarBacktest({ tickets, periodo, pm, extras }) {
  const r = await post('/lotofacil/backtest', {
    jogos: tickets.map(maskToNums),
    periodo: periodo === 'all' ? 'tudo' : '5a',
    premios: { 14: pm[14], 15: pm[15] },
    extras,
  });
  return { mine: historico(r.seus), rnd: historico(r.aleatorios) };
}

/** As 15 dezenas mais sorteadas e as combinações de 13/14/15 dezenas que se repetiram. */
export const buscarEstatisticas = (periodo, extras) =>
  post('/lotofacil/estatisticas', { periodo: periodo === 'all' ? 'tudo' : '5a', extras });
