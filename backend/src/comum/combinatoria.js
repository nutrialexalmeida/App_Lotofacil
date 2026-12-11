// Utilidades de combinatória compartilhadas pelos motores de cálculo.
// Jogos da Lotofácil (25 dezenas) cabem em um inteiro de 32 bits: bit n-1 ligado = dezena n.

const MAX_N = 60;

/** Tabela de combinações: C[n][k] = "n escolhe k". */
export const C = (() => {
  const t = [];
  for (let n = 0; n <= MAX_N; n++) {
    t[n] = new Array(MAX_N + 1).fill(0);
    t[n][0] = 1;
    for (let k = 1; k <= n; k++) t[n][k] = t[n - 1][k - 1] + (t[n - 1][k] || 0);
  }
  return t;
})();

/** "n escolhe k", devolvendo 0 fora dos limites. */
export function comb(n, k) {
  return n < 0 || k < 0 || k > n || n > MAX_N ? 0 : C[n][k];
}

/** Quantidade de bits ligados em um inteiro de 32 bits. */
export function popcount(x) {
  x -= (x >>> 1) & 0x55555555;
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
  return Math.imul((x + (x >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24;
}

export function mascara(dezenas) {
  let m = 0;
  for (const n of dezenas) m |= 1 << (n - 1);
  return m;
}

export function dezenas(m, max = 25) {
  const a = [];
  for (let n = 1; n <= max; n++) if (m & (1 << (n - 1))) a.push(n);
  return a;
}

/** Todas as combinações de k dezenas de `lista`, como máscaras, parando em `limite`. */
export function enumerar(lista, k, limite = Infinity) {
  const masks = [];
  const n = lista.length;
  let truncado = false;
  (function rec(inicio, prof, m) {
    if (truncado) return;
    if (prof === k) {
      if (masks.length >= limite) truncado = true;
      else masks.push(m);
      return;
    }
    for (let i = inicio; i <= n - (k - prof) && !truncado; i++) rec(i + 1, prof + 1, m | (1 << (lista[i] - 1)));
  })(0, 0, 0);
  return { masks, truncado };
}

/** `quantidade` combinações distintas de k dezenas de `lista`, sorteadas. */
export function amostrar(lista, k, quantidade, rng) {
  const vistos = new Set();
  const masks = [];
  const a = lista.slice();
  const n = a.length;
  for (let tentativas = 0; masks.length < quantidade && tentativas < quantidade * 40; tentativas++) {
    let m = 0;
    for (let i = 0; i < k; i++) {
      const j = i + ((rng() * (n - i)) | 0);
      const x = a[j];
      a[j] = a[i];
      a[i] = x;
      m |= 1 << (x - 1);
    }
    if (!vistos.has(m)) {
      vistos.add(m);
      masks.push(m);
    }
  }
  return masks;
}

/** Todas as combinações se couberem em `limite`; senão, uma amostra desse tamanho. */
export function combinacoes(lista, k, limite, rng) {
  if (comb(lista.length, k) <= limite) return { masks: enumerar(lista, k).masks, exato: true };
  return { masks: amostrar(lista, k, limite, rng), exato: false };
}
