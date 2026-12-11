#!/usr/bin/env node
// Importa resultados da Lotofácil de um arquivo de texto (txt, csv ou tabela em markdown).
// Cada linha aproveitada precisa ter o número do concurso seguido das 15 dezenas.
// Concursos que já existem na base são conferidos: se as dezenas divergirem, nada é gravado.
//
//   npm run importar-resultados -- caminho/do/arquivo.md

import { readFileSync } from 'node:fs';
import { lerBase, gravarBase, validar } from './arquivo-da-base.mjs';

const caminho = process.argv[2];
if (!caminho) {
  console.error('Uso: npm run importar-resultados -- caminho/do/arquivo');
  process.exit(1);
}

const base = lerBase();
const novos = new Map();
const divergentes = [];
let conferidos = 0;
for (const linha of readFileSync(caminho, 'utf8').split('\n')) {
  const nums = (linha.match(/\d+/g) || []).map(Number);
  if (nums.length !== 16) continue; // cabeçalhos, separadores e texto livre
  const [concurso, ...dezenas] = nums;
  const d = validar(concurso, dezenas);
  const atual = base.concursos.get(concurso);
  if (!atual) novos.set(concurso, d);
  else if (atual.join() === d.join()) conferidos++;
  else divergentes.push(concurso);
}

console.log(`Arquivo: ${conferidos} concursos conferem com a base, ${novos.size} são novos, ${divergentes.length} divergem.`);
if (divergentes.length) {
  console.error(`Divergência nos concursos: ${divergentes.slice(0, 20).join(', ')}. Nada foi gravado.`);
  process.exit(1);
}
if (!novos.size) {
  console.log('Nada a acrescentar.');
  process.exit(0);
}
for (const [c, d] of novos) base.concursos.set(c, d);
const r = gravarBase(base);
console.log(`Pronto: base com ${r.total} concursos (último: ${r.ultimo}).`);
