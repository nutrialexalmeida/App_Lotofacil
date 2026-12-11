import Ajuda from '../../componentes/Ajuda.jsx';
import { BRL, NUM, PCT } from '../../lib/formatos.js';
import { Cb, TOTAL, pTrig } from '../../lib/probabilidade.js';
import Volante from '../../componentes/Volante.jsx';
import { popcount } from '../../lib/mascaras.js';

// Aba 1: monta o pool, define o orçamento e a estratégia e pede os jogos ao backend.
export default function AbaOtimizador({
  B,
  Ffx,
  TARGETS,
  busy,
  calibrate,
  custoConcurso,
  fixedMask,
  freq,
  inputMode,
  maxDistinct,
  maxFreq,
  nJogos,
  optimize,
  orcamento,
  periodLen,
  poolMask,
  poolMethod,
  poolNums,
  poolSize,
  setInputMode,
  setNJogos,
  setOrcamento,
  setPoolMask,
  setPoolMethod,
  setPoolSize,
  setStrategy,
  setTargetId,
  strategy,
  targetId,
  toggleFixed,
  totalConcursos,
}) {
  return (
    <div>
      <div className="grid2 montar">
        <div className="panel">
          <h2>Dezenas que entram nos jogos<Ajuda topico="pool" /></h2>
          <p className="desc">
            De onde os jogos saem. O método não muda a probabilidade — só decide quais combinações cobrir.
          </p>
          <Volante
            mask={poolMask}
            freq={poolMethod === 'manual' ? null : freq}
            maxFreq={maxFreq}
            periodLen={periodLen}
            click={
              poolMethod === 'manual'
                ? (nm) => {
                    if (popcount(nm) <= 25) setPoolMask(nm);
                  }
                : null
            }
          />
          <div className="chips" style={{ margin: '12px 0' }}>
            {[
              ['freq', 'Mais frequentes'],
              ['balanced', 'Equilibrado'],
              ['random', 'Aleatório'],
              ['manual', 'Manual'],
            ].map(([k, l]) => (
              <button key={k} className={'chip' + (poolMethod === k ? ' on' : '')} onClick={() => setPoolMethod(k)}>
                {l}
              </button>
            ))}
          </div>
          {poolMethod !== 'manual' && (
            <div>
              <label className="fld">
                {'Tamanho do pool: '}
                {poolSize}
                {' dezenas'}
              </label>
              <input
                type="range"
                min="15"
                max="25"
                value={poolSize}
                onChange={(e) => setPoolSize(+e.target.value)}
                style={{ width: '100%' }}
              />
              <div
                className="note"
                style={{
                  marginTop: 8,
                  fontSize: 11.5,
                }}
              >
                {'Para '} <b>espalhamento (máx. acertos)</b>
                {' use '} <b>25</b>
                {'. Para '} <b>fechamento (garantia)</b>
                {' a faixa útil é '} <b>16–20</b>
                {' — acima disso o custo de cobrir tudo explode.'}
              </div>
            </div>
          )}
          <label className="fld" style={{ marginTop: 12 }}>
            {'Dezenas fixas — entram em todos os jogos (0 a 5) · '}
            {popcount(fixedMask)}
            {' travada(s)'}
            <Ajuda topico="fixas" />
          </label>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(13,1fr)',
              gap: 4,
            }}
          >
            {Array.from(
              {
                length: 25,
              },
              (_, i) => {
                const n = i + 1;
                const on = !!(fixedMask & (1 << i));
                return (
                  <button
                    key={n}
                    onClick={() => toggleFixed(n)}
                    className="chip"
                    style={{
                      padding: '4px 0',
                      textAlign: 'center',
                      borderColor: on ? 'var(--gold)' : 'var(--border)',
                      background: on ? 'var(--gold)' : 'var(--panel2)',
                      color: on ? '#2a2206' : 'var(--muted)',
                      fontWeight: on ? 700 : 400,
                    }}
                  >
                    {String(n).padStart(2, '0')}
                  </button>
                );
              },
            )}
          </div>
          {popcount(fixedMask) > 0 && (
            <div className="note warn" style={{ marginTop: 8 }}>
              {popcount(fixedMask)}
              {' fixa(s) em todos os jogos ('}
              {15 - popcount(fixedMask)}
              {' variáveis por jogo). Chance das '}
              {popcount(fixedMask)}
              {' saírem juntas: ~'}
              {PCT(Cb[25 - popcount(fixedMask)][15 - popcount(fixedMask)] / TOTAL)}. Se uma falhar, o teto de todos os
              jogos cai junto.
            </div>
          )}
          <div className="tag" style={{ marginTop: 8 }}>
            {poolNums.length}
            {' dezenas: '}
            {poolNums.map((n) => String(n).padStart(2, '0')).join(' ')}
          </div>
        </div>
        <div className="panel">
          <h2>Orçamento → quantos jogos<Ajuda topico="orcamento" /></h2>
          <div className="seg" style={{ marginBottom: 12 }}>
            <button className={inputMode === 'jogos' ? 'on' : ''} onClick={() => setInputMode('jogos')}>
              Definir nº de jogos
            </button>
            <button className={inputMode === 'orcamento' ? 'on' : ''} onClick={() => setInputMode('orcamento')}>
              Definir R$ por concurso
            </button>
          </div>
          {inputMode === 'jogos' ? (
            <div>
              <label className="fld">Quantos jogos criar</label>
              <input type="number" min="1" max="200" value={nJogos} onChange={(e) => setNJogos(+e.target.value)} />
            </div>
          ) : (
            <div>
              <label className="fld">Orçamento por concurso (R$)</label>
              <input type="number" value={orcamento} onChange={(e) => setOrcamento(+e.target.value)} />
            </div>
          )}
          <div className="grid3" style={{ margin: '12px 0' }}>
            <div className="stat">
              <div className="k">Jogos a gerar</div> <div className="v">{B}</div>
            </div>
            <div className="stat">
              <div className="k">Custo/concurso</div> <div className="v sm">{BRL(custoConcurso)}</div>
            </div>
            <div className="stat">
              <div className="k">Máx. distintos no pool</div>
              <div className={'v sm' + (maxDistinct < B ? ' neg' : '')}>{NUM(maxDistinct)}</div>
            </div>
          </div>
          <div className="note" style={{ marginBottom: 12 }}>
            {'A cartela inteira tem '}{' '}
            <b>
              {'C(25,15) = '}
              {NUM(TOTAL)}
            </b>
            {' combinações possíveis de 15 dezenas. Você joga '} <b>{B}</b>
            {' delas — e o app garante que sejam '} <b>todas diferentes</b>
            {' entre si.'}
          </div>
          {maxDistinct < B && (
            <div className="note warn" style={{ marginBottom: 12 }}>
              {'Com '}
              {poolNums.length}
              {' dezenas'}
              {Ffx ? ` e ${Ffx} fixas` : ''}
              {', só dá pra montar '} <b>{NUM(maxDistinct)}</b>
              {' jogo(s) '} <b>distinto(s)</b>
              {' — menos que os '}
              {B}
              {' pedidos. Para gerar as '}
              {B}
              {' sequências diferentes, aumente o pool (≥ '}
              {Math.max(16, poolNums.length + 1)}
              {' dezenas). Um pool de 15 = 1 único jogo possível.'}
            </div>
          )}
          <h2 style={{ fontSize: 14 }}>Estratégia</h2>
          <div className="ajuda-par">
            <Ajuda topico="espalhar" rotulo="O que é espalhar?" />
            <Ajuda topico="fechamento" rotulo="O que é fechamento?" />
          </div>
          <div className="seg" style={{ marginBottom: 10 }}>
            <button className={strategy === 'spread' ? 'on' : ''} onClick={() => setStrategy('spread')}>
              Máx. acertos (espalhar)
            </button>
            <button className={strategy === 'wheel' ? 'on' : ''} onClick={() => setStrategy('wheel')}>
              Garantia (fechamento)
            </button>
          </div>
          {strategy === 'wheel' && (
            <select value={targetId} onChange={(e) => setTargetId(e.target.value)} style={{ marginBottom: 12 }}>
              <option value="auto">
                {'Auto — a melhor garantia que couber nos '}
                {B}
                {' jogos'}
              </option>
              {TARGETS.filter((t) => t.t <= poolNums.length).map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                  {' · dispara ~'}
                  {PCT(pTrig(poolNums.length, t.t))}
                </option>
              ))}
            </select>
          )}
          <div
            style={{
              display: 'flex',
              gap: 8,
              flexWrap: 'wrap',
            }}
          >
            <button className="btn" disabled={busy} onClick={optimize}>
              {busy ? 'Otimizando…' : 'Gerar os ' + B + ' jogos'}
            </button>
            <button className="btn gold" disabled={busy} onClick={calibrate}>
              Calibrar R$50 (máx. acertos)
            </button>
          </div>
          <div className="note" style={{ marginTop: 12 }}>
            <b>Máx. acertos</b>
            {' (calibrado no backtest dos '}
            {NUM(totalConcursos)}
            {' concursos): espalha os jogos com mínima sobreposição — maximiza a probabilidade de cair em 13/14/15.'}
            <br /> <b>Garantia</b>
            {': fechamento que assegura X pontos se Y dezenas saírem — mais previsível quando seu pool bate, mas '}{' '}
            <i>menor</i>
            {' taxa de acerto geral.'}
          </div>
        </div>
      </div>
    </div>
  );
}
