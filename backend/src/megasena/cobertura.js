// Chance exata de o conjunto de jogos fazer sena, quina ou quadra em um concurso.
// Marca, num mapa de bits com uma posição por resultado possível (50.063.860), todos os
// resultados que dão pelo menos quadra em algum jogo, e conta.

import { comb } from '../comum/combinatoria.js';
import { TOTAL_RESULTADOS } from './constantes.js';

const buf = new Int32Array(6);

/** Posição, na lista de todos os resultados, das 6 dezenas que estão em `buf` (em qualquer ordem). */
function posicao() {
  for (let i = 1; i < 6; i++) {
    const v = buf[i];
    let j = i - 1;
    for (; j >= 0 && buf[j] > v; j--) buf[j + 1] = buf[j];
    buf[j + 1] = v;
  }
  return buf[0] - 1 + comb(buf[1] - 1, 2) + comb(buf[2] - 1, 3) + comb(buf[3] - 1, 4) + comb(buf[4] - 1, 5) + comb(buf[5] - 1, 6);
}

export function chances(jogos) {
  const quadra = new Uint8Array((TOTAL_RESULTADOS >> 3) + 1);
  const quina = new Set();
  const marcar = () => {
    const p = posicao();
    quadra[p >> 3] |= 1 << (p & 7);
    return p;
  };
  const fora = new Int32Array(54);
  for (const jogo of jogos) {
    let f = 0;
    for (let n = 1; n <= 60; n++) if (!jogo.includes(n)) fora[f++] = n;
    buf.set(jogo);
    quina.add(marcar());
    // quina: troca 1 dezena do jogo por 1 de fora
    for (let i = 0; i < 6; i++)
      for (let a = 0; a < 54; a++) {
        buf.set(jogo);
        buf[i] = fora[a];
        quina.add(marcar());
      }
    // quadra: troca 2 dezenas do jogo por 2 de fora
    for (let i = 0; i < 6; i++)
      for (let j = i + 1; j < 6; j++)
        for (let x = 0; x < 54; x++)
          for (let y = x + 1; y < 54; y++) {
            buf.set(jogo);
            buf[i] = fora[x];
            buf[j] = fora[y];
            marcar();
          }
  }
  let comQuadra = 0;
  for (let i = 0; i < quadra.length; i++) {
    let b = quadra[i];
    while (b) {
      b &= b - 1;
      comQuadra++;
    }
  }
  return {
    sena: jogos.length / TOTAL_RESULTADOS,
    quinaOuMais: quina.size / TOTAL_RESULTADOS,
    quadraOuMais: comQuadra / TOTAL_RESULTADOS,
  };
}
