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
    reais: h.concursosComPremioReal ?? null, // concursos conferidos com o prêmio real (os demais usam estimativa)
  };
}

/** Campos opcionais da resposta: nota de popularidade por jogo, retorno médio e frase de leitura. */
const extrasDoResultado = (r) => ({
  popularidade: Array.isArray(r.popularidade) ? r.popularidade : null,
  popularidadeMedia: typeof r.popularidadeMedia === 'number' ? r.popularidadeMedia : null,
  retorno: r.retornoEsperado && typeof r.retornoEsperado.porRealApostado === 'number' ? r.retornoEsperado : null,
  leitura: r.leitura || '',
});

const matriz = (linhas) =>
  (linhas || []).map((l) => ({ j: l.acertosNoPool, minScore: l.garantia, best: l.melhor, prob: l.prob, sampled: l.amostrado }));

export async function otimizar({ poolNums, fixedMask, B, strategy, targetId, pm, extras, objetivo, evitarPopulares }) {
  const r = await post('/lotofacil/otimizar', {
    pool: poolNums,
    fixas: maskToNums(fixedMask),
    jogos: B,
    estrategia: strategy === 'wheel' ? 'fechamento' : 'espalhar',
    alvo: targetId,
    premios: { 14: pm[14], 15: pm[15] },
    extras,
    objetivo,
    evitarPopulares,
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
      // chance de pelo menos um jogo premiar (11+) no concurso, quando a API informa
      ...extrasDoResultado(r),
      chance: r.chancePremiar && r.chancePremiar.fracao >= 0 ? { fracao: r.chancePremiar.fracao, exata: !!r.chancePremiar.exata } : null,
    },
    matrix: matriz(r.matriz),
  };
}

/**
 * Modo "Pontuar sempre": conjunto fixo de jogos que garante 11 pontos em qualquer resultado.
 * Não depende de orçamento. Devolve `info` (quantidade, custo, observação) e o mesmo formato
 * de `result`/`matrix` de otimizar(), para a tela Jogos e o backtest funcionarem igual.
 */
export async function pontuarSempre({ semente, preferidas } = {}) {
  const corpo = {};
  if (semente != null) corpo.semente = semente;
  if (preferidas && preferidas.length) corpo.preferidas = preferidas;
  const r = await post('/lotofacil/pontuar-sempre', corpo);
  if (!r || !Array.isArray(r.jogos) || !r.jogos.length) throw new Error('O servidor não devolveu os jogos deste modo.');
  const quantidade = r.quantidade ?? r.jogos.length;
  const minimo = r.minimoGarantido ?? 11;
  const info = {
    quantidade,
    custo: r.custo ?? quantidade * 3.5,
    garantido: r.garantido !== false,
    minimo,
    conferidos: r.resultadosConferidos,
    premioMinimo: r.premioMinimoPorConcurso ?? 7,
    observacao: r.observacao || '',
  };
  return {
    info,
    result: {
      tickets: r.jogos.map(numsToMask),
      coverage: null,
      fullCovered: true,
      coverageExact: true,
      used: quantidade,
      B: quantidade,
      heur: false,
      target: { always: true, g: minimo, t: 15, prob: 1 },
      fixedMask: 0,
      F: 0,
      strategy: 'always',
      hr: r.historico ? historico(r.historico) : null,
      ...extrasDoResultado(r),
      chance: info.garantido ? { fracao: 1, exata: true } : null,
      sempre: info,
    },
    matrix: matriz(r.matriz),
  };
}

/** Testes de previsibilidade: estratégias de escolha de dezenas comparadas com o acaso. */
export const buscarEvidencias = () => post('/lotofacil/evidencias', {});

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
