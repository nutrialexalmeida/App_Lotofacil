// Matriz de garantia: para cada quantidade j de dezenas sorteadas que caem dentro do pool,
// qual é a pior pontuação que o conjunto de jogos pode fazer. É a verificação do fechamento.

import { comb, popcount, enumerar } from '../comum/combinatoria.js';
import { TOTAL_RESULTADOS } from './constantes.js';

const LIMITE = 180000;

export function matrizDeGarantia(pool, jogos) {
  const n = pool.length;
  const linhas = [];
  for (let j = 0; j <= Math.min(15, n); j++) {
    if (15 - j > 25 - n) continue; // impossível: faltariam dezenas fora do pool
    const { masks, truncado } = enumerar(pool, j, LIMITE);
    let pior = 15;
    let melhor = 0;
    for (const sm of masks) {
      let pontos = 0;
      for (const jogo of jogos) {
        const s = popcount(jogo & sm);
        if (s > pontos) pontos = s;
      }
      if (pontos < pior) pior = pontos;
      if (pontos > melhor) melhor = pontos;
    }
    linhas.push({
      acertosNoPool: j,
      garantia: pior,
      melhor,
      prob: (comb(n, j) * comb(25 - n, 15 - j)) / TOTAL_RESULTADOS,
      amostrado: truncado,
    });
  }
  return linhas;
}
