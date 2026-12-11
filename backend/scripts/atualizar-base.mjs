#!/usr/bin/env node
// Baixa da API pública de resultados da Caixa os concursos que faltam na base.
// A Caixa recusa acessos de servidores em nuvem fora do Brasil: rode em um computador no país.
//
//   npm run atualizar-base               busca do último concurso salvo até o mais recente
//   npm run atualizar-base -- --conferir só mostra o que falta, sem gravar

import { lerBase, gravarBase, validar } from './arquivo-da-base.mjs';

const API = 'https://servicebus2.caixa.gov.br/portaldeloterias/api/lotofacil';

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
      await new Promise((ok) => setTimeout(ok, 1500 * tentativa));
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
const r = gravarBase(base);
console.log(`\nPronto: base com ${r.total} concursos (último: ${r.ultimo}).`);
