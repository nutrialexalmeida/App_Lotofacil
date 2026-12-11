// Na tela, um conjunto de dezenas da Lotofácil é guardado como máscara de bits
// (bit n-1 ligado = dezena n marcada). A API recebe e devolve listas de dezenas.

export function popcount(x) {
  let c = 0;
  while (x) {
    x &= x - 1;
    c++;
  }
  return c;
}

export function maskToNums(m) {
  const a = [];
  for (let n = 1; n <= 25; n++) if (m & (1 << (n - 1))) a.push(n);
  return a;
}

export function numsToMask(a) {
  let m = 0;
  for (const n of a) m |= 1 << (n - 1);
  return m;
}
