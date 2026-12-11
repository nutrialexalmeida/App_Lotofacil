// Base histórica de concursos da Lotofácil, em memória, como máscaras de bits.

import CONCURSOS from '../dados/lotofacil-concursos.js';
import { mascara } from '../comum/combinatoria.js';
import { exigir } from '../comum/erros.js';
import { JANELA_5_ANOS } from './constantes.js';

const BASE = CONCURSOS.map(([c, ...dz]) => ({ c, m: mascara(dz) }));

export const ultimoConcurso = () => BASE[BASE.length - 1].c;
export const totalNaBase = () => BASE.length;
export const concursosBrutos = () => CONCURSOS;

export function validarDezenas(dz, quantidade, nome = 'jogo') {
  exigir(
    Array.isArray(dz) && dz.length === quantidade && new Set(dz).size === quantidade &&
      dz.every((n) => Number.isInteger(n) && n >= 1 && n <= 25),
    `${nome}: informe ${quantidade} dezenas distintas entre 1 e 25.`,
  );
  return dz;
}

/** Base + sorteios que o usuário adicionou na sessão (`extras`: [[concurso, d1..d15], ...]). */
export function concursos(extras = []) {
  if (!extras || !extras.length) return BASE;
  exigir(Array.isArray(extras) && extras.length <= 5000, 'Lista de sorteios adicionais inválida.');
  const mapa = new Map(BASE.map((d) => [d.c, d]));
  for (const linha of extras) {
    exigir(Array.isArray(linha) && Number.isInteger(linha[0]) && linha[0] > 0, 'Sorteio adicional sem número de concurso.');
    mapa.set(linha[0], { c: linha[0], m: mascara(validarDezenas(linha.slice(1), 15, `Concurso ${linha[0]}`)) });
  }
  return [...mapa.values()].sort((a, b) => a.c - b.c);
}

/** Recorte do histórico: '5a' = últimos ~5 anos, 'tudo' = todos os concursos. */
export function janela(lista, periodo = '5a') {
  return periodo === 'tudo' ? lista : lista.slice(-Math.min(JANELA_5_ANOS, lista.length));
}
