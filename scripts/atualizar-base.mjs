#!/usr/bin/env node
// Atualiza dados/concursos.js com os concursos que faltam, a partir da API
// pública de resultados da Caixa. Não precisa instalar nada: basta Node 18+.
//
//   node scripts/atualizar-base.mjs            busca do último concurso salvo até o mais recente
//   node scripts/atualizar-base.mjs --conferir só mostra o que falta, sem gravar

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ARQUIVO = fileURLToPath(new URL('../dados/concursos.js', import.meta.url));
const API = 'https://servicebus2.caixa.gov.br/portaldeloterias/api/lotofacil';
const LINHA = /^\[\s*(\d+)\s*((?:,\s*\d+\s*){15})\],?\s*$/;

function lerBase() {
  const linhas = readFileSync(ARQUIVO, 'utf8').split('\n');
  const inicio = linhas.findIndex(l => l.startsWith('window.CONCURSOS = ['));
  const fim = linhas.findIndex((l, i) => i > inicio && l.trim() === '];');
  if (inicio < 0 || fim < 0) throw new Error('Formato inesperado em dados/concursos.js');
  const concursos = new Map();
  for (const l of linhas.slice(inicio + 1, fim)) {
    const m = l.match(LINHA);
    if (!m) throw new Error('Linha inválida na base: ' + l);
    concursos.set(Number(m[1]), validar(Number(m[1]), m[2].split(',').slice(1).map(Number)));
  }
  return { linhas, inicio, fim, concursos };
}

function validar(concurso, dezenas) {
  const d = [...dezenas].sort((a, b) => a - b);
  const ok = d.length === 15 && new Set(d).size === 15 &&
    d.every(n => Number.isInteger(n) && n >= 1 && n <= 25);
  if (!ok) throw new Error(`Concurso ${concurso}: dezenas inválidas (${dezenas.join(' ')})`);
  return d;
}

const formatar = (c, d) => `[${c},${d.map(n => String(n).padStart(2, ' ')).join(',')}],`;

async function buscar(concurso = '') {
  const url = concurso ? `${API}/${concurso}` : API;
  for (let tentativa = 1; ; tentativa++) {
    try {
      const r = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const j = await r.json();
      const lista = j.listaDezenas ?? j.dezenasSorteadasOrdemSorteio;
      if (!j.numero || !Array.isArray(lista)) throw new Error('resposta sem resultado');
      return { numero: Number(j.numero), dezenas: validar(j.numero, lista.map(Number)) };
    } catch (e) {
      if (tentativa >= 4) throw new Error(`Falha ao buscar ${url}: ${e.message}`);
      await new Promise(ok => setTimeout(ok, 1500 * tentativa));
    }
  }
}

const soConferir = process.argv.includes('--conferir');
const base = lerBase();
const ultimoSalvo = Math.max(...base.concursos.keys());
const recente = await buscar();
console.log(`Base: ${base.concursos.size} concursos (último: ${ultimoSalvo}). Caixa: último é ${recente.numero}.`);

const faltam = [];
for (let c = 1; c <= recente.numero; c++) if (!base.concursos.has(c)) faltam.push(c);
if (!faltam.length) {
  console.log('A base já está atualizada.');
  process.exit(0);
}
console.log(`Faltam ${faltam.length} concurso(s): ${faltam[0]} a ${faltam.at(-1)}.`);
if (soConferir) process.exit(0);

for (const c of faltam) {
  const r = c === recente.numero ? recente : await buscar(c);
  if (r.numero !== c) throw new Error(`Pedi o concurso ${c} e veio o ${r.numero}`);
  base.concursos.set(c, r.dezenas);
  process.stdout.write(`\rBaixado ${c}`);
}

const corpo = [...base.concursos].sort((a, b) => a[0] - b[0]).map(([c, d]) => formatar(c, d));
const saida = [...base.linhas.slice(0, base.inicio + 1), ...corpo, ...base.linhas.slice(base.fim)];
writeFileSync(ARQUIVO, saida.join('\n'));
console.log(`\nPronto: base com ${base.concursos.size} concursos (último: ${recente.numero}).`);
