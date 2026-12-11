// Casos de uso da Lotofácil: valida a entrada, chama os motores e monta a resposta da API.

import { popcount, mascara, dezenas, comb, amostrar } from '../comum/combinatoria.js';
import { criarRng } from '../comum/aleatorio.js';
import { exigir, inteiro } from '../comum/erros.js';
import { ALVOS, MAX_FIXAS, MAX_JOGOS, PRECO_APOSTA, PREMIOS_FIXOS, PREMIOS_PADRAO, TOTAL_RESULTADOS, JANELA_5_ANOS } from './constantes.js';
import { probGatilho } from './probabilidade.js';
import { gerarEspalhados } from './espalhamento.js';
import { gerarFechamento } from './fechamento.js';
import { matrizDeGarantia } from './garantia.js';
import { backtest } from './backtest.js';
import { analisar } from './analise.js';
import { cruzamento } from './repeticoes.js';
import { concursos, janela, validarDezenas, ultimoConcurso, totalNaBase, concursosBrutos } from './base.js';

const TODAS = Array.from({ length: 25 }, (_, i) => i + 1);

function lerPremios(p = {}) {
  const valor = (q) => {
    const v = Number(p[q] ?? PREMIOS_PADRAO[q]);
    exigir(Number.isFinite(v) && v >= 0 && v <= 1e9, `Prêmio de ${q} pontos inválido.`);
    return v;
  };
  return { ...PREMIOS_FIXOS, 14: valor(14), 15: valor(15) };
}

function lerJogos(jogos) {
  exigir(Array.isArray(jogos) && jogos.length >= 1 && jogos.length <= MAX_JOGOS, `Envie de 1 a ${MAX_JOGOS} jogos.`);
  return jogos.map((j, i) => mascara(validarDezenas(j, 15, `Jogo ${i + 1}`)));
}

export function configuracao() {
  return {
    precoAposta: PRECO_APOSTA,
    totalResultados: TOTAL_RESULTADOS,
    premiosPadrao: PREMIOS_PADRAO,
    alvos: ALVOS,
    maxFixas: MAX_FIXAS,
    maxJogos: MAX_JOGOS,
    janela5Anos: JANELA_5_ANOS,
    base: { concursos: totalNaBase(), ultimo: ultimoConcurso() },
  };
}

export const listarConcursos = () => ({ concursos: concursosBrutos() });

export function analise({ periodo = '5a', extras, semente } = {}) {
  const todos = concursos(extras);
  return { ...analisar(janela(todos, periodo), { semente }), totalConcursos: todos.length, ultimoConcurso: todos[todos.length - 1].c };
}

const cacheCruzamento = new Map(); // só para a base sem sorteios adicionais, que não muda

/** As 15 dezenas mais sorteadas e as combinações de 13/14/15 dezenas que se repetiram. */
export function estatisticas({ periodo = 'tudo', extras } = {}) {
  const p = periodo === '5a' ? '5a' : 'tudo';
  const semExtras = !extras || !extras.length;
  if (semExtras && cacheCruzamento.has(p)) return cacheCruzamento.get(p);
  const r = { periodo: p, ...cruzamento(janela(concursos(extras), p)) };
  if (semExtras) cacheCruzamento.set(p, r);
  return r;
}

export function otimizar(e = {}) {
  const pool = [...validarPool(e.pool)].sort((a, b) => a - b);
  const fixas = e.fixas ?? [];
  exigir(Array.isArray(fixas) && fixas.length <= MAX_FIXAS && new Set(fixas).size === fixas.length, `Use no máximo ${MAX_FIXAS} dezenas fixas.`);
  exigir(fixas.every((n) => pool.includes(n)), 'As dezenas fixas precisam estar dentro do pool.');
  const B = inteiro(e.jogos, 'Quantidade de jogos', 1, MAX_JOGOS);
  const estrategia = e.estrategia === 'fechamento' ? 'fechamento' : 'espalhar';
  const premios = lerPremios(e.premios);
  const rng = criarRng(e.semente);
  const mFixas = mascara(fixas);
  const N = pool.length;

  let r;
  let alvo = null;
  if (estrategia === 'espalhar') {
    const jogos = gerarEspalhados(pool, B, mFixas, { rng });
    r = { jogos, cobertura: null, completo: false, usados: jogos.length, exato: true };
  } else {
    const idAlvo = e.alvo ?? 'auto';
    const candidatos = idAlvo === 'auto' ? ALVOS.filter((a) => a.t <= N) : ALVOS.filter((a) => a.id === idAlvo);
    exigir(candidatos.length > 0, 'Garantia desconhecida ou incompatível com o tamanho do pool.');
    // No automático: prefere a garantia mais valiosa (pontos × chance do gatilho) que fecha 100%;
    // se nenhuma fechar, fica com a de maior valor esperado de cobertura.
    let completo = null;
    let parcial = null;
    for (const a of candidatos) {
      const res = gerarFechamento(pool, B, a.g, a.t, mFixas, { rng, tempoMs: candidatos.length > 1 ? 900 : 1500 });
      const prob = probGatilho(N, a.t);
      const valor = a.g * prob;
      if (res.completo && (!completo || valor > completo.valor)) completo = { a, res, prob, valor };
      const valorParcial = valor * res.cobertura;
      if (!parcial || valorParcial > parcial.valorParcial) parcial = { a, res, prob, valorParcial };
    }
    const escolhido = completo || parcial;
    r = escolhido.res;
    alvo = { ...escolhido.a, prob: escolhido.prob };
  }

  const base = concursos(e.extras);
  return {
    estrategia,
    alvo,
    pool,
    fixas: [...fixas].sort((a, b) => a - b),
    pedidos: B,
    usados: r.usados,
    cobertura: r.cobertura,
    completo: r.completo,
    coberturaExata: r.exato,
    maxDistintos: comb(N - fixas.length, 15 - fixas.length),
    custo: r.jogos.length * PRECO_APOSTA,
    jogos: r.jogos.map((m) => dezenas(m)),
    matriz: matrizDeGarantia(pool, r.jogos),
    historico: backtest(r.jogos, base, premios, { comSerie: false }),
  };
}

function validarPool(pool) {
  exigir(
    Array.isArray(pool) && pool.length >= 15 && pool.length <= 25 && new Set(pool).size === pool.length &&
      pool.every((n) => Number.isInteger(n) && n >= 1 && n <= 25),
    'O pool precisa ter de 15 a 25 dezenas distintas entre 1 e 25.',
  );
  return pool;
}

/** Backtest dos jogos enviados, comparado com a mesma quantidade de jogos aleatórios. */
export function rodarBacktest(e = {}) {
  const jogos = lerJogos(e.jogos);
  const premios = lerPremios(e.premios);
  const lista = janela(concursos(e.extras), e.periodo);
  const aleatorios = amostrar(TODAS, 15, jogos.length, criarRng(e.semente));
  return {
    periodo: e.periodo === 'tudo' ? 'tudo' : '5a',
    seus: backtest(jogos, lista, premios),
    aleatorios: backtest(aleatorios, lista, premios, { comSerie: false }),
  };
}
