// Fórmulas fechadas usadas só para exibir números na tela (EV, chance do gatilho, etc.).
// A geração de jogos, o backtest e a análise do histórico ficam no backend.

export const BASE = 3.5; // preço da aposta simples da Lotofácil
export const TOTAL = 3268760; // resultados possíveis: C(25,15)

/** Cb[n][k] = "n escolhe k". */
export const Cb = (() => {
  const t = [];
  for (let n = 0; n <= 25; n++) {
    t[n] = [];
    for (let k = 0; k <= 25; k++) t[n][k] = k > n ? 0 : k === 0 || k === n ? 1 : t[n - 1][k - 1] + t[n - 1][k];
  }
  return t;
})();

/** Probabilidade de um jogo simples fazer exatamente s pontos. */
export const pScore = (s) => (Cb[15][s] * Cb[10][15 - s]) / TOTAL;

/** Probabilidade de pelo menos t das sorteadas caírem num pool de N dezenas. */
export function pTrig(N, t) {
  let s = 0;
  for (let j = t; j <= Math.min(15, N); j++) s += (Cb[N][j] * Cb[25 - N][15 - j]) / TOTAL;
  return s;
}

// Montagem do pool a partir da frequência histórica (que vem da API).
export function poolByFreq(freq, size) {
  return Object.keys(freq)
    .map(Number)
    .sort((a, b) => freq[b] - freq[a])
    .slice(0, size)
    .sort((a, b) => a - b);
}

export function poolBalanced(freq, size) {
  const byF = Object.keys(freq)
    .map(Number)
    .sort((a, b) => freq[b] - freq[a]);
  const odd = byF.filter((n) => n % 2);
  const even = byF.filter((n) => !(n % 2));
  const out = [];
  let oi = 0;
  let ei = 0;
  const tOdd = Math.round(size * 0.52);
  while (out.length < size) {
    if ((out.filter((x) => x % 2).length < tOdd && oi < odd.length) || ei >= even.length) out.push(odd[oi++]);
    else out.push(even[ei++]);
  }
  return out.sort((a, b) => a - b);
}

export function poolRandom(size) {
  const a = Array.from({ length: 25 }, (_, i) => i + 1);
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, size).sort((x, y) => x - y);
}
