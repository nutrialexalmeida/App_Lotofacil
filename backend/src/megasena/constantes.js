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
