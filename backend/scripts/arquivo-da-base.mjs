// Leitura e gravação de backend/src/dados/lotofacil-concursos.js, usadas pelos scripts de atualização.

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const ARQUIVO = fileURLToPath(new URL('../src/dados/lotofacil-concursos.js', import.meta.url));
export const ARQUIVO_PREMIOS = fileURLToPath(new URL('../src/dados/lotofacil-premios.js', import.meta.url));
const LINHA = /^\[\s*(\d+)\s*((?:,\s*\d+\s*){15})\],?\s*$/;

export function validar(concurso, dezenas) {
  const d = [...dezenas].sort((a, b) => a - b);
  const ok = d.length === 15 && new Set(d).size === 15 && d.every((n) => Number.isInteger(n) && n >= 1 && n <= 25);
  if (!ok) throw new Error(`Concurso ${concurso}: dezenas inválidas (${dezenas.join(' ')})`);
  return d;
}

export function lerBase() {
  const linhas = readFileSync(ARQUIVO, 'utf8').split('\n');
  const inicio = linhas.findIndex((l) => l.startsWith('export default ['));
  const fim = linhas.findIndex((l, i) => i > inicio && l.trim() === '];');
  if (inicio < 0 || fim < 0) throw new Error('Formato inesperado em ' + ARQUIVO);
  const concursos = new Map();
  for (const l of linhas.slice(inicio + 1, fim)) {
    const m = l.match(LINHA);
    if (!m) throw new Error('Linha inválida na base: ' + l);
    concursos.set(Number(m[1]), validar(Number(m[1]), m[2].split(',').slice(1).map(Number)));
  }
  return { linhas, inicio, fim, concursos };
}

export function gravarBase(base) {
  const numeros = [...base.concursos.keys()].sort((a, b) => a - b);
  const buracos = [];
  for (let c = numeros[0]; c <= numeros.at(-1); c++) if (!base.concursos.has(c)) buracos.push(c);
  if (buracos.length) throw new Error(`A base ficaria com concursos faltando: ${buracos.slice(0, 10).join(', ')}`);
  const corpo = numeros.map((c) => `[${c},${base.concursos.get(c).map((n) => String(n).padStart(2, ' ')).join(',')}],`);
  writeFileSync(ARQUIVO, [...base.linhas.slice(0, base.inicio + 1), ...corpo, ...base.linhas.slice(base.fim)].join('\n'));
  return { total: numeros.length, ultimo: numeros.at(-1) };
}

const LINHA_PREMIO = /^\s*(\d+)\s*:\s*\[\s*([\d.]+)\s*,\s*([\d.]+)\s*\],?\s*$/;

/** Lê o rateio salvo: { linhas, inicio, fim, premios: Map(concurso -> [prêmio 15, prêmio 14]) }. */
export function lerPremios(arquivo = ARQUIVO_PREMIOS) {
  const linhas = readFileSync(arquivo, 'utf8').split('\n');
  const inicio = linhas.findIndex((l) => l.startsWith('export default {'));
  const fim = linhas.findIndex((l, i) => i > inicio && l.trim() === '};');
  if (inicio < 0 || fim < 0) throw new Error('Formato inesperado em ' + arquivo);
  const premios = new Map();
  for (const l of linhas.slice(inicio + 1, fim)) {
    if (!l.trim()) continue;
    const m = l.match(LINHA_PREMIO);
    if (!m) throw new Error('Linha inválida no rateio: ' + l);
    premios.set(Number(m[1]), [Number(m[2]), Number(m[3])]);
  }
  return { linhas, inicio, fim, premios, arquivo };
}

export function gravarPremios(base) {
  const numeros = [...base.premios.keys()].sort((a, b) => a - b);
  const corpo = numeros.map((c) => `${c}: [${base.premios.get(c).join(', ')}],`);
  writeFileSync(base.arquivo, [...base.linhas.slice(0, base.inicio + 1), ...corpo, ...base.linhas.slice(base.fim)].join('\n'));
  return { total: numeros.length };
}
