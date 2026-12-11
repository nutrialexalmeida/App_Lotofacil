// Cruzamento do histórico: as 15 dezenas que mais saíram e as combinações de 13, 14 e 15
// dezenas que apareceram juntas em mais de um concurso.
//
// Cada sorteio contém 1 combinação de 15, 15 de 14 e 105 de 13 dezenas. Contando em quantos
// concursos cada uma apareceu, sobram as que se repetiram.

import { dezenas } from '../comum/combinatoria.js';
import { frequencias } from './analise.js';

const MAX_LISTA = 30;

function repetidas(lista, tirar) {
  const onde = new Map(); // máscara da combinação -> concursos em que apareceu
  const anotar = (m, c) => {
    const v = onde.get(m);
    if (v) v.push(c);
    else onde.set(m, [c]);
  };
  for (const d of lista) {
    const bits = [];
    for (let i = 0; i < 25; i++) if (d.m & (1 << i)) bits.push(1 << i);
    if (tirar === 0) anotar(d.m, d.c);
    else if (tirar === 1) for (const b of bits) anotar(d.m & ~b, d.c);
    else for (let i = 0; i < 15; i++) for (let j = i + 1; j < 15; j++) anotar(d.m & ~bits[i] & ~bits[j], d.c);
  }
  const achadas = [];
  let maximo = 1;
  for (const [m, concursos] of onde) {
    if (concursos.length < 2) continue;
    if (concursos.length > maximo) maximo = concursos.length;
    achadas.push({ m, concursos });
  }
  achadas.sort((a, b) => b.concursos.length - a.concursos.length || b.concursos.at(-1) - a.concursos.at(-1));
  return {
    total: achadas.length, // quantas combinações diferentes se repetiram
    maisVezes: achadas.length ? maximo : 0,
    lista: achadas.slice(0, MAX_LISTA).map((a) => ({ dezenas: dezenas(a.m), vezes: a.concursos.length, concursos: a.concursos })),
  };
}

export function cruzamento(lista) {
  const freq = frequencias(lista);
  const total = lista.length || 1;
  const ordem = Object.keys(freq).map(Number).sort((a, b) => freq[b] - freq[a] || a - b);
  const top = ordem.slice(0, 15);
  const mTop = top.reduce((m, n) => m | (1 << (n - 1)), 0);
  // como o jogo formado pelas 15 mais sorteadas teria se saído no próprio histórico
  const acertos = {};
  let melhor = 0;
  for (const d of lista) {
    let x = d.m & mTop;
    let s = 0;
    while (x) {
      x &= x - 1;
      s++;
    }
    acertos[s] = (acertos[s] || 0) + 1;
    if (s > melhor) melhor = s;
  }
  return {
    concursos: lista.length,
    maisSorteadas: {
      dezenas: [...top].sort((a, b) => a - b), // em ordem crescente
      ranking: top.map((n) => ({ dezena: n, vezes: freq[n], fracao: freq[n] / total })), // da que mais saiu para a que menos saiu
      menosSorteadas: ordem.slice(15).map((n) => ({ dezena: n, vezes: freq[n], fracao: freq[n] / total })),
      acertosNoHistorico: acertos,
      melhorPontuacao: melhor,
    },
    repetidos: { 15: repetidas(lista, 0), 14: repetidas(lista, 1), 13: repetidas(lista, 2) },
  };
}
