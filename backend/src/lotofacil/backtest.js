// Backtest: quanto um conjunto de jogos teria custado e devolvido se fosse repetido
// em cada concurso do histórico.

import { comb, popcount } from '../comum/combinatoria.js';
import { PRECO_APOSTA } from './constantes.js';
import { premioDoJogo } from './probabilidade.js';

export function backtest(jogos, concursos, premios, { comSerie = true } = {}) {
  const custoPorConcurso = jogos.length * PRECO_APOSTA;
  const faixas = { 11: 0, 12: 0, 13: 0, 14: 0, 15: 0 };
  const acimaDe = { 11: 0, 12: 0, 13: 0, 14: 0, 15: 0 };
  const premiados = [];
  const serie = [];
  let custo = 0;
  let retorno = 0;
  for (const d of concursos) {
    custo += custoPorConcurso;
    let melhor = 0;
    for (const jogo of jogos) {
      const s = popcount(jogo & d.m);
      if (s > melhor) melhor = s;
      if (s >= 11) {
        faixas[s]++;
        retorno += premioDoJogo(s, 15, premios);
      }
    }
    for (let q = 11; q <= melhor; q++) acimaDe[q]++;
    if (melhor >= 13) premiados.push({ concurso: d.c, pontos: melhor });
    if (comSerie) serie.push({ c: d.c, custo, retorno });
  }
  premiados.sort((a, b) => b.pontos - a.pontos || b.concurso - a.concurso);
  const n = concursos.length || 1;
  return {
    concursos: concursos.length,
    custo,
    retorno,
    custoPorConcurso,
    faixas, // quantos jogos fizeram exatamente 11, 12... pontos
    taxa: Object.fromEntries(Object.entries(acimaDe).map(([q, v]) => [q, v / n])), // % de concursos com >= q pontos
    premiados, // concursos em que o melhor jogo fez 13+
    ...(comSerie ? { serie } : {}),
  };
}
