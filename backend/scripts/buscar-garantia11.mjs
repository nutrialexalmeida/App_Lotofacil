// Busca offline do conjunto "pontuar sempre": o menor conjunto de jogos de 15 dezenas que
// garante pelo menos 11 pontos em QUALQUER um dos 3.268.760 resultados possíveis.
//
//   node scripts/buscar-garantia11.mjs [--minutos 5] [--semente 1] [--inicio 40] [--saida arquivo.js] [--forcar]
//
// Etapas:
//   1. construção: parte de jogos espalhados e completa de forma gulosa até cobrir tudo;
//   2. poda: remove jogos que ficaram redundantes;
//   3. redução por busca tabu: tira um jogo e troca dezenas (uma por vez) nos jogos que
//      ficaram até zerar os resultados descobertos; repete enquanto houver tempo.
// O arquivo só é gravado depois de uma conferência exata e independente (varre os 2^25
// inteiros) e só substitui o que já existe se tiver menos jogos (ou com --forcar).

import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { criarRng } from '../src/comum/aleatorio.js';
import { dezenas } from '../src/comum/combinatoria.js';
import { gerarEspalhados } from '../src/lotofacil/espalhamento.js';

const arg = (nome, padrao) => {
  const i = process.argv.indexOf(`--${nome}`);
  return i < 0 ? padrao : process.argv[i + 1];
};
const MINUTOS = Number(arg('minutos', 5));
const SEMENTE = Number(arg('semente', 1));
const INICIO = Number(arg('inicio', 40));
const SAIDA = arg('saida', fileURLToPath(new URL('../src/dados/lotofacil-garantia11.js', import.meta.url)));
const FORCAR = process.argv.includes('--forcar');
const MINIMO = 11;
const TODAS = Array.from({ length: 25 }, (_, i) => i + 1);
const TUDO = (1 << 25) - 1;

const rng = criarRng(SEMENTE);
const fim = Date.now() + MINUTOS * 60000;
const t0 = Date.now();
const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(0)}s s${SEMENTE}]`, ...a);

function pc(x) {
  x -= (x >>> 1) & 0x55555555;
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
  return Math.imul((x + (x >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24;
}

// Universo: todos os resultados possíveis, como máscaras.
const U = new Int32Array(3268760);
{
  let k = 0;
  for (let m = 0; m <= TUDO; m++) if (pc(m) === 15) U[k++] = m;
}
const T = U.length;
const cont = new Uint8Array(T); // quantos jogos premiam cada resultado

/** Conferência exata e independente da busca. */
function descobertosExato(jogos) {
  let n = 0;
  for (let i = 0; i < T; i++) {
    const u = U[i];
    let ok = false;
    for (let j = 0; j < jogos.length && !ok; j++) ok = pc(jogos[j] & u) >= MINIMO;
    if (!ok) n++;
  }
  return n;
}

async function gravar(jogos) {
  const lista = jogos.map((m) => dezenas(m)).sort((a, b) => {
    for (let i = 0; i < 15; i++) if (a[i] !== b[i]) return a[i] - b[i];
    return 0;
  });
  if (descobertosExato(jogos) !== 0 || new Set(jogos).size !== jogos.length || jogos.some((m) => pc(m) !== 15)) {
    log('ERRO: conjunto não passou na conferência exata; nada gravado.');
    return false;
  }
  if (!FORCAR) {
    try {
      const atual = /export const QUANTIDADE = (\d+);/.exec(await readFile(SAIDA, 'utf8'));
      if (atual && Number(atual[1]) <= lista.length) return false;
    } catch {
      // arquivo ainda não existe
    }
  }
  const texto = `// Conjunto "pontuar sempre" da Lotofácil: ${lista.length} jogos de 15 dezenas que garantem pelo menos
// 11 pontos em qualquer um dos 3.268.760 resultados possíveis (conferência exata, resultado
// por resultado). Gerado por scripts/buscar-garantia11.mjs (semente ${SEMENTE}); não edite à mão.
// A garantia não depende de quais dezenas são quais: trocar os rótulos das dezenas (uma
// permutação de 1..25 aplicada a todos os jogos) mantém a cobertura de 100%.

export const QUANTIDADE = ${lista.length};

export default [
${lista.map((j) => `[${j.map((n) => String(n).padStart(2)).join(',')}],`).join('\n')}
];
`;
  await writeFile(SAIDA, texto);
  log(`gravado: ${lista.length} jogos em ${SAIDA}`);
  return true;
}

// ---------- 1. construção ----------
let jogos = gerarEspalhados(TODAS, INICIO, 0, { rng, tempoMs: 5000 });
const aplicar = (m, sinal) => {
  for (let i = 0; i < T; i++) if (pc(U[i] & m) >= MINIMO) cont[i] += sinal;
};
for (const m of jogos) aplicar(m, 1);
const listarDescobertos = () => {
  const a = [];
  for (let i = 0; i < T; i++) if (!cont[i]) a.push(U[i]);
  return a;
};
let falt = listarDescobertos();
log(`${jogos.length} jogos espalhados deixam ${falt.length} resultados descobertos`);
while (falt.length) {
  let melhor = 0;
  let melhorGanho = -1;
  const lim = Math.min(falt.length, 30000);
  for (let t = 0; t < 400; t++) {
    let c = falt[(rng() * falt.length) | 0];
    if (t % 2) {
      // vizinho: troca uma dezena do resultado descoberto por uma de fora
      const dentro = dezenas(c);
      const fora = dezenas(~c & TUDO);
      c = (c & ~(1 << (dentro[(rng() * 15) | 0] - 1))) | (1 << (fora[(rng() * 10) | 0] - 1));
    }
    let g = 0;
    for (let i = 0; i < lim; i++) if (pc(c & falt[i]) >= MINIMO) g++;
    if (g > melhorGanho) {
      melhorGanho = g;
      melhor = c;
    }
  }
  jogos.push(melhor);
  aplicar(melhor, 1);
  falt = listarDescobertos();
}
log(`construção gulosa: ${jogos.length} jogos cobrem tudo`);

// ---------- 2. poda ----------
function podar() {
  for (let j = jogos.length - 1; j >= 0; j--) {
    const m = jogos[j];
    let unico = false;
    for (let i = 0; i < T && !unico; i++) if (cont[i] === 1 && pc(U[i] & m) >= MINIMO) unico = true;
    if (!unico) {
      aplicar(m, -1);
      jogos.splice(j, 1);
    }
  }
}
podar();
log(`depois da poda: ${jogos.length} jogos`);
let recorde = jogos.slice();
await gravar(recorde);

// ---------- 3. redução por busca tabu ----------
// `desc` = resultados descobertos; `um` = resultados premiados por um único jogo.
let desc = [];
let um = [];
function relistar() {
  desc = [];
  um = [];
  for (let i = 0; i < T; i++) {
    const c = cont[i];
    if (c === 0) desc.push(U[i]);
    else if (c === 1) um.push(U[i]);
  }
}
/** Troca o jogo `antigo` por `novo` (diferem em uma dezena) e refaz as listas numa só passada. */
function trocar(antigo, novo) {
  desc = [];
  um = [];
  for (let i = 0; i < T; i++) {
    const u = U[i];
    const a = pc(u & antigo) >= MINIMO;
    const b = pc(u & novo) >= MINIMO;
    let c = cont[i];
    if (a !== b) {
      c += b ? 1 : -1;
      cont[i] = c;
    }
    if (c === 0) desc.push(u);
    else if (c === 1) um.push(u);
  }
}
/** Tira o jogo que deixa menos resultados descobertos. */
function tirarUm() {
  const so = new Int32Array(jogos.length);
  for (const u of um) for (let j = 0; j < jogos.length; j++) if (pc(u & jogos[j]) >= MINIMO) { so[j]++; break; }
  let pior = 0;
  for (let j = 1; j < jogos.length; j++) if (so[j] < so[pior]) pior = j;
  aplicar(jogos[pior], -1);
  jogos.splice(pior, 1);
  relistar();
}

relistar();
tirarUm();
let tabu = new Int32Array(jogos.length * 25); // tabu[j*25+d] = passo até o qual a dezena d não volta ao jogo j
let passo = 0;
let melhorDesc = desc.length;
let semMelhora = 0;
log(`buscando ${jogos.length} jogos: ${desc.length} descobertos`);
const delta = new Int32Array(25 * 25);
while (Date.now() < fim) {
  if (desc.length === 0) {
    recorde = jogos.slice();
    log(`*** ${recorde.length} jogos cobrem tudo (passo ${passo})`);
    await gravar(recorde);
    tirarUm();
    tabu = new Int32Array(jogos.length * 25);
    melhorDesc = desc.length;
    semMelhora = 0;
    log(`buscando ${jogos.length} jogos: ${desc.length} descobertos`);
    continue;
  }
  passo++;
  const K = jogos.length;
  // Para cada jogo, delta[sai*25+entra] = variação de descobertos se trocar a dezena `sai` por `entra`.
  // Um resultado que só este jogo premia, com exatamente 11 pontos, é perdido se sair uma dezena
  // acertada e entrar uma errada; um descoberto com 10 pontos é ganho no caso inverso.
  const donos = Array.from({ length: K }, () => []);
  for (const u of um) for (let j = 0; j < K; j++) {
    const p = pc(u & jogos[j]);
    if (p >= MINIMO) {
      if (p === MINIMO) donos[j].push(u);
      break;
    }
  }
  let melhorJ = -1;
  let melhorSai = 0;
  let melhorEntra = 0;
  let melhorDelta = Infinity;
  let empates = 0;
  for (let j = 0; j < K; j++) {
    const g = jogos[j];
    delta.fill(0);
    for (const u of donos[j]) {
      for (let x = g & u; x; x &= x - 1) {
        const s = 31 - Math.clz32(x & -x);
        for (let y = ~g & ~u & TUDO; y; y &= y - 1) delta[s * 25 + 31 - Math.clz32(y & -y)]++;
      }
    }
    for (const u of desc) {
      if (pc(u & g) !== MINIMO - 1) continue;
      for (let x = g & ~u; x; x &= x - 1) {
        const s = 31 - Math.clz32(x & -x);
        for (let y = ~g & u; y; y &= y - 1) delta[s * 25 + 31 - Math.clz32(y & -y)]--;
      }
    }
    for (let x = g; x; x &= x - 1) {
      const s = 31 - Math.clz32(x & -x);
      for (let y = ~g & TUDO; y; y &= y - 1) {
        const e = 31 - Math.clz32(y & -y);
        const d = delta[s * 25 + e];
        // tabu: a dezena que entra saiu há pouco deste jogo (vale a exceção se bater o recorde)
        if (tabu[j * 25 + e] > passo && desc.length + d >= melhorDesc) continue;
        if (d < melhorDelta) {
          melhorDelta = d;
          empates = 1;
        } else if (d === melhorDelta) empates++;
        else continue;
        if (empates === 1 || rng() * empates < 1) {
          melhorJ = j;
          melhorSai = s;
          melhorEntra = e;
        }
      }
    }
  }
  if (melhorJ < 0) {
    tabu.fill(0);
    continue;
  }
  const antigo = jogos[melhorJ];
  const novo = (antigo & ~(1 << melhorSai)) | (1 << melhorEntra);
  jogos[melhorJ] = novo;
  tabu[melhorJ * 25 + melhorSai] = passo + 6 + ((rng() * 10) | 0);
  trocar(antigo, novo);
  if (desc.length < melhorDesc) {
    melhorDesc = desc.length;
    semMelhora = 0;
  } else semMelhora++;
  if (passo % 200 === 0) log(`passo ${passo}: ${jogos.length} jogos, ${desc.length} descobertos (melhor ${melhorDesc})`);
  // Estagnou: sacode trocando algumas dezenas ao acaso.
  if (semMelhora > 1500) {
    for (let r = 0; r < 4; r++) {
      const j = (rng() * jogos.length) | 0;
      const dentro = dezenas(jogos[j]);
      const fora = dezenas(~jogos[j] & TUDO);
      const n = (jogos[j] & ~(1 << (dentro[(rng() * 15) | 0] - 1))) | (1 << (fora[(rng() * 10) | 0] - 1));
      aplicar(jogos[j], -1);
      aplicar(n, 1);
      jogos[j] = n;
    }
    relistar();
    melhorDesc = desc.length;
    semMelhora = 0;
    log(`sacudida: ${desc.length} descobertos`);
  }
}
log(`fim: melhor conjunto com ${recorde.length} jogos (ainda faltavam ${desc.length} descobertos com ${jogos.length}).`);
