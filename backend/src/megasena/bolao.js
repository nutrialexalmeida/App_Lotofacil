// Criador de bolão da Mega-Sena.
//
// Cada participante informa 6 dezenas e todos contribuem com o mesmo valor. O orçamento
// compra o máximo de jogos simples (6 dezenas), que é a forma de ter mais combinações
// diferentes: uma aposta de 7 dezenas custa o mesmo que os 7 jogos simples que ela contém,
// mas obriga esses 7 jogos a serem quase iguais.
//
// As dezenas mais votadas aparecem em mais jogos:
//   1. cada dezena recebe um peso = (pessoas que a escolheram) ^ força;
//   2. os pesos viram uma cota de jogos por dezena (a mais votada pode chegar a todos);
//   3. os jogos são montados respeitando exatamente essas cotas;
//   4. trocas de dezenas entre jogos espalham as combinações, sem repetir jogo e sem
//      alterar as cotas.

import { comb } from '../comum/combinatoria.js';
import { criarRng, embaralhar } from '../comum/aleatorio.js';
import { ErroDeEntrada, exigir, inteiro } from '../comum/erros.js';
import { FORCAS, MAX_JOGOS, MAX_PARTICIPANTES, PRECO_JOGO, TOTAL_RESULTADOS, precoDaAposta } from './constantes.js';
import { chances } from './cobertura.js';
import { notaPopularidade, media } from '../comum/popularidade.js';

const MAX_EM_TODOS = 4; // no máximo 4 dezenas em 100% dos jogos, para sobrar variação
const TETO_DEMAIS = 0.8; // as outras dezenas aparecem em no máximo 80% dos jogos

const chave = (jogo) => jogo.join('-');
/** Acima desta fração de dezenas <= 31 entre as escolhidas, o bolão avisa sobre datas (ao acaso: 31/60 ≈ 52%). */
// Ao acaso, 31 de 60 dezenas (~52%) vão até 31; o aviso só aparece com concentração clara em datas.
const LIMIAR_DATAS = 0.7;

/** Distribui 6×G presenças entre as dezenas, proporcionalmente ao peso e dentro dos tetos. */
export function calcularCotas(votos, G, expoente, tetoGeral = 1) {
  const nums = Object.keys(votos).map(Number).sort((a, b) => votos[b] - votos[a] || a - b);
  const total = 6 * G;
  const peso = nums.map((n) => votos[n] ** expoente);
  const teto = nums.map((_, i) => Math.max(1, Math.floor(G * (i < MAX_EM_TODOS ? tetoGeral : Math.min(tetoGeral, TETO_DEMAIS)))));
  const somaTetos = teto.reduce((a, b) => a + b, 0);
  if (somaTetos < total) return null; // dezenas de menos para tantos jogos distintos
  const minimo = nums.length <= total ? 1 : 0; // toda dezena escolhida aparece ao menos uma vez, se couber
  const alvo = (l) => nums.map((_, i) => Math.min(teto[i], Math.max(minimo, l * peso[i])));
  let a = 0;
  let b = total;
  for (let i = 0; i < 60; i++) {
    const meio = (a + b) / 2;
    if (alvo(meio).reduce((x, y) => x + y, 0) < total) a = meio;
    else b = meio;
  }
  const real = alvo(b);
  const cota = real.map(Math.floor);
  let falta = total - cota.reduce((x, y) => x + y, 0);
  const ordem = nums.map((_, i) => i).sort((i, j) => real[j] - cota[j] - (real[i] - cota[i]) || peso[j] - peso[i]);
  for (let volta = 0; falta > 0 && volta < 3; volta++)
    for (const i of ordem) {
      if (falta <= 0) break;
      if (cota[i] < teto[i]) {
        cota[i]++;
        falta--;
      }
    }
  for (let i = 0; falta < 0 && i < 10 * nums.length; i++) {
    const j = ordem[ordem.length - 1 - (i % ordem.length)];
    if (cota[j] > minimo) {
      cota[j]--;
      falta++;
    }
  }
  if (falta !== 0) return null;
  return Object.fromEntries(nums.map((n, i) => [n, cota[i]]));
}

/** Monta G jogos distintos em que cada dezena aparece exatamente `cotas[n]` vezes. */
export function montarJogos(cotas, G, rng, tempoMs = 1200) {
  const resta = { ...cotas };
  const nums = Object.keys(cotas).map(Number);
  const jogos = [];
  // Sempre as 6 dezenas com mais presenças por distribuir (empates sorteados): nunca trava.
  for (let g = 0; g < G; g++) {
    const ordem = embaralhar(nums, rng).sort((a, b) => resta[b] - resta[a]);
    const jogo = ordem.slice(0, 6);
    if (jogo.some((n) => resta[n] <= 0)) return null;
    for (const n of jogo) resta[n]--;
    jogos.push(jogo);
  }

  // par[a*61+b] = em quantos jogos as dezenas a e b aparecem juntas
  const par = new Int32Array(61 * 61);
  const mexer = (jogo, sinal) => {
    for (let i = 0; i < 6; i++)
      for (let j = i + 1; j < 6; j++) {
        par[jogo[i] * 61 + jogo[j]] += sinal;
        par[jogo[j] * 61 + jogo[i]] += sinal;
      }
  };
  const quantos = new Map();
  const somarChave = (jogo, s) => {
    const k = chave(jogo);
    const v = (quantos.get(k) || 0) + s;
    if (v) quantos.set(k, v);
    else quantos.delete(k);
  };
  for (const jogo of jogos) {
    jogo.sort((a, b) => a - b);
    mexer(jogo, 1);
    somarChave(jogo, 1);
  }
  let repetidos = G - quantos.size;

  // Troca a dezena `a` do jogo A pela dezena `b` do jogo B. As cotas não mudam.
  // Aceita se reduz jogos repetidos ou, sem criar repetidos, espalha melhor os pares.
  const limite = Date.now() + tempoMs;
  const maxIter = Math.max(20000, G * 1500);
  let semMelhora = 0;
  for (let it = 0; it < maxIter && G > 1; it++) {
    if ((it & 1023) === 0 && Date.now() > limite) break;
    if (!repetidos && semMelhora > G * 400) break;
    const iA = (rng() * G) | 0;
    let iB = (rng() * (G - 1)) | 0;
    if (iB >= iA) iB++;
    const A = jogos[iA];
    const B = jogos[iB];
    const a = A[(rng() * 6) | 0];
    const b = B[(rng() * 6) | 0];
    if (a === b || A.includes(b) || B.includes(a)) continue;
    let delta = 0; // variação da soma dos quadrados das contagens de pares
    for (const x of A) if (x !== a) delta += -2 * par[a * 61 + x] + 1 + 2 * par[b * 61 + x] + 1;
    for (const y of B) if (y !== b) delta += -2 * par[b * 61 + y] + 1 + 2 * par[a * 61 + y] + 1;
    const novoA = A.map((x) => (x === a ? b : x)).sort((x, y) => x - y);
    const novoB = B.map((y) => (y === b ? a : y)).sort((x, y) => x - y);
    const kA = chave(novoA);
    const kB = chave(novoB);
    const antes = (quantos.get(chave(A)) > 1 ? 1 : 0) + (quantos.get(chave(B)) > 1 ? 1 : 0);
    const depois = (quantos.has(kA) ? 1 : 0) + (quantos.has(kB) ? 1 : 0) + (kA === kB ? 1 : 0);
    const aceita = depois < antes || (depois === 0 && antes === 0 && (delta < 0 || (delta === 0 && rng() < 0.3)));
    if (!aceita) {
      semMelhora++;
      continue;
    }
    if (delta < 0 || depois < antes) semMelhora = 0;
    else semMelhora++;
    mexer(A, -1);
    mexer(B, -1);
    somarChave(A, -1);
    somarChave(B, -1);
    jogos[iA] = novoA;
    jogos[iB] = novoB;
    mexer(novoA, 1);
    mexer(novoB, 1);
    somarChave(novoA, 1);
    somarChave(novoB, 1);
    repetidos = G - quantos.size;
  }
  return repetidos ? null : jogos;
}

function lerParticipantes(lista) {
  exigir(Array.isArray(lista) && lista.length >= 1 && lista.length <= MAX_PARTICIPANTES, `Informe de 1 a ${MAX_PARTICIPANTES} participantes.`);
  return lista.map((p, i) => {
    const nome = String(p?.nome ?? '').trim().slice(0, 60) || `Participante ${i + 1}`;
    const dz = p?.dezenas;
    exigir(
      Array.isArray(dz) && dz.length === 6 && new Set(dz).size === 6 && dz.every((n) => Number.isInteger(n) && n >= 1 && n <= 60),
      `${nome}: informe 6 dezenas diferentes entre 1 e 60.`,
    );
    return { nome, dezenas: [...dz].sort((a, b) => a - b) };
  });
}

export function criarBolao(e = {}) {
  const participantes = lerParticipantes(e.participantes);
  const valorPorPessoa = Number(e.valorPorPessoa);
  exigir(Number.isFinite(valorPorPessoa) && valorPorPessoa > 0 && valorPorPessoa <= 1e6, 'Informe o valor da contribuição de cada pessoa.');
  const precoJogo = e.precoJogo == null ? PRECO_JOGO : Number(e.precoJogo);
  exigir(Number.isFinite(precoJogo) && precoJogo >= 1 && precoJogo <= 1000, 'Preço do jogo inválido.');
  const forca = e.forca in FORCAS ? e.forca : 'forte';
  const incluirOriginais = Boolean(e.incluirOriginais);
  if (e.semente != null) inteiro(e.semente, 'Semente', 0, 0xffffffff);
  const rng = criarRng(e.semente);
  const avisos = [];

  const arrecadado = Math.round(participantes.length * valorPorPessoa * 100) / 100;
  const cabem = Math.floor((arrecadado + 1e-9) / precoJogo);
  exigir(cabem >= 1, `O valor arrecadado (R$ ${arrecadado.toFixed(2)}) não paga nem um jogo de R$ ${precoJogo.toFixed(2)}.`);

  const votos = {};
  for (const p of participantes) for (const n of p.dezenas) votos[n] = (votos[n] || 0) + 1;
  const escolhidas = Object.keys(votos).length;

  let G = Math.min(cabem, MAX_JOGOS);
  if (cabem > MAX_JOGOS) avisos.push(`O orçamento paga ${cabem} jogos, mas o limite do sistema é ${MAX_JOGOS} por bolão.`);
  const distintosPossiveis = comb(escolhidas, 6);
  if (G > distintosPossiveis) {
    avisos.push(`Com ${escolhidas} dezenas escolhidas só existem ${distintosPossiveis} jogos diferentes; o restante do orçamento sobra.`);
    G = distintosPossiveis;
  }

  // Jogos originais dos participantes entram primeiro, se pedido e se couberem.
  let originais = [];
  if (incluirOriginais) {
    const unicos = [...new Map(participantes.map((p) => [chave(p.dezenas), p.dezenas])).values()];
    if (unicos.length <= G) originais = unicos;
    else avisos.push('O orçamento não paga o jogo original de todos; os jogos foram montados só pelas dezenas mais votadas.');
  }

  let jogos = null;
  const restantes = G - originais.length;
  if (restantes === 0) jogos = [];
  // Se as cotas pedirem jogos repetidos, afrouxa o teto das dezenas mais votadas e tenta de novo.
  for (let teto = 1; jogos === null && teto >= 0.3; teto -= 0.1) {
    const cotas = calcularCotas(votos, restantes, FORCAS[forca], teto);
    if (!cotas) continue;
    for (let tentativa = 0; tentativa < 3 && jogos === null; tentativa++) {
      const montados = montarJogos(cotas, restantes, rng, 900);
      if (!montados) continue;
      const usados = new Set(originais.map(chave));
      if (montados.every((j) => !usados.has(chave(j)))) jogos = montados;
    }
    if (jogos && teto < 1) avisos.push('Para não repetir jogos, as dezenas mais votadas não puderam entrar em todos eles.');
  }
  // Último recurso (quase todas as combinações possíveis serão usadas): lista todas as
  // combinações das dezenas escolhidas e fica com as de maior peso.
  if (jogos === null && distintosPossiveis <= 200000) {
    const nums = Object.keys(votos).map(Number).sort((x, y) => x - y);
    const usados = new Set(originais.map(chave));
    const todas = [];
    (function rec(inicio, atual, pesoTotal) {
      if (atual.length === 6) {
        if (!usados.has(chave(atual))) todas.push({ jogo: [...atual], peso: pesoTotal + rng() * 1e-6 });
        return;
      }
      for (let i = inicio; i <= nums.length - (6 - atual.length); i++) {
        atual.push(nums[i]);
        rec(i + 1, atual, pesoTotal + votos[nums[i]] ** FORCAS[forca]);
        atual.pop();
      }
    })(0, [], 0);
    jogos = todas.sort((x, y) => y.peso - x.peso).slice(0, restantes).map((t) => t.jogo);
  }
  if (jogos === null) throw new ErroDeEntrada('Não foi possível montar jogos distintos com essas dezenas. Peça dezenas mais variadas ou reduza o valor.');

  jogos = [...originais, ...jogos].map((j) => [...j].sort((a, b) => a - b)).sort((x, y) => {
    for (let i = 0; i < 6; i++) if (x[i] !== y[i]) return x[i] - y[i];
    return 0;
  });
  G = jogos.length;

  const todasEscolhas = participantes.flatMap((p) => p.dezenas);
  const fracaoDatas = todasEscolhas.filter((n) => n <= 31).length / todasEscolhas.length;
  if (fracaoDatas > LIMIAR_DATAS)
    avisos.push(
      `${Math.round(fracaoDatas * 100)}% das dezenas escolhidas vão até 31, faixa das datas de aniversário, a mais apostada. ` +
        'Isso não muda a chance de ganhar, mas se o bolão acertar, o prêmio tende a ser dividido com mais gente.',
    );
  const popularidade = jogos.map((j) => notaPopularidade(j, 'megasena'));

  const presenca = {};
  for (const j of jogos) for (const n of j) presenca[n] = (presenca[n] || 0) + 1;
  const custo = Math.round(G * precoJogo * 100) / 100;
  const dezenas = Object.keys(votos).map(Number).sort((a, b) => votos[b] - votos[a] || a - b)
    .map((n) => ({ dezena: n, votos: votos[n], jogos: presenca[n] || 0, fracao: (presenca[n] || 0) / G }));

  return {
    resumo: {
      participantes: participantes.length,
      valorPorPessoa,
      arrecadado,
      precoJogo,
      jogos: G,
      custo,
      sobra: Math.round((arrecadado - custo) * 100) / 100,
      cotaPorPessoa: 1 / participantes.length,
      dezenasEscolhidas: escolhidas,
      forca,
      originaisIncluidos: originais.length,
      totalResultados: TOTAL_RESULTADOS,
    },
    jogos,
    popularidade,
    popularidadeMedia: media(popularidade),
    dezenas,
    participantes: participantes.map((p) => ({
      ...p,
      presenca: p.dezenas.map((n) => presenca[n] || 0),
      melhorJogo: Math.max(...jogos.map((j) => j.filter((n) => p.dezenas.includes(n)).length)),
    })),
    chances: chances(jogos),
    tabelaDePrecos: [6, 7, 8, 9, 10].map((n) => ({ dezenas: n, combinacoes: comb(n, 6), preco: precoDaAposta(n, precoJogo) })),
    avisos,
  };
}
