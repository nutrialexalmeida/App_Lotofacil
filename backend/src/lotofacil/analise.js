// Leitura do histórico: frequência, atraso e sugestões de dezenas fixas.
// Nada aqui prevê sorteios; são descrições do passado, usadas como ponto de partida.

import { comb, dezenas, mascara } from '../comum/combinatoria.js';
import { criarRng, embaralhar } from '../comum/aleatorio.js';
import { MAX_FIXAS, TOTAL_RESULTADOS } from './constantes.js';

const naBorda = (n) => {
  const l = Math.floor((n - 1) / 5);
  const c = (n - 1) % 5;
  return l === 0 || l === 4 || c === 0 || c === 4;
};

export function frequencias(lista) {
  const f = {};
  for (let n = 1; n <= 25; n++) f[n] = 0;
  for (const d of lista) for (let n = 1; n <= 25; n++) if (d.m & (1 << (n - 1))) f[n]++;
  return f;
}

function sugestoes(freq, lista, F, rng) {
  const porFreq = Object.keys(freq).map(Number).sort((a, b) => freq[b] - freq[a]);
  const quentes = porFreq.slice(0, F);
  const nImpares = Math.round((F * 13) / 25);
  const equilibrada = [
    ...porFreq.filter((n) => n % 2).slice(0, nImpares),
    ...porFreq.filter((n) => !(n % 2)).slice(0, Math.max(0, F - nImpares)),
  ];
  // Cluster: busca gulosa das dezenas que mais saíram juntas no mesmo concurso.
  const cluster = [porFreq[0]];
  let filtro = lista.filter((d) => d.m & (1 << (porFreq[0] - 1)));
  while (cluster.length < F) {
    const cont = new Array(26).fill(0);
    for (const d of filtro) for (let n = 1; n <= 25; n++) if (d.m & (1 << (n - 1)) && !cluster.includes(n)) cont[n]++;
    let melhor = -1;
    for (let n = 1; n <= 25; n++) if (cont[n] > 0 && (melhor < 0 || cont[n] > cont[melhor])) melhor = n;
    if (melhor < 0) break;
    cluster.push(melhor);
    filtro = filtro.filter((d) => d.m & (1 << (melhor - 1)));
  }
  for (const n of porFreq) if (cluster.length < F && !cluster.includes(n)) cluster.push(n);
  const aleatoria = embaralhar(Array.from({ length: 25 }, (_, i) => i + 1), rng).slice(0, F);

  const taxa = (nums) => {
    const m = mascara(nums);
    let c = 0;
    for (const d of lista) if ((d.m & m) === m) c++;
    return lista.length ? c / lista.length : 0;
  };
  return [
    ['quentes', quentes],
    ['equilibrada', equilibrada],
    ['cluster', cluster],
    ['aleatoria', aleatoria],
  ].map(([id, nums]) => ({ id, dezenas: nums.sort((a, b) => a - b), taxaHistorica: taxa(nums) }));
}

export function analisar(lista, { semente } = {}) {
  const rng = criarRng(semente);
  const freq = frequencias(lista);
  const total = lista.length || 1;
  let impares = 0;
  let borda = 0;
  let soma = 0;
  const ultimo = new Array(26).fill(-1);
  lista.forEach((d, i) => {
    for (const n of dezenas(d.m)) {
      if (n % 2) impares++;
      if (naBorda(n)) borda++;
      soma += n;
      ultimo[n] = i;
    }
  });
  const atraso = {};
  for (let n = 1; n <= 25; n++) atraso[n] = total - 1 - ultimo[n];

  const fixas = {};
  for (let F = 1; F <= MAX_FIXAS; F++)
    fixas[F] = { probTeorica: comb(25 - F, 15 - F) / TOTAL_RESULTADOS, sugestoes: sugestoes(freq, lista, F, rng) };

  return {
    concursos: lista.length,
    frequencia: freq,
    atraso,
    mediaImpares: impares / total,
    mediaBorda: borda / total,
    mediaSoma: soma / total,
    fixas,
  };
}
