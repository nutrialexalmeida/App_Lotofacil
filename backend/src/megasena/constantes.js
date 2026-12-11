import { comb } from '../comum/combinatoria.js';

export const DEZENAS = 60;
export const POR_JOGO = 6;
export const PRECO_JOGO = 6; // aposta simples de 6 dezenas, em reais
export const TOTAL_RESULTADOS = comb(DEZENAS, POR_JOGO); // 50.063.860
export const MAX_PARTICIPANTES = 200;
export const MAX_JOGOS = 2000;

/** Preço oficial de uma aposta com `n` dezenas: paga-se cada combinação de 6 que ela contém. */
export const precoDaAposta = (n, precoJogo = PRECO_JOGO) => comb(n, POR_JOGO) * precoJogo;

/** Peso de uma dezena = votos elevado ao expoente da força escolhida. */
export const FORCAS = { leve: 1, media: 2, forte: 3 };

/**
 * Retorno médio aproximado de quina + quadra, por real apostado.
 * Pela regra de distribuição, 43,35% da arrecadação vira prêmio e 38% disso vai para quina e
 * quadra (19% cada). Como o rateio é entre os ganhadores, em média cada real apostado devolve
 * 0,4335 × 0,38 ≈ R$ 0,165 nessas faixas (≈ R$ 0,99 num jogo de R$ 6). É um valor bruto, sem
 * imposto de renda, coerente com o cálculo da sena, que também ignora imposto e divisão.
 * Conferir se a regra de distribuição mudar.
 */
export const PARTE_PREMIOS = 0.4335;
export const PARTE_QUINA_QUADRA = 0.38;
export const RETORNO_QUINA_QUADRA_POR_REAL = PARTE_PREMIOS * PARTE_QUINA_QUADRA;
