// Casos de uso da Lotofácil: valida a entrada, chama os motores e monta a resposta da API.

import { popcount, mascara, dezenas, comb, amostrar } from '../comum/combinatoria.js';
import { criarRng } from '../comum/aleatorio.js';
import { exigir, inteiro } from '../comum/erros.js';
import { ALVOS, MAX_FIXAS, MAX_JOGOS, PRECO_APOSTA, PREMIOS_FIXOS, PREMIOS_PADRAO, TOTAL_RESULTADOS, JANELA_5_ANOS } from './constantes.js';
import { probGatilho, probPontos } from './probabilidade.js';
import { gerarEspalhados, tabelaDesperdicio, pesosPorValor, DESPERDICIO } from './espalhamento.js';
import { gerarFechamento } from './fechamento.js';
import { matrizDeGarantia } from './garantia.js';
import { backtest } from './backtest.js';
import { analisar } from './analise.js';
import { cruzamento } from './repeticoes.js';
import { concursos, janela, validarDezenas, ultimoConcurso, totalNaBase, concursosBrutos } from './base.js';
import { chancePremiar, jogosPontuarSempre } from './garantia11.js';
import { calcularEvidencias } from './evidencias.js';
import { notaPopularidade, media } from '../comum/popularidade.js';
import PREMIOS_REAIS from '../dados/lotofacil-premios.js';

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
  exigir(e.objetivo == null || e.objetivo === 'premiar' || e.objetivo === 'valor', "Objetivo deve ser 'premiar' ou 'valor'.");
  const objetivo = e.objetivo === 'valor' ? 'valor' : 'premiar';
  const evitarPopulares = e.evitarPopulares === true;
  const rng = criarRng(e.semente);
  const mFixas = mascara(fixas);
  const N = pool.length;
  // Opções do espalhamento: pesos do desperdício pelo objetivo e, se pedido, uma pequena
  // penalidade para jogos muito disputados (desempata jogos de cobertura parecida).
  const opcoesEspalhar = {
    desperdicio: objetivo === 'valor' ? tabelaDesperdicio(pesosPorValor(premios)) : DESPERDICIO,
    penalidade: evitarPopulares ? (m) => (PENALIDADE_POPULAR * notaPopularidade(dezenas(m), 'lotofacil')) / 100 : null,
  };

  let r;
  let alvo = null;
  if (estrategia === 'espalhar') {
    const jogos = gerarEspalhados(pool, B, mFixas, { rng, ...opcoesEspalhar });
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
      const res = gerarFechamento(pool, B, a.g, a.t, mFixas, { rng, tempoMs: candidatos.length > 1 ? 900 : 1500, espalhar: opcoesEspalhar });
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
  const popularidade = r.jogos.map((m) => notaPopularidade(dezenas(m), 'lotofacil'));
  return {
    estrategia,
    objetivo,
    evitarPopulares,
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
    historico: backtest(r.jogos, base, premios, { comSerie: false, premiosPorConcurso: PREMIOS_REAIS }),
    chancePremiar: chancePremiar(r.jogos),
    popularidade,
    popularidadeMedia: media(popularidade),
    ...retornoEsperado(r.jogos.length, premios),
  };
}

/** Peso da popularidade (nota 100 = este custo extra) no desperdício; calibrado em testes. */
const PENALIDADE_POPULAR = 0.05;

/**
 * Valor esperado exato por combinatória: cada jogo de 15 dezenas tem a mesma distribuição de
 * pontos, e a esperança é linear (soma por jogo), então o retorno médio só depende da
 * quantidade de jogos, nunca de quais são.
 */
export function retornoEsperado(quantidade, premios) {
  let porJogo = 0;
  for (let q = 11; q <= 15; q++) porJogo += probPontos(q) * premios[q];
  const porConcurso = porJogo * quantidade;
  const porRealApostado = porJogo / PRECO_APOSTA;
  const centavos = (v) => v.toFixed(2).replace('.', ',');
  return {
    retornoEsperado: { porConcurso, porRealApostado, premios: { ...premios } },
    leitura:
      `Em média, cada R$ 1,00 apostado volta R$ ${centavos(porRealApostado)} em prêmios (com os prêmios informados), ` +
      'e isso vale para qualquer conjunto de jogos diferentes: nenhuma escolha de dezenas muda o retorno médio. ' +
      'O que muda é a distribuição: jogos espalhados premiam em mais concursos com prêmios menores; jogos parecidos ' +
      'premiam em menos concursos, mas juntos quando acertam.',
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
    seus: backtest(jogos, lista, premios, { premiosPorConcurso: PREMIOS_REAIS }),
    aleatorios: backtest(aleatorios, lista, premios, { comSerie: false, premiosPorConcurso: PREMIOS_REAIS }),
  };
}

/**
 * Modo "pontuar sempre": conjunto fixo de jogos que garante pelo menos 11 pontos em qualquer
 * um dos 3.268.760 resultados (conferido resultado por resultado nos testes). Reetiquetar as
 * dezenas (semente / preferidas) é uma permutação de 1..25 e mantém a garantia.
 */
export function pontuarSempre(e = {}) {
  const lista = jogosPontuarSempre({ semente: e.semente, preferidas: e.preferidas });
  const masks = lista.map((j) => mascara(j));
  const custo = lista.length * PRECO_APOSTA;
  const premios = lerPremios(e.premios);
  const real = (v) => v.toFixed(2).replace('.', ',');
  const popularidade = lista.map((j) => notaPopularidade(j, 'lotofacil'));
  return {
    jogos: lista,
    quantidade: lista.length,
    custo,
    garantido: true,
    minimoGarantido: 11,
    resultadosConferidos: TOTAL_RESULTADOS,
    premioMinimoPorConcurso: PREMIOS_FIXOS[11],
    observacao:
      `Em qualquer sorteio pelo menos um destes ${lista.length} jogos faz 11 pontos ou mais. Mas o prêmio mínimo ` +
      `garantido é de R$ ${real(PREMIOS_FIXOS[11])}, muito menor que o custo do conjunto (R$ ${real(custo)}): ` +
      'na maioria dos concursos você recebe bem menos do que gastou. A garantia evita ficar sem prêmio, não evita o prejuízo.',
    matriz: matrizDeGarantia(TODAS, masks),
    historico: backtest(masks, concursos(e.extras), premios, { comSerie: false, premiosPorConcurso: PREMIOS_REAIS }),
    popularidade,
    popularidadeMedia: media(popularidade),
    ...retornoEsperado(lista.length, premios),
  };
}

const cacheEvidencias = new Map();

/** O histórico permite prever alguma coisa? Uniformidade das dezenas e regras testadas walk-forward. */
export function evidencias({ extras } = {}) {
  const semExtras = !extras || !extras.length;
  if (semExtras && cacheEvidencias.has('estatisticas')) return cacheEvidencias.get('estatisticas');
  const r = calcularEvidencias(concursos(extras));
  if (semExtras) cacheEvidencias.set('estatisticas', r);
  return r;
}
