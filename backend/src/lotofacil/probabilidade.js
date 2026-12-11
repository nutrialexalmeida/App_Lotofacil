import { comb } from '../comum/combinatoria.js';
import { TOTAL_RESULTADOS } from './constantes.js';

/** Probabilidade de um jogo de 15 dezenas fazer exatamente `pontos`. */
export function probPontos(pontos) {
  return (comb(15, pontos) * comb(10, 15 - pontos)) / TOTAL_RESULTADOS;
}

/** Probabilidade de pelo menos `t` das 15 sorteadas caírem dentro de um pool de `n` dezenas. */
export function probGatilho(n, t) {
  let s = 0;
  for (let j = t; j <= Math.min(15, n); j++) s += (comb(n, j) * comb(25 - n, 15 - j)) / TOTAL_RESULTADOS;
  return s;
}

/** Prêmio de um jogo de `m` dezenas que acertou `acertos` (m = 15 é a aposta simples). */
export function premioDoJogo(acertos, m, premios) {
  let total = 0;
  const erros = m - acertos;
  for (let q = 11; q <= 15; q++) {
    const sub = comb(acertos, q) * comb(erros, 15 - q);
    if (sub > 0 && premios[q]) total += sub * premios[q];
  }
  return total;
}
