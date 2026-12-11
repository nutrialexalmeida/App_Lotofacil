import test from 'node:test';
import assert from 'node:assert/strict';
import { evidencias } from '../src/lotofacil/servico.js';
import { calcularEvidencias, pValorQui2, LIMIAR_Z } from '../src/lotofacil/evidencias.js';
import { concursos } from '../src/lotofacil/base.js';
import { mascara } from '../src/comum/combinatoria.js';
import { criarRng } from '../src/comum/aleatorio.js';

test('p-valor do qui-quadrado confere com valores de tabela', () => {
  assert.ok(Math.abs(pValorQui2(36.415, 24) - 0.05) < 5e-4);
  assert.ok(Math.abs(pValorQui2(23.337, 24) - 0.5) < 5e-3);
  assert.ok(Math.abs(pValorQui2(3.841, 1) - 0.05) < 5e-4);
  assert.ok(Math.abs(LIMIAR_Z - 2.734) < 0.01);
});

test('evidências: campos, controle perto de 9 e resposta rápida', () => {
  const t = Date.now();
  const r = evidencias({});
  const ms = Date.now() - t;
  assert.ok(ms < 3000, `levou ${ms} ms`);
  assert.equal(r.concursos, concursos().length);
  assert.equal(r.testados, r.concursos - 300);
  assert.equal(r.teorico.mediaAcertos, 9);
  assert.ok(Math.abs(r.teorico.chance11 - 0.10589) < 1e-5);
  for (const k of ['qui2', 'pValor', 'esperado', 'leitura']) assert.ok(k in r.uniformidade, k);
  assert.equal(r.uniformidade.grausDeLiberdade, 24);
  assert.equal(r.estrategias.length, 8);
  for (const e of r.estrategias) {
    for (const k of ['id', 'nome', 'descricao', 'mediaAcertos', 'z', 'chance11', 'vezes13ouMais', 'significativo']) assert.ok(k in e, k);
    assert.equal(e.significativo, Math.abs(e.z) > LIMIAR_Z);
  }
  const controle = r.estrategias.find((e) => e.id === 'aleatorio');
  assert.ok(Math.abs(controle.mediaAcertos - 9) < 0.08, `controle ${controle.mediaAcertos}`);
  assert.equal(typeof r.conclusao, 'string');
  assert.equal(evidencias({}), r, 'em cache');
});

test('evidências em sorteios sintéticos honestos: nada significativo e uniformidade aceita', () => {
  const rng = criarRng(99);
  const lista = [];
  for (let c = 1; c <= 1500; c++) {
    const a = Array.from({ length: 25 }, (_, i) => i + 1);
    for (let i = 0; i < 15; i++) {
      const j = i + ((rng() * (25 - i)) | 0);
      [a[i], a[j]] = [a[j], a[i]];
    }
    lista.push({ c, m: mascara(a.slice(0, 15)) });
  }
  const r = calcularEvidencias(lista);
  assert.ok(r.uniformidade.pValor > 0.01, `p = ${r.uniformidade.pValor}`);
  assert.ok(r.estrategias.every((e) => Math.abs(e.mediaAcertos - 9) < 0.15));
});
