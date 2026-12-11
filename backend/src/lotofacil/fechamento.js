// Estratégia "fechamento" (covering design): com B jogos, garantir pelo menos `g` pontos
// sempre que `t` das dezenas sorteadas estiverem dentro do pool.
//
// O "universo" são todas as combinações de t dezenas do pool; um jogo "cobre" uma combinação
// quando tem pelo menos g dezenas dela. O objetivo é cobrir o universo com o menor número de
// jogos. O algoritmo:
//   1. guloso preguiçoso: a cada passo escolhe o jogo que cobre mais combinações ainda
//      descobertas, reavaliando só os candidatos que ainda podem ser os melhores;
//   2. candidatos dirigidos: quando o pool é grande demais para listar todos os jogos,
//      cria a cada passo jogos montados em volta de combinações ainda descobertas;
//   3. poda: remove jogos que ficaram redundantes;
//   4. trocas: se a cobertura não fechou, tenta trocar jogos por outros que cubram mais;
//   5. o orçamento que sobrar vira jogos espalhados.

import { comb, popcount, combinacoes, mascara } from '../comum/combinatoria.js';
import { criarRng } from '../comum/aleatorio.js';
import { gerarEspalhados } from './espalhamento.js';

const ORCAMENTO_OPERACOES = 220e6; // limite de candidatos × universo, para responder em ~1 s
const UNIVERSO_MAX = 60000;

function contarBits(linha, mascaraLivre, W) {
  let s = 0;
  for (let w = 0; w < W; w++) s += popcount(linha[w] & mascaraLivre[w]);
  return s;
}

export function gerarFechamento(pool, B, g, t, mascaraFixas = 0, opcoes = {}) {
  const { rng = criarRng(), tempoMs = 1500, espalhar = {} } = opcoes;
  const inicio = Date.now();
  const k = 15 - popcount(mascaraFixas);
  const livres = pool.filter((n) => !(mascaraFixas & (1 << (n - 1))));

  const universo = combinacoes(pool, t, UNIVERSO_MAX, rng);
  const univ = universo.masks;
  const U = univ.length;
  const W = (U + 31) >>> 5;

  const totalCand = k <= 0 ? 1 : comb(livres.length, k);
  const limiteCand = Math.max(1500, Math.min(30000, Math.floor(ORCAMENTO_OPERACOES / U)));
  const candidatos = k <= 0 ? { masks: [0], exato: true } : combinacoes(livres, k, limiteCand, rng);
  const cand = candidatos.masks.map((m) => m | mascaraFixas);
  const Cn = cand.length;

  const linhaDe = (m) => {
    const linha = new Uint32Array(W);
    for (let u = 0; u < U; u++) if (popcount(m & univ[u]) >= g) linha[u >>> 5] |= 1 << (u & 31);
    return linha;
  };

  // Linha de cada candidato: bit u ligado = cobre a combinação u do universo.
  const linhas = new Array(Cn);
  const teto = new Int32Array(Cn); // limite superior do ganho de cada candidato
  const todos = new Uint32Array(W).fill(0xffffffff);
  if (U & 31) todos[W - 1] = (1 << (U & 31)) - 1;
  for (let c = 0; c < Cn; c++) {
    linhas[c] = linhaDe(cand[c]);
    teto[c] = contarBits(linhas[c], todos, W);
  }

  const descoberto = todos.slice();
  let faltam = U;
  const escolhidos = []; // { m, linha }
  const usado = new Uint8Array(Cn);

  // Fila de prioridade (heap de máximo) pelos tetos de ganho.
  const heap = Array.from({ length: Cn }, (_, c) => c).sort((a, b) => teto[b] - teto[a]);
  const descer = (i) => {
    const n = heap.length;
    for (;;) {
      let maior = i;
      const e = 2 * i + 1;
      const d = e + 1;
      if (e < n && teto[heap[e]] > teto[heap[maior]]) maior = e;
      if (d < n && teto[heap[d]] > teto[heap[maior]]) maior = d;
      if (maior === i) return;
      [heap[i], heap[maior]] = [heap[maior], heap[i]];
      i = maior;
    }
  };
  for (let i = (heap.length >> 1) - 1; i >= 0; i--) descer(i);

  const melhorEstatico = () => {
    while (heap.length) {
      const c = heap[0];
      if (usado[c]) {
        heap[0] = heap[heap.length - 1];
        heap.pop();
        descer(0);
        continue;
      }
      const ganho = contarBits(linhas[c], descoberto, W);
      const eraTeto = teto[c];
      teto[c] = ganho;
      descer(0);
      if (heap[0] === c || ganho >= eraTeto) return { c, ganho };
    }
    return { c: -1, ganho: 0 };
  };

  // Jogo montado em volta de uma combinação ainda descoberta, para pools grandes.
  const dirigidos = candidatos.exato ? 0 : Math.max(0, Math.min(48, Math.floor(ORCAMENTO_OPERACOES / (Math.max(1, B) * U * 2))));
  const jogoDirigido = () => {
    let u = (rng() * U) | 0;
    for (let i = 0; i < U && !(descoberto[u >>> 5] & (1 << (u & 31))); i++) u = (u + 1) % U;
    const alvo = livres.filter((n) => univ[u] & (1 << (n - 1)));
    const resto = livres.filter((n) => !(univ[u] & (1 << (n - 1))));
    const ordem = [...sortear(alvo, rng), ...sortear(resto, rng)].slice(0, k);
    return mascara(ordem) | mascaraFixas;
  };

  const adicionar = (m, linha) => {
    escolhidos.push({ m, linha });
    for (let w = 0; w < W; w++) {
      faltam -= popcount(descoberto[w] & linha[w]);
      descoberto[w] &= ~linha[w];
    }
  };

  const jaTem = new Set();
  while (escolhidos.length < B && faltam > 0) {
    const est = melhorEstatico();
    let melhor = est.c >= 0 ? { m: cand[est.c], linha: linhas[est.c], ganho: est.ganho, c: est.c } : null;
    for (let i = 0; i < dirigidos; i++) {
      const m = jogoDirigido();
      if (jaTem.has(m)) continue;
      const linha = linhaDe(m);
      const ganho = contarBits(linha, descoberto, W);
      if (!melhor || ganho > melhor.ganho) melhor = { m, linha, ganho, c: -1 };
    }
    if (!melhor || melhor.ganho <= 0 || jaTem.has(melhor.m)) break;
    if (melhor.c >= 0) usado[melhor.c] = 1;
    jaTem.add(melhor.m);
    adicionar(melhor.m, melhor.linha);
  }

  // Quantos jogos escolhidos cobrem cada combinação (para poda e trocas).
  const vezes = new Uint16Array(U);
  const contar = (linha, sinal) => {
    for (let u = 0; u < U; u++) if (linha[u >>> 5] & (1 << (u & 31))) vezes[u] += sinal;
  };
  for (const e of escolhidos) contar(e.linha, 1);

  // Poda: um jogo é redundante se tudo o que ele cobre também é coberto por outro.
  for (let i = escolhidos.length - 1; i >= 0; i--) {
    const { linha } = escolhidos[i];
    let unico = false;
    for (let u = 0; u < U && !unico; u++) if (linha[u >>> 5] & (1 << (u & 31)) && vezes[u] === 1) unico = true;
    if (!unico) {
      contar(linha, -1);
      jaTem.delete(escolhidos[i].m);
      escolhidos.splice(i, 1);
    }
  }

  // Trocas: sem cobertura total, tenta substituir cada jogo por um candidato que cubra mais.
  if (faltam > 0) {
    const livre = new Uint32Array(W);
    let melhorou = true;
    while (melhorou && Date.now() - inicio < tempoMs) {
      melhorou = false;
      for (let i = 0; i < escolhidos.length && Date.now() - inicio < tempoMs; i++) {
        const atual = escolhidos[i];
        // combinações que ficariam livres sem este jogo: as descobertas + as que só ele cobre
        livre.set(descoberto);
        let perde = 0;
        for (let u = 0; u < U; u++)
          if (atual.linha[u >>> 5] & (1 << (u & 31)) && vezes[u] === 1) {
            livre[u >>> 5] |= 1 << (u & 31);
            perde++;
          }
        let melhorC = -1;
        let melhorGanho = perde;
        for (let c = 0; c < Cn; c++) {
          if (jaTem.has(cand[c])) continue;
          const ganho = contarBits(linhas[c], livre, W);
          if (ganho > melhorGanho) {
            melhorGanho = ganho;
            melhorC = c;
          }
        }
        if (melhorC < 0) continue;
        contar(atual.linha, -1);
        jaTem.delete(atual.m);
        escolhidos[i] = { m: cand[melhorC], linha: linhas[melhorC] };
        jaTem.add(cand[melhorC]);
        contar(linhas[melhorC], 1);
        faltam = 0;
        for (let u = 0; u < U; u++) {
          const bit = 1 << (u & 31);
          if (vezes[u]) descoberto[u >>> 5] &= ~bit;
          else {
            descoberto[u >>> 5] |= bit;
            faltam++;
          }
        }
        melhorou = true;
      }
    }
  }

  const usados = escolhidos.length;
  const jogos = escolhidos.map((e) => e.m);
  if (jogos.length < B) jogos.push(...gerarEspalhados(pool, B - jogos.length, mascaraFixas, { ...espalhar, rng, iniciais: jogos, tempoMs: 300 }));

  return {
    jogos,
    cobertura: (U - faltam) / U,
    completo: faltam === 0,
    usados,
    pedidos: B,
    exato: universo.exato, // false = cobertura medida numa amostra do universo
  };
}

function sortear(lista, rng) {
  const a = lista.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = (rng() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
