// Etiqueta de quanto um jogo é "disputado": nota de 0 a 100 de quão parecido ele é com os
// jogos que muita gente faz. Jogo muito disputado divide o prêmio com mais ganhadores.
export function faixaDeDisputa(nota) {
  if (typeof nota !== 'number') return null;
  if (nota < 34) return { classe: 'pouco', texto: 'pouco disputado' };
  if (nota <= 66) return { classe: 'comum', texto: 'comum' };
  return { classe: 'muito', texto: 'muito disputado' };
}

export default function Disputa({ nota }) {
  const f = faixaDeDisputa(nota);
  return f ? <span className={'pill disputa ' + f.classe}>{f.texto}</span> : null;
}
