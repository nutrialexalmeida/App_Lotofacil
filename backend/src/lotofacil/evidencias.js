// Evidências: o histórico da Lotofácil permite prever alguma coisa?
//
// Duas medições, ambas sobre a base de concursos:
//   1. uniformidade: as 25 dezenas saíram com frequência compatível com sorteio honesto?
//      (qui-quadrado com a correção para sorteio sem reposição);
//   2. regras de previsão em teste "walk-forward": a cada concurso, cada regra monta um jogo
//      usando SÓ os concursos anteriores, e contamos os acertos. Por puro acaso a média é 9.
//
// Para responder rápido, as contagens são acumuladas (prefixos) em vez de recontadas a cada concurso.

import { comb } from '../comum/combinatoria.js';
import { criarRng } from '../comum/aleatorio.js';
import { TOTAL_RESULTADOS } from './constantes.js';

const INICIO = 300; // primeiros concursos servem só de histórico para as regras
const JANELA_MARKOV = 300;
const SEMENTE = 20240611;
const MEDIA_ACASO = 9; // 15 × 15/25
const VARIANCIA_ACASO = 1.5; // hipergeométrica: 15 × 0,6 × 0,4 × (10/24)
/** |z| a partir do qual um resultado é significativo a 5% depois de 8 comparações (Bonferroni). */
export const LIMIAR_Z = 2.7344;

const ESTRATEGIAS = [
  ['quentes-tudo', 'Mais sorteadas de todo o histórico', 'As 15 dezenas que mais saíram em todos os concursos anteriores.'],
  ['quentes-50', 'Mais sorteadas dos últimos 50', 'As 15 dezenas que mais saíram nos 50 concursos anteriores.'],
  ['quentes-10', 'Mais sorteadas dos últimos 10', 'As 15 dezenas que mais saíram nos 10 concursos anteriores.'],
  ['frias-50', 'Menos sorteadas dos últimos 50', 'As 15 dezenas que menos saíram nos 50 concursos anteriores.'],
  ['atrasadas', 'Mais atrasadas', 'As 15 dezenas que estão há mais concursos sem sair.'],
  ['repetir-anterior', 'Repetir o resultado anterior', 'Joga exatamente as 15 dezenas do concurso anterior.'],
  ['markov', 'Markov', 'Chance de cada dezena sair dado que saiu (ou não) no concurso anterior, medida nos 300 concursos anteriores.'],
  ['aleatorio', 'Aleatório (controle)', 'Quinze dezenas ao acaso, com semente fixa. Serve de régua: é o que o acaso faz.'],
];

function lnGama(x) {
  const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.001208650973866179, -0.000005395239384953];
  let y = x;
  let tmp = x + 5.5;
  tmp -= (x + 0.5) * Math.log(tmp);
  let ser = 1.000000000190015;
  for (const c of g) ser += c / ++y;
  return -tmp + Math.log((2.5066282746310005 * ser) / x);
}

/** Gama incompleta regularizada superior Q(a, x): série para x pequeno, fração contínua para x grande. */
export function gamaQ(a, x) {
  if (x <= 0) return 1;
  if (x < a + 1) {
    let soma = 1 / a;
    let termo = soma;
    for (let n = 1; n < 500; n++) {
      termo *= x / (a + n);
      soma += termo;
      if (Math.abs(termo) < Math.abs(soma) * 1e-15) break;
    }
    return 1 - soma * Math.exp(-x + a * Math.log(x) - lnGama(a));
  }
  const MINUSCULO = 1e-300;
  let b = x + 1 - a;
  let c = 1 / MINUSCULO;
  let d = 1 / b;
  let h = d;
  for (let i = 1; i < 500; i++) {
    const an = -i * (i - a);
    b += 2;
    d = an * d + b;
    if (Math.abs(d) < MINUSCULO) d = MINUSCULO;
    c = b + an / c;
    if (Math.abs(c) < MINUSCULO) c = MINUSCULO;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < 1e-15) break;
  }
  return Math.exp(-x + a * Math.log(x) - lnGama(a)) * h;
}

/** P(χ² com `gl` graus de liberdade >= x). */
export const pValorQui2 = (x, gl) => gamaQ(gl / 2, x / 2);

function uniformidade(lista) {
  const n = lista.length;
  const f = new Array(25).fill(0);
  for (const d of lista) for (let i = 0; i < 25; i++) if (d.m & (1 << i)) f[i]++;
  const esperado = (n * 15) / 25;
  // Sorteio sem reposição: a variância de cada contagem é e·(1 − 15/25), e como as 25 contagens
  // somam sempre 15n, a soma dos desvios padronizados vale (25/24)·χ²(24) — daí o fator 24/25.
  let qui2 = 0;
  for (const v of f) qui2 += (v - esperado) ** 2 / (esperado * (1 - 15 / 25));
  qui2 *= 24 / 25;
  const pValor = pValorQui2(qui2, 24);
  let mais = 0;
  let menos = 0;
  for (let i = 1; i < 25; i++) {
    if (f[i] > f[mais]) mais = i;
    if (f[i] < f[menos]) menos = i;
  }
  const pct = pValor < 0.001 ? 'menos de 0,1' : (pValor * 100).toFixed(1).replace('.', ',');
  const leitura = pValor >= 0.05
    ? `As diferenças entre as dezenas são do tamanho que o acaso produz: em sorteios honestos, uma diferença igual ou maior apareceria em ${pct}% das vezes. Não há dezena "quente" nem "fria" de verdade.`
    : `As frequências variaram mais do que o acaso costuma produzir (isso aconteceria em ${pct}% das vezes em sorteios honestos). É um desvio do passado; o teste das regras de previsão abaixo mostra se dá para aproveitar.`;
  return {
    qui2,
    grausDeLiberdade: 24,
    pValor,
    esperado,
    maisSorteada: { dezena: mais + 1, vezes: f[mais] },
    menosSorteada: { dezena: menos + 1, vezes: f[menos] },
    leitura,
  };
}

function popcount(x) {
  x -= (x >>> 1) & 0x55555555;
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
  return Math.imul((x + (x >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24;
}

export function calcularEvidencias(lista) {
  const n = lista.length;
  const M = Int32Array.from(lista, (d) => d.m);
  const unif = uniformidade(lista);
  const N = Math.max(0, n - INICIO);

  // Prefixos: acum[t*25+x] = vezes que a dezena x saiu nos concursos [0, t).
  // Para o Markov, por estado s do concurso anterior (0 = não saiu, 1 = saiu):
  // vezesEstado = transições que partiram de s; saiuDepois = das quais a dezena saiu em seguida.
  const acum = new Int32Array((n + 1) * 25);
  const vezesEstado = new Int32Array((n + 1) * 50);
  const saiuDepois = new Int32Array((n + 1) * 50);
  for (let t = 0; t < n; t++) {
    const m = M[t];
    const ant = t > 0 ? M[t - 1] : 0;
    for (let x = 0; x < 25; x++) {
      const saiu = (m >>> x) & 1;
      acum[(t + 1) * 25 + x] = acum[t * 25 + x] + saiu;
      for (let s = 0; s < 2; s++) {
        const k = x * 2 + s;
        const conta = t > 0 && ((ant >>> x) & 1) === s ? 1 : 0;
        vezesEstado[(t + 1) * 50 + k] = vezesEstado[t * 50 + k] + conta;
        saiuDepois[(t + 1) * 50 + k] = saiuDepois[t * 50 + k] + (conta & saiu);
      }
    }
  }

  const rng = criarRng(SEMENTE);
  const nota = new Float64Array(25);
  const ordem = new Int32Array(25);
  /** Máscara das 15 dezenas de maior nota; empates decididos por um ruído mínimo sorteado. */
  const melhores15 = () => {
    for (let x = 0; x < 25; x++) {
      nota[x] += rng() * 1e-7;
      ordem[x] = x;
    }
    // ordenação por inserção, decrescente
    for (let i = 1; i < 25; i++) {
      const v = ordem[i];
      let j = i - 1;
      for (; j >= 0 && nota[ordem[j]] < nota[v]; j--) ordem[j + 1] = ordem[j];
      ordem[j + 1] = v;
    }
    let m = 0;
    for (let i = 0; i < 15; i++) m |= 1 << ordem[i];
    return m;
  };
  const janela = (t, tamanho, sinal) => {
    const a = t * 25;
    const b = (t - tamanho) * 25;
    for (let x = 0; x < 25; x++) nota[x] = sinal * (acum[a + x] - acum[b + x]);
    return melhores15();
  };
  const ultimaVez = new Int32Array(25).fill(-1);
  const regras = [
    (t) => janela(t, t, 1),
    (t) => janela(t, 50, 1),
    (t) => janela(t, 10, 1),
    (t) => janela(t, 50, -1),
    (t) => {
      for (let x = 0; x < 25; x++) nota[x] = t - ultimaVez[x];
      return melhores15();
    },
    (t) => M[t - 1],
    (t) => {
      const a = t * 50;
      const b = Math.max(1, t - JANELA_MARKOV) * 50;
      const ant = M[t - 1];
      for (let x = 0; x < 25; x++) {
        const k = x * 2 + ((ant >>> x) & 1);
        const vezes = vezesEstado[a + k] - vezesEstado[b + k];
        nota[x] = vezes ? (saiuDepois[a + k] - saiuDepois[b + k]) / vezes : 0.6;
      }
      return melhores15();
    },
    () => {
      for (let x = 0; x < 25; x++) nota[x] = rng();
      return melhores15();
    },
  ];

  const soma = new Float64Array(regras.length);
  const com11 = new Int32Array(regras.length);
  const com13 = new Int32Array(regras.length);
  for (let t = 0; t < n; t++) {
    if (t >= INICIO)
      for (let r = 0; r < regras.length; r++) {
        const pontos = popcount(regras[r](t) & M[t]);
        soma[r] += pontos;
        if (pontos >= 11) com11[r]++;
        if (pontos >= 13) com13[r]++;
      }
    for (let x = 0; x < 25; x++) if ((M[t] >>> x) & 1) ultimaVez[x] = t;
  }

  const erroPadrao = Math.sqrt(VARIANCIA_ACASO / (N || 1));
  const estrategias = ESTRATEGIAS.map(([id, nome, descricao], r) => {
    const mediaAcertos = N ? soma[r] / N : 0;
    const z = N ? (mediaAcertos - MEDIA_ACASO) / erroPadrao : 0;
    return { id, nome, descricao, mediaAcertos, z, chance11: N ? com11[r] / N : 0, vezes13ouMais: com13[r], significativo: Math.abs(z) > LIMIAR_Z };
  });
  const previsoes = estrategias.filter((e) => e.id !== 'aleatorio');
  const melhorGanhoEmPontos = Math.max(...previsoes.map((e) => e.mediaAcertos - MEDIA_ACASO));
  const acima = previsoes.filter((e) => e.significativo && e.z > 0);
  const abaixo = previsoes.filter((e) => e.significativo && e.z < 0);
  const num = (v, casas) => v.toFixed(casas).replace('.', ',');
  let conclusao;
  if (!acima.length) {
    conclusao = `Nenhuma das ${previsoes.length} regras de previsão bateu o acaso em ${N} concursos de teste: a melhor ficou ${num(Math.abs(melhorGanhoEmPontos), 3)} ponto ${melhorGanhoEmPontos >= 0 ? 'acima' : 'abaixo'} da média de 9 acertos que qualquer jogo faz, dentro da oscilação normal. O histórico descreve o passado, mas não ajuda a escolher dezenas; o que dá para controlar é quantos jogos fazer e como espalhá-los.`;
    if (abaixo.length) conclusao += ` (${abaixo.map((e) => e.nome).join(', ')} ficou abaixo do acaso além da oscilação esperada, o que também não se aproveita.)`;
  } else {
    conclusao = `Em ${N} concursos de teste, ${acima.map((e) => e.nome).join(', ')} ficou acima do acaso além do limiar corrigido para 8 comparações (ganho de ${num(melhorGanhoEmPontos, 3)} ponto sobre a média de 9). É um ganho pequeno, medido no passado, e pode não se repetir.`;
  }

  return {
    concursos: n,
    teorico: { mediaAcertos: MEDIA_ACASO, chance11: chanceTeorica(11) },
    uniformidade: unif,
    estrategias,
    testados: N,
    limiarZ: LIMIAR_Z,
    melhorGanhoEmPontos,
    conclusao,
  };
}

function chanceTeorica(minimo) {
  let s = 0;
  for (let p = minimo; p <= 15; p++) s += comb(15, p) * comb(10, 15 - p);
  return s / TOTAL_RESULTADOS;
}
