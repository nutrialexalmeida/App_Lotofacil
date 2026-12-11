// Matriz de garantia: para cada quantidade j de dezenas sorteadas que caem dentro do pool,
// qual é a pior pontuação que o conjunto de jogos pode fazer. É a verificação do fechamento.
//
// A conta é exata: percorre todas as combinações de j dezenas do pool. Para cada uma basta
// achar UM jogo que já alcance a pior pontuação encontrada até ali (ela não pode piorar com
// essa combinação); só as combinações que derrubam o recorde exigem olhar todos os jogos.

import { comb } from '../comum/combinatoria.js';
import { TOTAL_RESULTADOS } from './constantes.js';

function pc(x) {
  x -= (x >>> 1) & 0x55555555;
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
  return Math.imul((x + (x >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24;
}

/** Menor, entre todas as combinações de j bits em n, da maior interseção com algum jogo. */
function piorPontuacao(J, n, j) {
  if (j === 0 || !J.length) return 0;
  let pior = Math.min(15, j);
  let ultimo = 0;
  const limite = 2 ** n;
  for (let x = 2 ** j - 1; x < limite; ) {
    if (pc(x & J[ultimo]) < pior) {
      let maior = 0;
      for (let k = 0; k < J.length; k++) {
        const s = pc(x & J[k]);
        if (s > maior) {
          maior = s;
          if (s >= pior) {
            ultimo = k;
            break;
          }
        }
      }
      if (maior < pior) {
        pior = maior;
        if (pior === 0) return 0;
      }
    }
    // próxima combinação com a mesma quantidade de bits (truque de Gosper)
    const c = x & -x;
    const r = x + c;
    x = (((r ^ x) >>> 2) / c) | r;
  }
  return pior;
}

export function matrizDeGarantia(pool, jogos) {
  const n = pool.length;
  // jogos reescritos no "espaço do pool": bit i = pool[i]
  const J = Int32Array.from(jogos, (m) => {
    let r = 0;
    for (let i = 0; i < n; i++) if (m & (1 << (pool[i] - 1))) r |= 1 << i;
    return r;
  });
  const dentro = Array.from(J, pc);
  const linhas = [];
  for (let j = 0; j <= Math.min(15, n); j++) {
    if (15 - j > 25 - n) continue; // impossível: faltariam dezenas fora do pool
    linhas.push({
      acertosNoPool: j,
      garantia: piorPontuacao(J, n, j),
      melhor: dentro.reduce((a, d) => Math.max(a, Math.min(d, j)), 0),
      prob: (comb(n, j) * comb(25 - n, 15 - j)) / TOTAL_RESULTADOS,
      amostrado: false,
    });
  }
  return linhas;
}
