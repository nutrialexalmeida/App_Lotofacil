import { comb } from '../comum/combinatoria.js';

export const DEZENAS = 25;
export const POR_JOGO = 15;
export const PRECO_APOSTA = 3.5;
export const TOTAL_RESULTADOS = comb(DEZENAS, POR_JOGO); // 3.268.760
export const MAX_FIXAS = 5;
export const MAX_JOGOS = 3000;
export const JANELA_5_ANOS = 1560;

/** Prêmios fixos; 14 e 15 pontos variam por concurso e são informados pelo usuário. */
export const PREMIOS_FIXOS = { 11: 7, 12: 14, 13: 35 };
export const PREMIOS_PADRAO = { ...PREMIOS_FIXOS, 14: 1500, 15: 1700000 };

/** Garantias de fechamento: "g pontos se t das dezenas sorteadas estiverem no pool". */
export const ALVOS = [
  { id: '14-15', g: 14, t: 15 },
  { id: '13-15', g: 13, t: 15 },
  { id: '13-14', g: 13, t: 14 },
  { id: '12-14', g: 12, t: 14 },
  { id: '12-13', g: 12, t: 13 },
  { id: '11-13', g: 11, t: 13 },
].map((a) => ({ ...a, label: `${a.g} se acertar ${a.t} das N` }));
