import test from 'node:test';
import assert from 'node:assert/strict';
import { notaPopularidade, rotulo } from '../src/comum/popularidade.js';
import { otimizar, retornoEsperado, rodarBacktest } from '../src/lotofacil/servico.js';
import { backtest } from '../src/lotofacil/backtest.js';
import { matrizDeGarantia } from '../src/lotofacil/garantia.js';
import { coberturaExata } from '../src/lotofacil/garantia11.js';
import { PREMIOS_PADRAO } from '../src/lotofacil/constantes.js';
import { criarBolao } from '../src/megasena/bolao.js';
import { avaliarAcumulado } from '../src/megasena/acumulado.js';
import { executar } from '../src/api/rotas.js';
import { lerArquivoDeResultados, lerValor } from '../scripts/ler-resultados.mjs';
import { mascara, popcount, enumerar } from '../src/comum/combinatoria.js';
import { ErroDeEntrada } from '../src/comum/erros.js';
import PREMIOS_REAIS from '../src/dados/lotofacil-premios.js';

const TODAS = Array.from({ length: 25 }, (_, i) => i + 1);

// ---------- A) popularidade ----------
test('popularidade: padrões óbvios são muito disputados, jogos sem padrão não', () => {
  assert.equal(rotulo(notaPopularidade([1, 2, 3, 4, 5, 6], 'megasena')), 'muito disputado');
  assert.equal(rotulo(notaPopularidade([10, 20, 30, 40, 50, 60], 'megasena')), 'muito disputado');
  assert.equal(rotulo(notaPopularidade([5, 17, 33, 41, 52, 58], 'megasena')), 'pouco disputado');
  assert.ok(notaPopularidade([3, 7, 12, 15, 22, 28], 'megasena') > notaPopularidade([5, 17, 33, 41, 52, 58], 'megasena'), 'datas pesam');
  assert.equal(notaPopularidade(TODAS.slice(0, 15), 'lotofacil'), 100);
  assert.equal(rotulo(notaPopularidade([2, 3, 5, 6, 9, 10, 11, 13, 14, 16, 18, 20, 21, 22, 24], 'lotofacil')), 'pouco disputado');
  assert.equal(rotulo(33), 'pouco disputado');
  assert.equal(rotulo(34), 'comum');
  assert.equal(rotulo(66), 'comum');
  assert.equal(rotulo(67), 'muito disputado');
});

test('otimizar: popularidade sempre presente; evitarPopulares baixa a nota sem perder cobertura', () => {
  const normal = otimizar({ pool: TODAS, jogos: 14, semente: 2 });
  assert.equal(normal.popularidade.length, 14);
  assert.equal(normal.evitarPopulares, false);
  let quedaTotal = 0;
  let notaNormal = 0;
  let notaEvitar = 0;
  for (let semente = 1; semente <= 4; semente++) {
    const a = otimizar({ pool: TODAS, jogos: 14, semente });
    const b = otimizar({ pool: TODAS, jogos: 14, semente, evitarPopulares: true });
    quedaTotal += coberturaExata(a.jogos).fracao - coberturaExata(b.jogos).fracao;
    notaNormal += a.popularidadeMedia;
    notaEvitar += b.popularidadeMedia;
  }
  assert.ok(notaEvitar < notaNormal, `${notaEvitar} >= ${notaNormal}`);
  assert.ok(quedaTotal / 4 < 0.002, `queda média de ${(quedaTotal / 4) * 100} pp`);
});

test('bolão: popularidade por jogo e aviso de datas, sem trocar dezenas', () => {
  const datas = [
    { nome: 'A', dezenas: [3, 7, 12, 15, 22, 28] },
    { nome: 'B', dezenas: [1, 9, 14, 19, 25, 30] },
  ];
  const b = criarBolao({ participantes: datas, valorPorPessoa: 30, semente: 1 });
  assert.equal(b.popularidade.length, b.jogos.length);
  assert.equal(typeof b.popularidadeMedia, 'number');
  assert.ok(b.avisos.some((a) => /até 31/.test(a)));
  assert.deepEqual(b.participantes[0].dezenas, [3, 7, 12, 15, 22, 28]);
  const altas = criarBolao({ participantes: [{ dezenas: [33, 38, 41, 47, 52, 59] }, { dezenas: [32, 36, 44, 49, 55, 60] }], valorPorPessoa: 30, semente: 1 });
  assert.ok(!altas.avisos.some((a) => /até 31/.test(a)));
});

// ---------- B) objetivo em reais ----------
test('retorno esperado exato e igual para qualquer conjunto de jogos distintos', () => {
  const r = retornoEsperado(1, PREMIOS_PADRAO);
  const esperado = (286650 * 7 + 54600 * 14 + 4725 * 35 + 150 * 1500 + 1 * 1700000) / 3268760;
  assert.ok(Math.abs(r.retornoEsperado.porConcurso - esperado) < 1e-9);
  assert.ok(Math.abs(r.retornoEsperado.porRealApostado - esperado / 3.5) < 1e-12);
  const a = otimizar({ pool: TODAS, jogos: 20, semente: 1 });
  const b = otimizar({ pool: TODAS, jogos: 20, semente: 1, objetivo: 'valor' });
  assert.equal(a.objetivo, 'premiar');
  assert.equal(b.objetivo, 'valor');
  assert.equal(a.retornoEsperado.porRealApostado, b.retornoEsperado.porRealApostado);
  assert.ok(Math.abs(a.retornoEsperado.porConcurso - 20 * esperado) < 1e-6);
  assert.match(a.leitura, /seja qual for a escolha/);
  assert.throws(() => otimizar({ pool: TODAS, jogos: 5, objetivo: 'lucro' }), ErroDeEntrada);
});

test("objetivo 'valor' muda os jogos quando há sobreposição alta e mantém jogos válidos", () => {
  const pool = TODAS.slice(0, 18);
  const a = otimizar({ pool, jogos: 60, semente: 4 });
  const b = otimizar({ pool, jogos: 60, semente: 4, objetivo: 'valor' });
  assert.equal(new Set(b.jogos.map((j) => j.join())).size, 60);
  assert.notDeepEqual(a.jogos, b.jogos);
});

// ---------- C) backtest com rateio real ----------
test('backtest usa o rateio real do concurso quando existe e cai no informado quando não', () => {
  const jogo = mascara(TODAS.slice(0, 15));
  const catorze = mascara([...TODAS.slice(0, 14), 20]);
  const concursos = [
    { c: 1, m: jogo }, // 15 pontos, com rateio real
    { c: 2, m: catorze }, // 14 pontos, com rateio real
    { c: 3, m: catorze }, // 14 pontos, sem rateio: usa o informado
    { c: 4, m: catorze }, // rateio 0 (ninguém acertou): usa o informado
  ];
  const premios = { 11: 7, 12: 14, 13: 35, 14: 1500, 15: 1000000 };
  const reais = { 1: [2500000.5, 1800], 2: [0, 2222.22], 4: [0, 0] };
  const r = backtest([jogo], concursos, premios, { premiosPorConcurso: reais });
  assert.equal(r.concursosComPremioReal, 2);
  assert.ok(Math.abs(r.retorno - (2500000.5 + 2222.22 + 1500 + 1500)) < 1e-6);
  const sem = backtest([jogo], concursos, premios);
  assert.equal(sem.concursosComPremioReal, 0);
  assert.equal(sem.retorno, 1000000 + 3 * 1500);
});

test('backtest da API informa concursosComPremioReal (base de rateio vazia = 0)', () => {
  assert.deepEqual(PREMIOS_REAIS, {});
  const b = rodarBacktest({ jogos: [TODAS.slice(0, 15)], periodo: '5a', semente: 1 });
  assert.equal(b.seus.concursosComPremioReal, 0);
});

test('importação: lê rateio só quando o cabeçalho traz as colunas', () => {
  const dz = '1;2;3;4;5;6;7;8;9;10;11;12;13;14;15';
  const csv = [
    'Concurso;Data Sorteio;Bola1;Bola2;Bola3;Bola4;Bola5;Bola6;Bola7;Bola8;Bola9;Bola10;Bola11;Bola12;Bola13;Bola14;Bola15;Ganhadores 15 acertos;Rateio 15 acertos;Rateio 14 acertos',
    `3900;01/12/2026;${dz};2;R$ 1.234.567,89;R$ 1.987,65`,
    `3901;02/12/2026;${dz.replace('15', '25')};0;R$ 0,00;1500,5`,
  ].join('\n');
  const r = lerArquivoDeResultados(csv);
  assert.equal(r.comRateio, true);
  assert.equal(r.linhas.length, 2);
  assert.deepEqual(r.linhas[0], { concurso: 3900, dezenas: TODAS.slice(0, 15), rateio: [1234567.89, 1987.65] });
  assert.deepEqual(r.linhas[1].rateio, [0, 1500.5]);
  assert.deepEqual(r.linhas[1].dezenas, [...TODAS.slice(0, 14), 25]);

  // CSV com vírgula e valores entre aspas, sem nomes de bolas
  const virgula = ['concurso,data,d1,d2,d3,d4,d5,d6,d7,d8,d9,d10,d11,d12,d13,d14,d15,rateio 15 acertos,rateio 14 acertos', `10,05/01/2004,${dz.replaceAll(';', ',')},"49.765,82","689,84"`].join('\n');
  assert.deepEqual(lerArquivoDeResultados(virgula).linhas[0].rateio, [49765.82, 689.84]);

  // sem cabeçalho de rateio: formato antigo, nenhum prêmio inventado
  const simples = lerArquivoDeResultados(`| 3900 | ${dz.replaceAll(';', ' | ')} |\nqualquer texto 1 2 3`);
  assert.equal(simples.comRateio, false);
  assert.deepEqual(simples.linhas, [{ concurso: 3900, dezenas: TODAS.slice(0, 15) }]);

  assert.equal(lerValor('R$ 1.234,56'), 1234.56);
  assert.equal(lerValor('1.500'), 1500);
  assert.equal(lerValor('1500.75'), 1500.75);
  assert.equal(lerValor('-'), null);
});

// ---------- D) Mega acumulada ----------
test('mega acumulada: retorno por real e ponto de equilíbrio', () => {
  const r = avaliarAcumulado({ premioEstimado: 100e6 });
  assert.equal(r.aproximado, true);
  assert.ok(Math.abs(r.retornoPorRealSemSena - 0.4335 * 0.38) < 1e-12);
  assert.ok(Math.abs(r.retornoPorReal - (100e6 / 50063860 / 6 + 0.4335 * 0.38)) < 1e-12);
  const eq = avaliarAcumulado({ premioEstimado: r.pontoDeEquilibrio });
  assert.ok(Math.abs(eq.retornoPorReal - 1) < 1e-9);
  assert.match(r.leitura, /divisão/);
  assert.match(r.leitura, /imposto/);
  const caro = avaliarAcumulado({ premioEstimado: 100e6, precoJogo: 12 });
  assert.ok(caro.retornoPorReal < r.retornoPorReal);
  assert.throws(() => avaliarAcumulado({}), ErroDeEntrada);
  assert.throws(() => avaliarAcumulado({ premioEstimado: 1e6, precoJogo: 0 }), ErroDeEntrada);
});

// ---------- rotas novas ----------
test('rotas novas respondem pela tabela de rotas', () => {
  assert.equal(executar('POST', '/lotofacil/pontuar-sempre', {}).status, 200);
  assert.equal(executar('POST', '/lotofacil/evidencias', {}).status, 200);
  assert.equal(executar('POST', '/megasena/acumulado', { premioEstimado: 3e6 }).status, 200);
  assert.equal(executar('POST', '/megasena/acumulado', {}).status, 400);
  assert.equal(executar('GET', '/lotofacil/evidencias', {}).status, 405);
});

// ---------- revisão: matriz de garantia ----------
test('matriz de garantia é exata (antes, a amostra lexicográfica superestimava a garantia)', () => {
  const pool = TODAS.slice(0, 23);
  const o = otimizar({ pool, jogos: 30, semente: 1 });
  const J = o.jogos.map(mascara);
  const linha = matrizDeGarantia(pool, J).find((l) => l.acertosNoPool === 13);
  let pior = 15;
  for (const sm of enumerar(pool, 13).masks) {
    let p = 0;
    for (const j of J) p = Math.max(p, popcount(j & sm));
    if (p < pior) pior = p;
  }
  assert.equal(linha.amostrado, false);
  assert.equal(linha.garantia, pior);
  assert.equal(linha.garantia, 9); // a versão antiga informava 10
  assert.equal(linha.melhor, 13);
});
