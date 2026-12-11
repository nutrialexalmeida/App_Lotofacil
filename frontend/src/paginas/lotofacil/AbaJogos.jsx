import Ajuda from '../../componentes/Ajuda.jsx';
import { BASE } from '../../lib/probabilidade.js';
import { BRL, NUM, PCT } from '../../lib/formatos.js';
import Chart from '../../componentes/Grafico.jsx';
import { maskToNums } from '../../lib/mascaras.js';

// Aba 2: jogos gerados, matriz de garantia e backtest.
export default function AbaJogos({
  bt,
  busy,
  copyAll,
  exportTickets,
  matrix,
  periodLen,
  poolNums,
  result,
  runBacktest,
}) {
  return (
    <div>
      {!result ? (
        <div className="panel">
          <div className="note">
            {'Vá em '} <b>Montar</b>
            {' e gere os jogos primeiro.'}
          </div>
        </div>
      ) : (
        <>
          <div className="grid3" style={{ marginBottom: 16 }}>
            <div className="stat">
              <div className="k">{result.strategy === 'spread' ? 'Estratégia' : 'Garantia obtida'}</div>
              {result.strategy === 'spread' ? (
                <>
                  <div className="v acc" style={{ fontSize: 18 }}>
                    Máx. acertos
                  </div>
                  <div
                    className="k"
                    style={{
                      marginTop: 4,
                      textTransform: 'none',
                    }}
                  >
                    {'espalhado sobre '}
                    {poolNums.length}
                    {' dezenas (mín. sobreposição)'}
                  </div>
                </>
              ) : (
                <>
                  <div className={'v ' + (result.target.g >= 14 ? 'pos' : result.target.g >= 12 ? 'gld' : '')}>
                    {result.target.g}
                    {' pts'}
                  </div>
                  <div
                    className="k"
                    style={{
                      marginTop: 4,
                      textTransform: 'none',
                    }}
                  >
                    {'se acertar '}
                    {result.target.t}
                    {' das '}
                    {poolNums.length}
                    {' — dispara ~'}
                    {PCT(result.target.prob)}
                    {' dos concursos'}
                    {result.fullCovered ? ' · cobertura 100%' : ''}
                  </div>
                </>
              )}
            </div>
            <div className="stat">
              <div className="k">Jogos gerados</div>
              <div className="v">
                {result.tickets.length}{' '}
                <span
                  style={{
                    fontSize: 14,
                    color: 'var(--muted)',
                  }}
                >
                  {' / '}
                  {result.B}
                </span>
              </div>
              <div
                className="k"
                style={{
                  marginTop: 4,
                  textTransform: 'none',
                }}
              >
                {result.strategy === 'spread'
                  ? new Set(result.tickets).size === result.tickets.length
                    ? 'todos distintos ✓'
                    : new Set(result.tickets).size + ' distintos'
                  : result.used + ' bastam p/ a garantia'}
              </div>
            </div>
            <div className="stat">
              <div className="k">Custo/concurso</div> <div className="v sm">{BRL(result.tickets.length * BASE)}</div>
            </div>
          </div>
          {result.hr && (
            <div className="grid3" style={{ marginBottom: 16 }}>
              <div className="stat">
                <div className="k">Concursos com ≥12 pts</div> <div className="v sm acc">{PCT(result.hr.rate12)}</div>
                <div
                  className="k"
                  style={{
                    marginTop: 3,
                    textTransform: 'none',
                  }}
                >
                  esperado no histórico
                </div>
              </div>
              <div className="stat">
                <div className="k">Concursos com ≥13 pts</div> <div className="v sm gld">{PCT(result.hr.rate13)}</div>
                <div
                  className="k"
                  style={{
                    marginTop: 3,
                    textTransform: 'none',
                  }}
                >
                  {'≈ 1 a cada '}
                  {result.hr.rate13 > 0 ? Math.round(1 / result.hr.rate13) : '∞'}
                </div>
              </div>
              <div className="stat">
                <div className="k">Concursos com ≥14 pts</div> <div className="v sm">{PCT(result.hr.rate14)}</div>
                <div
                  className="k"
                  style={{
                    marginTop: 3,
                    textTransform: 'none',
                  }}
                >
                  {'≈ 1 a cada '}
                  {result.hr.rate14 > 0 ? NUM(Math.round(1 / result.hr.rate14)) : '—'}
                </div>
              </div>
            </div>
          )}
          {result.F > 0 && (
            <div className="note warn" style={{ marginBottom: 16 }}>
              {
                'Com fixas, a taxa acima vale só para ESTE histórico. Se você escolheu as fixas pela frequência passada, parte do ganho é viés de seleção (overfitting) e regride fora da amostra — e o ≥11 cai porque há menos espalhamento. O espalhamento '
              }
              <b>puro</b>
              {' (sem fixas) é o mais robusto pra maximizar acertos.'}
            </div>
          )}
          {result.hr && (
            <div className="panel">
              <h2>Teríamos vencido em concursos anteriores?<Ajuda topico="historico" /></h2>
              <p className="desc">
                {'Estes '}
                {result.tickets.length}
                {' jogos rodados contra os '}
                {NUM(result.hr.n)}
                {' concursos da base. Vitória relevante = '} <b>≥13 pontos</b>
                {' (13 = R$35, 14 e 15 = prêmios maiores).'}
              </p>
              <div className="grid3" style={{ marginBottom: 12 }}>
                <div className="stat">
                  <div className="k">Concursos com 13 pts</div>
                  <div className="v gld">{result.hr.wins.filter((w) => w.pts === 13).length}</div>
                </div>
                <div className="stat">
                  <div className="k">Com 14 pts</div>
                  <div className="v pos">{result.hr.wins.filter((w) => w.pts === 14).length}</div>
                </div>
                <div className="stat">
                  <div className="k">Com 15 pts</div>
                  <div className="v pos">{result.hr.wins.filter((w) => w.pts === 15).length}</div>
                </div>
              </div>
              {result.hr.wins.length === 0 ? (
                <div className="note">
                  {
                    'Nenhum ≥13 nesta base com este conjunto — é o esperado: cada jogo acerta ≥13 ~1 vez a cada ~670 concursos, e mesmo com '
                  }
                  {result.tickets.length}
                  {' jogos a base tem '}
                  {NUM(result.hr.n)}.
                </div>
              ) : (
                <>
                  <table>
                    <thead>
                      <tr>
                        <th>Concurso</th> <th>Melhor pontuação</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.hr.wins.slice(0, 15).map((w, i) => (
                        <tr key={i}>
                          <td>{w.c}</td>
                          <td className={w.pts >= 14 ? 'pos' : 'gld'} style={{ fontWeight: 700 }}>
                            {w.pts}
                            {' pts'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {result.hr.wins.length > 15 && (
                    <div className="note" style={{ marginTop: 8 }}>
                      {'… e mais '}
                      {result.hr.wins.length - 15}
                      {' concurso(s) com ≥13.'}
                    </div>
                  )}
                </>
              )}
              <div className="note warn" style={{ marginTop: 10 }}>
                {'Ter “vencido” no passado '} <b>não</b>
                {
                  ' prevê o futuro — cada sorteio é independente. Isto mede o desempenho histórico do conjunto, não promessa de prêmio.'
                }
              </div>
            </div>
          )}
          {result.tickets.length < result.B && (
            <div className="note warn" style={{ marginBottom: 12 }}>
              {'Só existem '} <b>{result.tickets.length}</b>
              {' jogos distintos possíveis com este pool/fixas — você pediu '}
              {result.B}. Aumente o tamanho do pool (ou reduza as fixas) para gerar mais sequências.
            </div>
          )}
          {result.coverage != null && !result.fullCovered && (
            <div className="note warn" style={{ marginBottom: 12 }}>
              {'Cobertura parcial de '}
              {PCT(result.coverage)}
              {' no alvo '}
              {result.target.g}-se-{result.target.t}. Para garantia total, aumente os jogos ou reduza o pool. Garantia
              mínima real abaixo.
            </div>
          )}
          {result.heur && (
            <div className="note warn" style={{ marginBottom: 12 }}>
              Pool grande — usei heurística de espalhamento. Garantia mínima verificada abaixo.
            </div>
          )}
          <div className="grid2">
            <div className="panel">
              <div
                className="row noprint"
                style={{
                  justifyContent: 'space-between',
                  marginBottom: 10,
                }}
              >
                <h2 style={{ margin: 0 }}>
                  {'Os '}
                  {result.tickets.length}
                  {' jogos'}
                  {result.F > 0 ? ` · ${result.F} fixa(s)` : ''}
                </h2>
                <div
                  style={{
                    display: 'flex',
                    gap: 8,
                  }}
                >
                  <button className="btn ghost" onClick={() => window.print()}>
                    Imprimir
                  </button>
                  <button className="btn ghost" onClick={exportTickets}>
                    Exportar CSV
                  </button>
                </div>
              </div>
              {result.F > 0 && (
                <div className="note" style={{ marginBottom: 8 }}>
                  {'Em '} <b className="gld">dourado</b>
                  {', as '}
                  {result.F}
                  {' fixas (em todos os jogos). Pronto pra transferir pra cartela.'}
                </div>
              )}
              <div>
                {result.tickets.map((t, i) => (
                  <div key={i} className="jogo">
                    <span className="idx">{String(i + 1).padStart(2, '0')}</span>
                    {maskToNums(t).map((n) => {
                      const fx = result.fixedMask && result.fixedMask & (1 << (n - 1));
                      return (
                        <span key={n} className={'dz' + (fx ? ' fix' : '')}>
                          {String(n).padStart(2, '0')}
                        </span>
                      );
                    })}
                  </div>
                ))}
              </div>
              <hr className="hr" />
              <div
                className="row noprint"
                style={{
                  justifyContent: 'space-between',
                  marginBottom: 6,
                }}
              >
                <label className="fld" style={{ margin: 0 }}>
                  {'Todas as '}
                  {result.tickets.length}
                  {' sequências (texto)'}
                </label>
                <button className="btn ghost" onClick={copyAll}>
                  Copiar todas
                </button>
              </div>
              <textarea
                readOnly={true}
                rows="6"
                value={result.tickets
                  .map(
                    (t, i) =>
                      String(i + 1).padStart(2, '0') +
                      ': ' +
                      maskToNums(t)
                        .map((n) => String(n).padStart(2, '0'))
                        .join(' '),
                  )
                  .join('\n')}
              />
            </div>
            <div className="panel">
              <h2>Matriz de garantia verificada<Ajuda topico="matriz" /></h2>
              <p className="desc">
                {'Pontuação mínima garantida conforme quantas das suas '}
                {poolNums.length}
                {' dezenas saem.'}
              </p>
              <table>
                <thead>
                  <tr>
                    <th>
                      {'Acertou j das '}
                      {poolNums.length}
                    </th>
                    <th>Garante ≥</th> <th>P(ocorrer)</th> <th>Melhor caso</th>
                  </tr>
                </thead>
                <tbody>
                  {matrix
                    .slice()
                    .reverse()
                    .filter((r) => r.prob > 1e-7 || r.j >= poolNums.length - 3)
                    .map((r) => (
                      <tr key={r.j}>
                        <td>{r.j}</td>
                        <td
                          style={{ fontWeight: 700 }}
                          className={r.minScore >= 14 ? 'pos' : r.minScore >= 12 ? 'gld' : ''}
                        >
                          {r.minScore}
                          {' pts'}
                          {r.sampled ? '*' : ''}
                        </td>
                        <td style={{ color: 'var(--muted)' }}>{r.prob < 0.001 ? '<0,1%' : PCT(r.prob)}</td>
                        <td style={{ color: 'var(--muted)' }}>
                          {r.best}
                          {' pts'}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
              <hr className="hr" />
              <button className="btn noprint" disabled={busy} onClick={runBacktest}>
                {busy ? 'Rodando…' : 'Rodar backtest no histórico (' + NUM(periodLen) + ' concursos)'}
              </button>
            </div>
          </div>
          {bt && (
            <>
              <div className="panel">
                <h2>
                  {'Backtest: seu fechamento vs. '}
                  {result.tickets.length}
                  {' jogos aleatórios'}
                </h2>
                <p className="desc">
                  {'Mesma quantidade de jogos, no mesmo histórico. Mostra que otimizar melhora a '}{' '}
                  <b>consistência das faixas baixas</b>
                  {' — mas o resultado financeiro continua negativo nos dois.'}
                </p>
                <table>
                  <thead>
                    <tr>
                      <th /> <th>Otimizado</th> <th>Aleatório</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Gasto total</td> <td className="neg">{BRL(bt.mine.cost)}</td>
                      <td className="neg">{BRL(bt.rnd.cost)}</td>
                    </tr>
                    <tr>
                      <td>Retorno total</td> <td className="pos">{BRL(bt.mine.ret)}</td>
                      <td className="pos">{BRL(bt.rnd.ret)}</td>
                    </tr>
                    <tr>
                      <td>Resultado líquido</td>
                      <td className={bt.mine.ret - bt.mine.cost >= 0 ? 'pos' : 'neg'}>
                        {BRL(bt.mine.ret - bt.mine.cost)}
                      </td>
                      <td className={bt.rnd.ret - bt.rnd.cost >= 0 ? 'pos' : 'neg'}>{BRL(bt.rnd.ret - bt.rnd.cost)}</td>
                    </tr>
                    <tr>
                      <td>ROI</td> <td className="neg">{PCT(bt.mine.ret / bt.mine.cost - 1)}</td>
                      <td className="neg">{PCT(bt.rnd.ret / bt.rnd.cost - 1)}</td>
                    </tr>
                    <tr>
                      <td>% concursos com ≥11 pts</td> <td className="acc">{PCT(bt.mine.rateAny)}</td>
                      <td>{PCT(bt.rnd.rateAny)}</td>
                    </tr>
                    <tr>
                      <td>% concursos com ≥12 pts</td> <td className="acc">{PCT(bt.mine.rate12)}</td>
                      <td>{PCT(bt.rnd.rate12)}</td>
                    </tr>
                    <tr>
                      <td>% concursos com ≥13 pts</td> <td className="acc">{PCT(bt.mine.rate13)}</td>
                      <td>{PCT(bt.rnd.rate13)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="panel">
                <h2>Custo × retorno acumulado (otimizado)<Ajuda topico="backtest" /></h2> <Chart series={bt.mine.series} />
                <div className="note">
                  {'Faixas no período: '}
                  {[15, 14, 13, 12, 11].map((q) => `${bt.mine.tier[q]}×${q}`).join(' · ')}. A linha de custo cresce
                  sempre mais rápido — é assim que a matemática funciona.
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
