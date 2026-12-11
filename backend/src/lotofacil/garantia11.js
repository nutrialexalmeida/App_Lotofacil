// Conjunto "pontuar sempre": jogos que garantem pelo menos 11 pontos em qualquer resultado,
// e a conferência exata dessa cobertura (resultado por resultado).

import JOGOS_BASE from '../dados/lotofacil-garantia11.js';
import { mascara, dezenas } from '../comum/combinatoria.js';
import { criarRng, embaralhar } from '../comum/aleatorio.js';
import { exigir, inteiro } from '../comum/erros.js';
import { TOTAL_RESULTADOS } from './constantes.js';

const LIMITE_25_BITS = 1 << 25;
const paraMascara = (j) => (typeof j === 'number' ? j : mascara(j));

/**
 * Em quantos dos 3.268.760 resultados possíveis pelo menos um jogo faz `minimo` pontos ou mais.
 * `jogos` pode vir como máscaras ou como listas de dezenas. Percorre todas as máscaras de
 * 15 bits em ordem crescente (truque de Gosper) e para no primeiro jogo que premia.
 */
export function coberturaExata(jogos, minimo = 11) {
  const J = Int32Array.from(jogos, paraMascara);
  const n = J.length;
  let cobertos = 0;
  let ultimo = 0; // o jogo que premiou o resultado anterior costuma premiar o seguinte
  for (let x = (1 << 15) - 1; x < LIMITE_25_BITS; ) {
    let v = x & J[ultimo];
    v -= (v >>> 1) & 0x55555555;
    v = (v & 0x33333333) + ((v >>> 2) & 0x33333333);
    if ((Math.imul((v + (v >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24) >= minimo) cobertos++;
    else
      for (let j = 0; j < n; j++) {
        v = x & J[j];
        v -= (v >>> 1) & 0x55555555;
        v = (v & 0x33333333) + ((v >>> 2) & 0x33333333);
        if ((Math.imul((v + (v >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24) >= minimo) {
          cobertos++;
          ultimo = j;
          break;
        }
      }
    // próxima máscara com a mesma quantidade de bits
    const c = x & -x;
    const r = x + c;
    x = (((r ^ x) >>> 2) / c) | r;
  }
  return { cobertos, total: TOTAL_RESULTADOS, fracao: cobertos / TOTAL_RESULTADOS };
}

/** Fração de `sorteios` aleatórios (semente fixa) em que algum jogo faz `minimo` ou mais. */
export function coberturaAmostrada(jogos, minimo = 11, sorteios = 200000, semente = 20240611) {
  const J = Int32Array.from(jogos, paraMascara);
  const n = J.length;
  const rng = criarRng(semente);
  const a = Int32Array.from({ length: 25 }, (_, i) => 1 << i);
  let cobertos = 0;
  for (let s = 0; s < sorteios; s++) {
    let x = 0;
    for (let i = 0; i < 15; i++) {
      const j = i + ((rng() * (25 - i)) | 0);
      const t = a[j];
      a[j] = a[i];
      a[i] = t;
      x |= t;
    }
    for (let j = 0; j < n; j++) {
      let v = x & J[j];
      v -= (v >>> 1) & 0x55555555;
      v = (v & 0x33333333) + ((v >>> 2) & 0x33333333);
      if ((Math.imul((v + (v >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24) >= minimo) {
        cobertos++;
        break;
      }
    }
  }
  return { cobertos, total: sorteios, fracao: cobertos / sorteios };
}

const LIMITE_EXATO = 80; // até aqui a conta exata responde rápido; acima, Monte Carlo

/** Chance de pelo menos um dos jogos fazer 11+ num sorteio qualquer. */
export function chancePremiar(jogos) {
  if (jogos.length <= LIMITE_EXATO) return { fracao: coberturaExata(jogos, 11).fracao, exata: true };
  return { fracao: coberturaAmostrada(jogos, 11).fracao, exata: false };
}

/**
 * O conjunto salvo, opcionalmente com as dezenas reetiquetadas. Trocar os rótulos das dezenas
 * (a mesma permutação de 1..25 em todos os jogos) não altera a garantia.
 *  - `preferidas`: dezenas que devem aparecer em mais jogos; recebem os rótulos das dezenas
 *    mais frequentes do conjunto, na ordem informada;
 *  - `semente`: embaralha os rótulos restantes (sem semente e sem preferidas, devolve o conjunto salvo).
 */
export function jogosPontuarSempre({ semente, preferidas } = {}) {
  const pref = preferidas ?? [];
  exigir(
    Array.isArray(pref) && pref.length <= 25 && new Set(pref).size === pref.length &&
      pref.every((n) => Number.isInteger(n) && n >= 1 && n <= 25),
    'Dezenas preferidas: informe dezenas distintas entre 1 e 25.',
  );
  if (semente != null) inteiro(semente, 'Semente', 0, 0xffffffff);
  if (semente == null && !pref.length) return JOGOS_BASE.map((j) => j.slice());

  const vezes = new Array(26).fill(0);
  for (const j of JOGOS_BASE) for (const n of j) vezes[n]++;
  let origem = Array.from({ length: 25 }, (_, i) => i + 1);
  let destino = origem.filter((n) => !pref.includes(n));
  if (semente != null) {
    const rng = criarRng(semente);
    origem = embaralhar(origem, rng);
    destino = embaralhar(destino, rng);
  }
  // as dezenas originais mais frequentes (empates na ordem sorteada) recebem as preferidas
  origem = origem.map((n, i) => ({ n, i })).sort((a, b) => (pref.length ? vezes[b.n] - vezes[a.n] : 0) || a.i - b.i).map((o) => o.n);
  destino = [...pref, ...destino];
  const troca = new Array(26);
  origem.forEach((n, i) => (troca[n] = destino[i]));
  return JOGOS_BASE.map((j) => dezenas(mascara(j.map((n) => troca[n]))))
    .sort((a, b) => {
      for (let i = 0; i < 15; i++) if (a[i] !== b[i]) return a[i] - b[i];
      return 0;
    });
}
