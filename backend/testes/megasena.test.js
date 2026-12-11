import test from 'node:test';
import assert from 'node:assert/strict';
import { criarBolao, calcularCotas, montarJogos } from '../src/megasena/bolao.js';
import { chances } from '../src/megasena/cobertura.js';
import { precoDaAposta } from '../src/megasena/constantes.js';
import { criarRng } from '../src/comum/aleatorio.js';
import { ErroDeEntrada } from '../src/comum/erros.js';

const pessoas = [
  { nome: 'Ana', dezenas: [40, 1, 2, 3, 4, 5] },
  { nome: 'Bia', dezenas: [40, 11, 12, 13, 14, 15] },
  { nome: 'Caio', dezenas: [40, 21, 22, 23, 24, 25] },
  { nome: 'Duda', dezenas: [5, 31, 32, 33, 34, 35] },
];

test('preços oficiais das apostas', () => {
  assert.equal(precoDaAposta(6), 6);
  assert.equal(precoDaAposta(7), 42);
  assert.equal(precoDaAposta(8), 168);
});

test('cotas somam 6 por jogo e respeitam os votos', () => {
  const votos = { 40: 3, 5: 2, 1: 1, 2: 1, 3: 1, 4: 1, 11: 1, 12: 1, 13: 1 };
  const cotas = calcularCotas(votos, 10, 3);
  assert.equal(Object.values(cotas).reduce((a, b) => a + b, 0), 60);
  assert.equal(cotas[40], 10);
  assert.ok(cotas[5] > cotas[1]);
  assert.ok(Object.values(cotas).every((c) => c >= 1 && c <= 10));
});

test('montagem respeita exatamente as cotas, sem repetir jogo', () => {
  const votos = {};
  for (const p of pessoas) for (const n of p.dezenas) votos[n] = (votos[n] || 0) + 1;
  const cotas = calcularCotas(votos, 20, 3);
  const jogos = montarJogos(cotas, 20, criarRng(4));
  assert.equal(new Set(jogos.map((j) => j.join())).size, 20);
  const conta = {};
  for (const j of jogos) {
    assert.equal(new Set(j).size, 6);
    for (const n of j) conta[n] = (conta[n] || 0) + 1;
  }
  assert.deepEqual(conta, cotas);
});

test('bolão: orçamento, dezena repetida em todos os jogos e todas as dezenas presentes', () => {
  const b = criarBolao({ participantes: pessoas, valorPorPessoa: 31, semente: 7 });
  assert.equal(b.resumo.arrecadado, 124);
  assert.equal(b.resumo.jogos, 20);
  assert.equal(b.resumo.custo, 120);
  assert.equal(b.resumo.sobra, 4);
  assert.equal(new Set(b.jogos.map((j) => j.join())).size, 20);
  assert.ok(b.jogos.every((j) => j.includes(40)), 'a dezena escolhida por 3 pessoas entra em todos');
  assert.ok(b.dezenas.every((d) => d.jogos >= 1));
  assert.equal(b.dezenas[0].dezena, 40);
  const cinco = b.dezenas.find((d) => d.dezena === 5);
  assert.ok(cinco.jogos > b.dezenas.at(-1).jogos);
  assert.equal(b.chances.sena, 20 / 50063860);
  assert.ok(b.chances.quadraOuMais > b.chances.quinaOuMais && b.chances.quinaOuMais > b.chances.sena);
});

test('bolão: força leve espalha mais e jogos originais podem ser incluídos', () => {
  const leve = criarBolao({ participantes: pessoas, valorPorPessoa: 30, forca: 'leve', semente: 7 });
  const forte = criarBolao({ participantes: pessoas, valorPorPessoa: 30, forca: 'forte', semente: 7 });
  const de40 = (b) => b.dezenas.find((d) => d.dezena === 40).jogos;
  assert.ok(de40(leve) < de40(forte));
  const orig = criarBolao({ participantes: pessoas, valorPorPessoa: 30, incluirOriginais: true, semente: 7 });
  for (const p of pessoas) assert.ok(orig.jogos.some((j) => j.join() === [...p.dezenas].sort((a, b) => a - b).join()));
  assert.equal(new Set(orig.jogos.map((j) => j.join())).size, orig.jogos.length);
});

test('bolão: poucas dezenas limitam os jogos distintos e a sobra aparece', () => {
  const iguais = [
    { dezenas: [1, 2, 3, 4, 5, 6] },
    { dezenas: [1, 2, 3, 4, 5, 7] },
  ];
  const b = criarBolao({ participantes: iguais, valorPorPessoa: 300, semente: 1 });
  assert.equal(b.resumo.jogos, 7); // C(7,6)
  assert.equal(b.resumo.sobra, 600 - 42);
  assert.ok(b.avisos.length > 0);
});

test('bolão rejeita entradas inválidas', () => {
  assert.throws(() => criarBolao({ participantes: [], valorPorPessoa: 10 }), ErroDeEntrada);
  assert.throws(() => criarBolao({ participantes: [{ dezenas: [1, 1, 2, 3, 4, 5] }], valorPorPessoa: 10 }), ErroDeEntrada);
  assert.throws(() => criarBolao({ participantes: [{ dezenas: [1, 2, 3, 4, 5, 61] }], valorPorPessoa: 10 }), ErroDeEntrada);
  assert.throws(() => criarBolao({ participantes: pessoas, valorPorPessoa: 1 }), ErroDeEntrada);
});

test('chances exatas de um único jogo', () => {
  const c = chances([[1, 2, 3, 4, 5, 6]]);
  assert.ok(Math.abs(c.quinaOuMais - 325 / 50063860) < 1e-15);
  assert.ok(Math.abs(c.quadraOuMais - 21790 / 50063860) < 1e-15);
});
