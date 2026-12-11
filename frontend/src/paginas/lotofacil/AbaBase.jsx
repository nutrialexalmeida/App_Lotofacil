import Ajuda from '../../componentes/Ajuda.jsx';
import { NUM, PCT } from '../../lib/formatos.js';
import Volante from '../../componentes/Volante.jsx';

// Aba 3: frequência histórica e sorteios adicionados na sessão.
export default function AbaBase({
  addC,
  addNums,
  doAdd,
  doImport,
  exportarBase,
  freq,
  importTxt,
  lastC,
  maxFreq,
  p14,
  p15,
  periodLen,
  periodMode,
  poolMask,
  roi,
  setAddC,
  setAddNums,
  setImportTxt,
  setP14,
  setP15,
  setPeriodMode,
  totalConcursos,
}) {
  return (
    <div className="grid2">
      <div className="panel">
        <h2>
          {'Frequência (período: '}
          {periodMode === '5y' ? '~5 anos' : 'tudo'})
        </h2>
        <div className="seg noprint" style={{ marginBottom: 12 }}>
          <button className={periodMode === '5y' ? 'on' : ''} onClick={() => setPeriodMode('5y')}>
            ~5 anos
          </button>
          <button className={periodMode === 'all' ? 'on' : ''} onClick={() => setPeriodMode('all')}>
            Tudo ({NUM(totalConcursos)})
          </button>
        </div>
        <Volante mask={poolMask} freq={freq} maxFreq={maxFreq} periodLen={periodLen} />
        <div className="note" style={{ marginTop: 12 }}>
          {'Esperado: '}
          {PCT(0.6)}
          {'. Mais sorteada: '} <b className="gld">{PCT(maxFreq / periodLen)}</b>
          {' · menos: '} <b>{PCT(Math.min(...Object.values(freq)) / periodLen)}</b>. Diferença = ruído.
        </div>
      </div>
      <div className="panel">
        <h2>Adicionar / atualizar sorteios<Ajuda topico="base" /></h2>
        <p className="desc">
          {'Base completa e validada até o concurso '}
          {lastC}
          {
            '. Para os próximos, cole abaixo o resultado do app Loterias Caixa; eles valem enquanto esta página estiver aberta.'
          }
        </p>
        <div className="row" style={{ marginBottom: 8 }}>
          <div style={{ flex: '0 0 84px' }}>
            <label className="fld">Concurso</label>
            <input type="text" value={addC} onChange={(e) => setAddC(e.target.value)} placeholder="auto" />
          </div>
          <div style={{ flex: 2 }}>
            <label className="fld">15 dezenas</label>
            <input
              type="text"
              value={addNums}
              onChange={(e) => setAddNums(e.target.value)}
              placeholder="1 2 3 5 8 ..."
            />
          </div>
          <button className="btn" onClick={doAdd}>
            Add
          </button>
        </div>
        <label className="fld">Importar em lote (nº + 15 dezenas, ou só 15 dezenas, por linha)</label>
        <textarea
          rows="3"
          value={importTxt}
          onChange={(e) => setImportTxt(e.target.value)}
          placeholder="3247, 1, 3, 4, 7, 9, 11, 12, 14, 16, 18, 20, 21, 23, 24, 25"
        />
        <div className="row" style={{ marginTop: 8 }}>
          <button className="btn ghost" onClick={doImport}>
            Importar lote
          </button>
          <button className="btn ghost" onClick={exportarBase}>
            Exportar base
          </button>
        </div>
        <hr className="hr" />
        <div className="grid3">
          <div className="stat">
            <div className="k">Concursos</div> <div className="v">{NUM(totalConcursos)}</div>
          </div>
          <div className="stat">
            <div className="k">Na janela</div> <div className="v sm">{NUM(periodLen)}</div>
          </div>
          <div className="stat">
            <div className="k">EV / bilhete</div> <div className="v sm neg">{PCT(roi)}</div>
          </div>
        </div>
        <div className="row" style={{ marginTop: 10 }}>
          <div>
            <label className="fld">Prêmio médio 14 pts</label>
            <input type="number" value={p14} onChange={(e) => setP14(+e.target.value)} />
          </div>
          <div>
            <label className="fld">Prêmio médio 15 pts</label>
            <input type="number" value={p15} onChange={(e) => setP15(+e.target.value)} />
          </div>
        </div>
      </div>
    </div>
  );
}
