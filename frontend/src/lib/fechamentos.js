// Garantias de fechamento (os ids vêm de GET /api/lotofacil/config → alvos) com o texto
// simples de cada uma e o tamanho de grupo recomendado.
// `jogosPorGrupo`: quantos jogos o backend precisou para fechar 100% da garantia, medido com
// grupos de 16 a 20 dezenas (orçamentos até 40 jogos). Serve para sugerir valor e grupo.

export const FECHAMENTOS = {
  '14-15': { grupo: 18, jogosPorGrupo: { 16: 1, 17: 8, 18: 24 } },
  '13-15': { grupo: 18, jogosPorGrupo: { 16: 1, 17: 1, 18: 6, 19: 14 } },
  '13-14': { grupo: 18, jogosPorGrupo: { 16: 1, 17: 8, 18: 20 } },
  '12-14': { grupo: 19, jogosPorGrupo: { 16: 1, 17: 1, 18: 5, 19: 8, 20: 27 } },
  '12-13': { grupo: 18, jogosPorGrupo: { 16: 1, 17: 7, 18: 18 } },
  '11-13': { grupo: 19, jogosPorGrupo: { 16: 1, 17: 1, 18: 5, 19: 5, 20: 19 } },
};

export const nomeFechamento = (a) => `${a.g} se acertar ${a.t}`;

/** "Se 15 das dezenas sorteadas estiverem no seu grupo, pelo menos um jogo faz 14 pontos." */
export function fraseFechamento(a) {
  const quantas = a.t === 15 ? 'as 15 dezenas sorteadas estiverem' : `${a.t} das 15 dezenas sorteadas estiverem`;
  return `Se ${quantas} no seu grupo, pelo menos um jogo faz ${a.g} pontos.`;
}

/** Quantos jogos fecham a garantia com um grupo de `n` dezenas, se medido; senão null. */
export const jogosParaFechar = (id, n) => FECHAMENTOS[id]?.jogosPorGrupo[n] ?? null;

/** Lê "14-15" como { id, g: 14, t: 15 }. */
export function lerAlvo(id) {
  const m = /^(\d+)-(\d+)$/.exec(id || '');
  return m ? { id, g: +m[1], t: +m[2] } : null;
}
