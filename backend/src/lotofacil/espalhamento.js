// Estratégia "espalhar": escolhe jogos que se sobrepõem o mínimo possível, para que a
// chance de pelo menos um jogo premiar seja a maior que o orçamento permite.
//
// Dois jogos que compartilham muitas dezenas premiam nos mesmos resultados — é cobertura
// paga em dobro. A tabela de desperdício mede exatamente quantos resultados dois jogos com
// `v` dezenas em comum premiam juntos, em cada faixa (11 a 14 pontos). O algoritmo escolhe
// os jogos que minimizam a soma desse desperdício e depois refina a escolha por trocas.

import { comb, popcount, amostrar, enumerar } from '../comum/combinatoria.js';
import { criarRng } from '../comum/aleatorio.js';

/** Peso de cada faixa de pontos no desperdício (13 e 14 pesam mais: são o alvo do app). */
export const PESOS = { 11: 1, 12: 2, 13: 4, 14: 40 };

/** Resultados que dois jogos com `v` dezenas em comum premiam ao mesmo tempo com >= q pontos. */
function resultadosEmComum(v, q) {
  const so = 15 - v; // dezenas exclusivas de cada jogo
  const fora = v - 5; // dezenas que não estão em nenhum dos dois
  let total = 0;
  for (let x = 0; x <= v; x++)
    for (let y = 0; y <= so; y++) {
      if (x + y < q) continue;
      for (let z = 0; z <= so; z++) {
        if (x + z < q) continue;
        const w = 15 - x - y - z;
        if (w < 0 || w > fora) continue;
        total += comb(v, x) * comb(so, y) * comb(so, z) * comb(fora, w);
      }
    }
  return total;
}

/** Tabela de desperdício para pesos por faixa: t[v] = custo de dois jogos com v dezenas em comum. */
export function tabelaDesperdicio(pesos = PESOS) {
  const t = new Float64Array(16);
  for (let v = 5; v <= 15; v++) {
    for (const q of [11, 12, 13, 14]) {
      let cobre = 0;
      for (let s = q; s <= 15; s++) cobre += comb(15, s) * comb(10, 15 - s);
      t[v] += ((pesos[q] || 0) * resultadosEmComum(v, q)) / cobre;
    }
  }
  return t;
}

/** DESPERDICIO[v] = custo de ter dois jogos com v dezenas em comum (v de 5 a 15). */
export const DESPERDICIO = tabelaDesperdicio(PESOS);

/**
 * Pesos do objetivo "valor": proporcionais aos prêmios de cada faixa (11 = 1), para que o
 * desperdício meça reais pagos em dobro em vez de chances repetidas.
 */
export function pesosPorValor(premios) {
  const base = premios[11] || 7;
  return { 11: 1, 12: (premios[12] || 14) / base, 13: (premios[13] || 35) / base, 14: (premios[14] || 1500) / base };
}

/**
 * Gera até `quantidade` jogos distintos de 15 dezenas dentro do `pool`, todos contendo as fixas.
 * `iniciais` são jogos já escolhidos (ex.: os de um fechamento) que os novos devem evitar repetir.
 * Opcionais: `desperdicio` (tabela de tabelaDesperdicio, padrão DESPERDICIO) e `penalidade`
 * (função máscara -> custo extra somado ao desperdício de cada candidato, ex.: popularidade).
 */
export function gerarEspalhados(pool, quantidade, mascaraFixas = 0, opcoes = {}) {
  const { rng = criarRng(), iniciais = [], tempoMs = 1500, desperdicio = DESPERDICIO, penalidade = null } = opcoes;
  const k = 15 - popcount(mascaraFixas);
  const livres = pool.filter((n) => !(mascaraFixas & (1 << (n - 1))));
  if (k <= 0) return iniciais.length ? [] : [mascaraFixas];

  const total = comb(livres.length, k);
  const ja = new Set(iniciais);
  let cand;
  if (total <= 60000) cand = enumerar(livres, k).masks;
  else cand = amostrar(livres, k, Math.min(total, Math.max(4000, Math.min(30000, quantidade * 40))), rng);
  cand = cand.map((m) => m | mascaraFixas).filter((m) => !ja.has(m));

  const S = cand.length;
  const G = Math.min(quantidade, S);
  if (G <= 0) return [];
  const custo = new Float64Array(S); // desperdício de cada candidato contra os já escolhidos
  const extra = new Float64Array(S); // penalidade fixa de cada candidato (0 sem penalidade)
  if (penalidade) for (let c = 0; c < S; c++) extra[c] = penalidade(cand[c]);
  const usado = new Uint8Array(S);
  const escolhidos = [];

  const somar = (m, sinal, pular) => {
    for (let c = 0; c < S; c++) if (c !== pular) custo[c] += sinal * desperdicio[popcount(cand[c] & m)];
  };
  const melhorLivre = () => {
    let melhor = -1;
    let menor = Infinity;
    for (let c = 0; c < S; c++)
      if (!usado[c] && custo[c] + extra[c] < menor) {
        menor = custo[c] + extra[c];
        melhor = c;
      }
    return melhor;
  };

  for (const m of iniciais) somar(m, 1, -1);
  while (escolhidos.length < G) {
    const c = escolhidos.length || iniciais.length ? melhorLivre() : (rng() * S) | 0;
    usado[c] = 1;
    escolhidos.push(c);
    somar(cand[c], 1, c);
  }

  // Refino: troca cada jogo pelo candidato que menos desperdiça dado o restante, até estabilizar.
  const limite = Date.now() + tempoMs;
  for (let rodada = 0; rodada < 6 && G < S; rodada++) {
    let trocas = 0;
    for (let i = 0; i < G && Date.now() < limite; i++) {
      const atual = escolhidos[i];
      somar(cand[atual], -1, atual);
      usado[atual] = 0;
      const novo = melhorLivre();
      const fica = custo[novo] + extra[novo] < custo[atual] + extra[atual] - 1e-12 ? novo : atual;
      if (fica !== atual) trocas++;
      usado[fica] = 1;
      escolhidos[i] = fica;
      somar(cand[fica], 1, fica);
    }
    if (!trocas || Date.now() >= limite) break;
  }
  return escolhidos.map((c) => cand[c]);
}
