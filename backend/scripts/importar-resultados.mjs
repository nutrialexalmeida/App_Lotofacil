#!/usr/bin/env node
// Importa resultados da Lotofácil de um arquivo de texto (txt, csv ou tabela em markdown).
// Cada linha aproveitada precisa ter o número do concurso seguido das 15 dezenas.
// Concursos que já existem na base são conferidos: se as dezenas divergirem, nada é gravado.
// Se o arquivo tiver cabeçalho com as colunas de rateio de 15 e 14 acertos (ex.: planilha da
// Caixa), os prêmios também são gravados em src/dados/lotofacil-premios.js, usados no backtest.
// Ver scripts/ler-resultados.mjs para os formatos aceitos.
//
//   npm run importar-resultados -- caminho/do/arquivo.md

import { readFileSync } from 'node:fs';
import { lerBase, gravarBase, validar, lerPremios, gravarPremios } from './arquivo-da-base.mjs';
import { lerArquivoDeResultados } from './ler-resultados.mjs';

const caminho = process.argv[2];
if (!caminho) {
  console.error('Uso: npm run importar-resultados -- caminho/do/arquivo');
  process.exit(1);
}

const base = lerBase();
const novos = new Map();
const rateios = new Map();
const divergentes = [];
let conferidos = 0;
const { linhas, comRateio } = lerArquivoDeResultados(readFileSync(caminho, 'utf8'));
for (const { concurso, dezenas, rateio } of linhas) {
  const d = validar(concurso, dezenas);
  const atual = base.concursos.get(concurso);
  if (!atual) novos.set(concurso, d);
  else if (atual.join() === d.join()) conferidos++;
  else {
    divergentes.push(concurso);
    continue;
  }
  if (rateio) rateios.set(concurso, rateio);
}

console.log(`Arquivo: ${conferidos} concursos conferem com a base, ${novos.size} são novos, ${divergentes.length} divergem.`);
if (comRateio) console.log(`Colunas de rateio encontradas: ${rateios.size} concursos com prêmio de 15 e 14 acertos.`);
if (divergentes.length) {
  console.error(`Divergência nos concursos: ${divergentes.slice(0, 20).join(', ')}. Nada foi gravado.`);
  process.exit(1);
}
if (novos.size) {
  for (const [c, d] of novos) base.concursos.set(c, d);
  const r = gravarBase(base);
  console.log(`Pronto: base com ${r.total} concursos (último: ${r.ultimo}).`);
} else console.log('Nenhum concurso novo.');
if (rateios.size) {
  const premios = lerPremios();
  for (const [c, p] of rateios) premios.premios.set(c, p);
  const r = gravarPremios(premios);
  console.log(`Rateio gravado: ${r.total} concursos com prêmio real.`);
}
