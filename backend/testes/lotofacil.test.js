import test from 'node:test';
import assert from 'node:assert/strict';
import { popcount, mascara, comb, enumerar } from '../src/comum/combinatoria.js';
import { criarRng } from '../src/comum/aleatorio.js';
import { gerarEspalhados, DESPERDICIO } from '../src/lotofacil/espalhamento.js';
import { gerarFechamento } from '../src/lotofacil/fechamento.js';
import { matrizDeGarantia } from '../src/lotofacil/garantia.js';
import { backtest } from '../src/lotofacil/backtest.js';
import { probPontos, probGatilho } from '../src/lotofacil/probabilidade.js';
import { otimizar, rodarBacktest, analise, configuracao } from '../src/lotofacil/servico.js';
import { ErroDeEntrada } from '../src/comum/erros.js';

const TODAS = Array.from({ length: 25 }, (_, i) => i + 1);

test('combinatória básica', () => {
  assert.equal(comb(25, 15), 3268760);
  assert.equal(comb(60, 6), 50063860);
  assert.equal(popcount(mascara([1, 5, 25])), 3);
  assert.equal(enumerar([1, 2, 3, 4, 5], 3).masks.length, 10);
});

test('probabilidades somam 1 e o gatilho do pool cheio é certo', () => {
  let s = 0;
  for (let p = 5; p <= 15; p++) s += probPontos(p);
  assert.ok(Math.abs(s - 1) < 1e-12);
  assert.equal(probGatilho(25, 15), 1);
});

test('desperdício cresce com a sobreposição', () => {
  assert.equal(DESPERDICIO[6], 0); // com até 6 dezenas em comum, dois jogos nunca premiam juntos
  for (let v = 7; v <= 15; v++) assert.ok(DESPERDICIO[v] > DESPERDICIO[v - 1], `v=${v}`);
});

test('espalhamento: jogos distintos, 15 dezenas, com as fixas e sobreposição baixa', () => {
  const fixas = mascara([3, 7]);
  const jogos = gerarEspalhados(TODAS, 50, fixas, { rng: criarRng(1) });
  assert.equal(jogos.length, 50);
  assert.equal(new Set(jogos).size, 50);
  for (const j of jogos) {
    assert.equal(popcount(j), 15);
    assert.equal(j & fixas, fixas);
  }
  const livres = gerarEspalhados(TODAS, 50, 0, { rng: criarRng(1) });
  let max = 0;
  for (let i = 0; i < 50; i++) for (let k = i + 1; k < 50; k++) max = Math.max(max, popcount(livres[i] & livres[k]));
  assert.ok(max <= 12, `sobreposição máxima ${max}`);
});

test('espalhamento respeita o limite de jogos possíveis e a semente', () => {
  const pool = TODAS.slice(0, 16); // só existem 16 jogos
  assert.equal(gerarEspalhados(pool, 40, 0, { rng: criarRng(2) }).length, 16);
  const a = gerarEspalhados(TODAS, 10, 0, { rng: criarRng(9) });
  const b = gerarEspalhados(TODAS, 10, 0, { rng: criarRng(9) });
  assert.deepEqual(a, b);
});

test('fechamento 18 dezenas, 13-se-15: cobertura total conferida pela matriz', () => {
  const pool = TODAS.slice(0, 18);
  const r = gerarFechamento(pool, 20, 13, 15, 0, { rng: criarRng(3) });
  assert.ok(r.completo);
  assert.ok(r.usados <= 8, `usou ${r.usados}`);
  assert.equal(r.jogos.length, 20);
  assert.equal(new Set(r.jogos).size, 20);
  const linha = matrizDeGarantia(pool, r.jogos).find((l) => l.acertosNoPool === 15);
  assert.ok(linha.garantia >= 13);
});

test('fechamento sem orçamento suficiente informa cobertura parcial real', () => {
  const pool = TODAS.slice(0, 20);
  const r = gerarFechamento(pool, 5, 14, 15, 0, { rng: criarRng(3), tempoMs: 200 });
  assert.equal(r.completo, false);
  assert.ok(r.exato);
  const { masks } = enumerar(pool, 15);
  const cobertas = masks.filter((u) => r.jogos.some((j) => popcount(j & u) >= 14)).length;
  assert.ok(Math.abs(cobertas / masks.length - r.cobertura) < 1e-9);
});

test('backtest soma custo e prêmios', () => {
  const jogo = mascara(TODAS.slice(0, 15));
  const concursos = [
    { c: 1, m: jogo }, // 15 pontos
    { c: 2, m: mascara([...TODAS.slice(0, 13), 20, 21]) }, // 13 pontos
    { c: 3, m: mascara(TODAS.slice(10, 25)) }, // 5 pontos
  ];
  const r = backtest([jogo], concursos, { 11: 7, 12: 14, 13: 35, 14: 1500, 15: 1000000 });
  assert.equal(r.custo, 10.5);
  assert.equal(r.retorno, 1000035);
  assert.deepEqual(r.faixas, { 11: 0, 12: 0, 13: 1, 14: 0, 15: 1 });
  assert.equal(r.taxa[13], 2 / 3);
  assert.equal(r.serie.length, 3);
});

test('serviço: otimizar, backtest e análise', () => {
  const r = otimizar({ pool: TODAS, jogos: 14, semente: 1 });
  assert.equal(r.jogos.length, 14);
  assert.ok(r.jogos.every((j) => j.length === 15));
  assert.equal(r.custo, 49);
  assert.equal(r.historico.concursos, configuracao().base.concursos);

  const f = otimizar({ pool: TODAS.slice(0, 18), jogos: 20, estrategia: 'fechamento', fixas: [1, 2], semente: 1 });
  assert.ok(f.alvo && f.completo);
  assert.ok(f.jogos.every((j) => j.includes(1) && j.includes(2)));

  const b = rodarBacktest({ jogos: r.jogos, periodo: '5a', semente: 1 });
  assert.equal(b.seus.concursos, 1560);
  assert.ok(b.seus.retorno > 0 && b.aleatorios.retorno > 0);

  const a = analise({ periodo: 'tudo', extras: [[999999, ...TODAS.slice(0, 15)]] });
  assert.equal(a.concursos, configuracao().base.concursos + 1);
  assert.equal(a.fixas[5].sugestoes.length, 4);
});

test('serviço rejeita entradas inválidas', () => {
  assert.throws(() => otimizar({ pool: [1, 2, 3], jogos: 1 }), ErroDeEntrada);
  assert.throws(() => otimizar({ pool: TODAS, jogos: 0 }), ErroDeEntrada);
  assert.throws(() => otimizar({ pool: TODAS.slice(0, 20), jogos: 5, fixas: [25] }), ErroDeEntrada);
  assert.throws(() => rodarBacktest({ jogos: [[1, 2, 3]] }), ErroDeEntrada);
});
