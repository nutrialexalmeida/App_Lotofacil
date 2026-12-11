import test from 'node:test';
import assert from 'node:assert/strict';
import JOGOS, { QUANTIDADE } from '../src/dados/lotofacil-garantia11.js';
import { coberturaExata, coberturaAmostrada, chancePremiar, jogosPontuarSempre } from '../src/lotofacil/garantia11.js';
import { pontuarSempre, otimizar } from '../src/lotofacil/servico.js';
import { mascara, popcount } from '../src/comum/combinatoria.js';
import { ErroDeEntrada } from '../src/comum/erros.js';

const TODAS = Array.from({ length: 25 }, (_, i) => i + 1);
const UM_JOGO = 346126 / 3268760; // P(>= 11) de um jogo

test('conjunto salvo: jogos válidos, distintos e 100% dos resultados com 11+ (conferência exata)', () => {
  assert.equal(JOGOS.length, QUANTIDADE);
  for (const j of JOGOS) {
    assert.equal(j.length, 15);
    assert.equal(new Set(j).size, 15);
    assert.ok(j.every((n) => Number.isInteger(n) && n >= 1 && n <= 25));
  }
  assert.equal(new Set(JOGOS.map((j) => j.join())).size, JOGOS.length);
  const r = coberturaExata(JOGOS, 11);
  assert.equal(r.total, 3268760);
  assert.equal(r.cobertos, 3268760);
});

test('a conferência exata percorre todos os resultados: um jogo cobre 346.126', () => {
  assert.equal(coberturaExata([TODAS.slice(0, 15)], 11).cobertos, 346126);
  assert.equal(coberturaExata([TODAS.slice(10, 25)], 15).cobertos, 1);
  // tirar um jogo do conjunto deixa resultados descobertos (o conjunto não tem sobra óbvia)
  assert.ok(coberturaExata(JOGOS.slice(1), 11).cobertos < 3268760);
});

test('reetiquetar (semente e preferidas) é permutação e mantém 100%', () => {
  const a = jogosPontuarSempre({ semente: 7, preferidas: [13, 25, 4] });
  assert.equal(a.length, JOGOS.length);
  assert.equal(coberturaExata(a, 11).cobertos, 3268760);
  const vezes = (lista, n) => lista.filter((j) => j.includes(n)).length;
  const maxBase = Math.max(...TODAS.map((n) => vezes(JOGOS, n)));
  assert.equal(vezes(a, 13), maxBase, 'a primeira preferida ganha o rótulo da dezena mais frequente');
  // mesma estrutura: a distribuição de interseções entre pares de jogos é a mesma
  const pares = (lista) => {
    const m = lista.map(mascara);
    const h = new Array(16).fill(0);
    for (let i = 0; i < m.length; i++) for (let k = i + 1; k < m.length; k++) h[popcount(m[i] & m[k])]++;
    return h;
  };
  assert.deepEqual(pares(a), pares(JOGOS));
  assert.deepEqual(jogosPontuarSempre({ semente: 7, preferidas: [13, 25, 4] }), a);
  assert.throws(() => jogosPontuarSempre({ preferidas: [1, 1] }), ErroDeEntrada);
  assert.throws(() => jogosPontuarSempre({ semente: -1 }), ErroDeEntrada);
});

test('rota pontuar-sempre: campos, custo e observação franca', () => {
  const r = pontuarSempre({ semente: 3 });
  assert.equal(r.quantidade, JOGOS.length);
  assert.equal(r.custo, JOGOS.length * 3.5);
  assert.equal(r.garantido, true);
  assert.equal(r.minimoGarantido, 11);
  assert.equal(r.resultadosConferidos, 3268760);
  assert.equal(r.premioMinimoPorConcurso, 7);
  assert.match(r.observacao, /menor que o custo/);
  assert.equal(r.historico.taxa[11], 1, 'no histórico, todo concurso teve 11+');
  assert.equal(r.matriz.find((l) => l.acertosNoPool === 15).garantia, 11);
  assert.equal(r.popularidade.length, r.quantidade);
});

test('chancePremiar: exata até 80 jogos, Monte Carlo acima', () => {
  const um = chancePremiar([mascara(TODAS.slice(0, 15))]);
  assert.equal(um.exata, true);
  assert.equal(um.fracao, UM_JOGO);
  const amostra = coberturaAmostrada([mascara(TODAS.slice(0, 15))], 11);
  assert.ok(Math.abs(amostra.fracao - UM_JOGO) < 0.003);
  const o = otimizar({ pool: TODAS, jogos: 14, semente: 1 });
  assert.equal(o.chancePremiar.exata, true);
  assert.equal(o.chancePremiar.fracao, coberturaExata(o.jogos, 11).fracao);
  assert.ok(o.chancePremiar.fracao > 1 - (1 - UM_JOGO) ** 14, 'espalhar bate jogos independentes');
  const grande = otimizar({ pool: TODAS, jogos: 81, semente: 1 });
  assert.equal(grande.chancePremiar.exata, false);
  assert.ok(grande.chancePremiar.fracao > 0.99);
});
