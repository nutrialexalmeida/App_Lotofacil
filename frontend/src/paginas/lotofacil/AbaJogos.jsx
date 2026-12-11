import Ajuda from '../../componentes/Ajuda.jsx';
import Secao from '../../componentes/Secao.jsx';
import Numeros from '../../componentes/Numeros.jsx';
import Dezenas from '../../componentes/Dezenas.jsx';
import Disputa from '../../componentes/Disputa.jsx';
import Grafico from '../../componentes/Grafico.jsx';
import { BASE } from '../../lib/probabilidade.js';
import { BRL, DEC, DZ, NUM, PCT } from '../../lib/formatos.js';
import { maskToNums, popcount } from '../../lib/mascaras.js';

const umACada = (taxa) => (taxa > 0 ? '1 a cada ' + NUM(Math.round(1 / taxa)) : 'nenhuma vez');

/** "cerca de 78 de cada 100 concursos", sem arredondar para 0 ou 100 quando não é. */
function emCada100(fracao) {
  if (fracao >= 1) return 'todos os concursos';
  const n = Math.round(fracao * 100);
  if (n >= 100) return 'quase todos os concursos';
  if (n < 1) return 'menos de 1 de cada 100 concursos';
  return `cerca de ${n} de cada 100 concursos`;
}

// Tela "Jogos": resumo em três números, a lista de jogos e, recolhidos, os detalhes
// (histórico, matriz de garantia e teste no histórico com gráfico).
export default function AbaJogos({ bt, busy, copyAll, exportTickets, matrix, periodLen, result, runBacktest, optimize, irParaJogar, mudarOpcoes }) {
  if (!result)
    return (
      <div className="panel vazio">
        <h2>Você ainda não gerou jogos</h2>
        <p className="desc">Escolha um jeito de jogar, diga quanto quer gastar e toque em Gerar. Os jogos aparecem aqui.</p>
        <button type="button" className="btn" onClick={irParaJogar}>
          Escolher como jogar
        </button>
      </div>
    );

  const n = result.tickets.length;
  const poolSize = popcount(result.tickets.reduce((a, t) => a | t, 0)); // dezenas usadas nos jogos
  const jogos = result.tickets.map(maskToNums);
  const fixas = result.F > 0 ? new Set(maskToNums(result.fixedMask)) : null;
  const hr = result.hr;
  const sempre = result.strategy === 'always';
  const distintos = new Set(result.tickets).size;
  const texto = jogos.map((j, i) => DZ(i + 1) + ': ' + j.map(DZ).join(' ')).join('\n');

  // chance de premiar (11 pontos ou mais) em um concurso: a que a API calcula, ou a taxa do histórico
  const chance = result.chance
    ? { fracao: result.chance.fracao, detalhe: sempre ? 'garantida' : result.chance.exata ? 'exata' : 'estimada' }
    : hr
      ? { fracao: hr.rateAny, detalhe: 'no histórico' }
      : null;

  let modo;
  if (sempre) modo = `Pontuar sempre: pelo menos ${result.target.g} pontos em qualquer sorteio.`;
  else if (result.strategy === 'spread') modo = `Jogos espalhados ${poolSize === 25 ? 'nas 25 dezenas' : `num grupo de ${poolSize} dezenas`}${distintos === n ? ', todos diferentes entre si' : ''}.`;
  else
    modo = `Fechamento: garante ${result.target.g} pontos se ${result.target.t === 15 ? 'as 15 sorteadas' : `${result.target.t} das 15 sorteadas`} estiverem entre as ${poolSize} dezenas do grupo (acontece em ${PCT(result.target.prob)} dos concursos).`;

  return (
    <div className="pilha">
      <div className="titulo-tela">
        <h1>Seus jogos estão prontos</h1>
        <p>Copie, baixe ou imprima os jogos e aposte na lotérica ou no app da Caixa.</p>
      </div>
      <section className="panel">
        <Numeros
          itens={[
            { rotulo: 'Jogos', valor: NUM(n) },
            { rotulo: 'Custo', valor: BRL(n * BASE), detalhe: 'por concurso' },
            { rotulo: 'Chance de premiar', valor: chance ? PCT(chance.fracao) : '—', detalhe: chance ? chance.detalhe : '', tom: 'acc' },
          ]}
        />
        {chance && (
          <p className="leitura">
            Com {n === 1 ? 'este jogo' : `estes ${NUM(n)} jogos`}, você faz 11 pontos ou mais em <b>{emCada100(chance.fracao)}</b>.
          </p>
        )}
        <p className="desc">{modo}</p>
        {mudarOpcoes && (
          <button type="button" className="btn texto noprint" onClick={mudarOpcoes}>
            ‹ Mudar as opções
          </button>
        )}
        {result.retorno && (
          <div className="chave">
            <p className="desc num" style={{ flex: 1 }}>
              <b style={{ color: 'var(--texto)' }}>Retorno médio: {BRL(result.retorno.porRealApostado)} a cada R$ 1 apostado.</b> {result.leitura}
            </p>
            <Ajuda topico="retornoMedio" />
          </div>
        )}
        {!result.retorno && result.leitura && <p className="desc">{result.leitura}</p>}
        {sempre && result.sempre && (
          <div className="note warn">
            {result.sempre.observacao ||
              `A garantia é de ${result.sempre.minimo} pontos (${BRL(result.sempre.premioMinimo)}) em todo concurso, mas o conjunto custa mais do que isso.`}
            {result.sempre.conferidos ? ` Conferido contra os ${NUM(result.sempre.conferidos)} resultados possíveis.` : ''}
          </div>
        )}
      </section>

      {n < result.B && (
        <div className="note warn">
          Você pediu {result.B} jogos, mas só existem <b>{n}</b> diferentes com este grupo de dezenas e estas fixas. Para ter mais, toque em "Mudar as opções" e aumente o grupo ou
          tire fixas.
        </div>
      )}
      {result.coverage != null && !result.fullCovered && (
        <div className="note warn">
          A garantia de {result.target.g} pontos ficou {PCT(result.coverage)} fechada. Para fechar por inteiro, aumente o valor ou diminua o grupo de dezenas. A garantia real está em
          "Matriz de garantia", mais abaixo.
        </div>
      )}
      {result.heur && <div className="note warn">Grupo grande: os jogos foram espalhados por aproximação. A garantia real está em "Matriz de garantia".</div>}
      {result.F > 0 && (
        <div className="note warn">
          Com dezenas fixas, os números do histórico tendem a parecer melhores do que serão: se as fixas foram escolhidas olhando o passado, parte do resultado é coincidência.
        </div>
      )}

      <section className="panel">
        <h2>
          {n === 1 ? 'Seu jogo' : `Seus ${NUM(n)} jogos`}
          {result.popularidade ? <Ajuda topico="disputados" /> : null}
        </h2>
        {fixas && <p className="desc">Em amarelo, as dezenas fixas.</p>}
        <div className="acoes noprint">
          <button type="button" className="btn" onClick={copyAll}>
            Copiar
          </button>
          <button type="button" className="btn ghost" onClick={exportTickets}>
            Baixar
          </button>
          <button type="button" className="btn ghost" onClick={() => window.print()}>
            Imprimir
          </button>
          <button type="button" className="btn ghost" disabled={busy} onClick={optimize}>
            {busy ? 'Gerando…' : 'Gerar outros'}
          </button>
        </div>
        <div>
          {jogos.map((j, i) => (
            <div key={i} className="jogo quinze">
              <span className="idx">{DZ(i + 1)}</span>
              <Dezenas lista={j} destaque={fixas} />
              {result.popularidade ? <Disputa nota={result.popularidade[i]} /> : null}
            </div>
          ))}
        </div>
      </section>

      <Secao titulo="Jogos em texto" extra="para copiar à mão">
        <textarea readOnly rows={Math.min(12, n + 1)} value={texto} aria-label="Jogos em texto" />
      </Secao>

      {hr && (
        <Secao titulo="Como teriam ido no passado" ajuda="historico" abertaNoComputador>
          <p className="desc">
            Estes jogos repetidos nos {NUM(hr.n)} concursos já realizados. A porcentagem é a parte dos concursos em que pelo menos um jogo chegou àquela pontuação.
          </p>
          <Numeros
            itens={[12, 13, 14].map((q) => ({
              rotulo: `${q} pontos ou mais`,
              valor: PCT(hr['rate' + q]),
              detalhe: umACada(hr['rate' + q]),
            }))}
          />
          {(() => {
            const maiores = hr.wins.filter((w) => w.pts >= 13);
            if (!maiores.length) return <p className="desc">Nenhum concurso com 13 pontos ou mais. É o esperado para poucos jogos: cada jogo faz 13+ cerca de 1 vez a cada 670 concursos.</p>;
            return (
              <details className="mais">
                <summary>
                  Ver os {NUM(maiores.length)} concursos com 13 pontos ou mais ({[13, 14, 15].map((q) => `${maiores.filter((w) => w.pts === q).length}× ${q}`).join(' · ')})
                </summary>
                <table>
                  <thead>
                    <tr>
                      <th>Concurso</th>
                      <th>Melhor pontuação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {maiores.slice(0, 15).map((w, i) => (
                      <tr key={i}>
                        <td>{w.c}</td>
                        <td className={w.pts >= 14 ? 'pos' : 'gld'}>{w.pts} pontos</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {maiores.length > 15 && <p className="desc">E mais {maiores.length - 15}.</p>}
              </details>
            );
          })()}
          <p className="desc">O passado não indica o próximo sorteio: cada concurso é independente.</p>
        </Secao>
      )}

      {matrix.length > 0 && result.strategy === 'wheel' && (
        <Secao titulo="Matriz de garantia" ajuda="matriz">
          <p className="desc">O mínimo de pontos do seu melhor jogo, conforme quantas das {poolSize} dezenas do grupo forem sorteadas.</p>
          <div className="rolagem">
            <table>
              <thead>
                <tr>
                  <th>Saíram do grupo</th>
                  <th>Garante</th>
                  <th>Chance de acontecer</th>
                  <th>Melhor caso</th>
                </tr>
              </thead>
              <tbody>
                {matrix
                  .slice()
                  .reverse()
                  .filter((r) => r.prob > 1e-7 || r.j >= poolSize - 3)
                  .map((r) => (
                    <tr key={r.j}>
                      <td>{r.j}</td>
                      <td className={r.minScore >= 14 ? 'pos' : r.minScore >= 12 ? 'gld' : ''}>
                        <b>
                          {r.minScore} pts{r.sampled ? '*' : ''}
                        </b>
                      </td>
                      <td>{r.prob < 0.001 ? 'menos de 0,1%' : PCT(r.prob)}</td>
                      <td>{r.best} pts</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          {matrix.some((r) => r.sampled) && <p className="desc">* linha conferida por amostragem.</p>}
        </Secao>
      )}

      <Secao titulo="Teste no histórico" ajuda="backtest" aberta={!!bt}>
        <p className="desc">
          Simula apostar estes jogos em {NUM(periodLen)} concursos e compara com {NUM(n)} jogos sorteados ao acaso: quanto teria gasto e quanto teria voltado.
        </p>
        <button type="button" className="btn ghost noprint" disabled={busy} onClick={runBacktest}>
          {busy ? 'Calculando…' : bt ? 'Refazer o teste' : 'Fazer o teste'}
        </button>
        {bt && (
          <>
            <p className="leitura num">
              Teria gasto <b>{BRL(bt.mine.cost)}</b> e recebido <b>{BRL(bt.mine.ret)}</b>: de cada R$ 1 apostado, voltaram R$ {DEC(bt.mine.cost > 0 ? bt.mine.ret / bt.mine.cost : 0)}.
            </p>
            {bt.mine.reais != null && (
              <p className="desc">
                {bt.mine.reais > 0
                  ? `Prêmios reais em ${NUM(bt.mine.reais)} concursos; nos demais, valores estimados.`
                  : 'A base não tem o valor pago nestes concursos: os prêmios de 14 e 15 pontos foram estimados com os valores médios.'}
              </p>
            )}
            <div className="rolagem">
              <table>
                <thead>
                  <tr>
                    <th />
                    <th>Seus jogos</th>
                    <th>Ao acaso</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Gasto</td>
                    <td>{BRL(bt.mine.cost)}</td>
                    <td>{BRL(bt.rnd.cost)}</td>
                  </tr>
                  <tr>
                    <td>Retorno</td>
                    <td>{BRL(bt.mine.ret)}</td>
                    <td>{BRL(bt.rnd.ret)}</td>
                  </tr>
                  <tr>
                    <td>Resultado</td>
                    <td className={bt.mine.ret >= bt.mine.cost ? 'pos' : 'neg'}>{BRL(bt.mine.ret - bt.mine.cost)}</td>
                    <td className={bt.rnd.ret >= bt.rnd.cost ? 'pos' : 'neg'}>{BRL(bt.rnd.ret - bt.rnd.cost)}</td>
                  </tr>
                  {[
                    ['11+', 'rateAny'],
                    ['12+', 'rate12'],
                    ['13+', 'rate13'],
                  ].map(([q, k]) => (
                    <tr key={k}>
                      <td>Concursos com {q}</td>
                      <td>{PCT(bt.mine[k])}</td>
                      <td>{PCT(bt.rnd[k])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <h3>Gasto e retorno acumulados</h3>
            <Grafico series={bt.mine.series} />
            <p className="desc num">
              Prêmios no período: {[15, 14, 13, 12, 11].map((q) => `${NUM(bt.mine.tier[q])}× ${q}`).join(' · ')}. O gasto cresce mais rápido que o retorno nos dois casos: a loteria
              devolve em prêmios menos do que arrecada.
            </p>
          </>
        )}
      </Secao>
    </div>
  );
}
