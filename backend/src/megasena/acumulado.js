// Mega acumulada: quanto volta, em média, de cada real apostado com um prêmio estimado.
// Valor esperado da sena por jogo = prêmio estimado / 50.063.860, sem considerar divisão do
// prêmio entre ganhadores nem imposto de renda (ambos reduzem o valor real).

import { exigir } from '../comum/erros.js';
import { PRECO_JOGO, TOTAL_RESULTADOS, RETORNO_QUINA_QUADRA_POR_REAL } from './constantes.js';

export function avaliarAcumulado(e = {}) {
  const premioEstimado = Number(e.premioEstimado);
  exigir(Number.isFinite(premioEstimado) && premioEstimado >= 0 && premioEstimado <= 1e11, 'Informe o prêmio estimado da sena, em reais.');
  const precoJogo = e.precoJogo == null ? PRECO_JOGO : Number(e.precoJogo);
  exigir(Number.isFinite(precoJogo) && precoJogo >= 1 && precoJogo <= 1000, 'Preço do jogo inválido.');

  const senaPorReal = premioEstimado / TOTAL_RESULTADOS / precoJogo;
  const retornoPorRealSemSena = RETORNO_QUINA_QUADRA_POR_REAL;
  const retornoPorReal = senaPorReal + retornoPorRealSemSena;
  const pontoDeEquilibrio = Math.round((1 - retornoPorRealSemSena) * precoJogo * TOTAL_RESULTADOS * 100) / 100;

  const reais = (v) => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const leitura =
    `Com prêmio de R$ ${reais(premioEstimado)}, cada R$ 1,00 apostado volta em média R$ ${reais(retornoPorReal)} ` +
    `(cerca de R$ ${reais(retornoPorRealSemSena)} desse valor vêm de quina e quadra, uma média aproximada). ` +
    `A conta só passaria de R$ 1,00 com prêmio acima de R$ ${reais(pontoDeEquilibrio)}, e mesmo assim é otimista: ` +
    'ignora a divisão do prêmio entre ganhadores (que cresce justamente quando a Mega acumula e mais gente aposta) ' +
    'e o imposto de renda sobre o prêmio. A chance de acertar a sena continua 1 em 50.063.860 por jogo.';

  return { premioEstimado, precoJogo, retornoPorReal, retornoPorRealSemSena, pontoDeEquilibrio, leitura, aproximado: true };
}
