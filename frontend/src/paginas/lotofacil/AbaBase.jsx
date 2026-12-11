import Ajuda from '../../componentes/Ajuda.jsx';
import Numeros from '../../componentes/Numeros.jsx';
import Secao from '../../componentes/Secao.jsx';
import Volante from '../../componentes/Volante.jsx';
import { NUM, PCT } from '../../lib/formatos.js';

// Tela "Base de concursos": adicionar sorteios recentes, exportar a base e ver a frequência.
export default function AbaBase(p) {
  const menor = Math.min(...Object.values(p.freq));
  return (
    <div className="pilha">
      <div className="titulo-tela">
        <h1>Base de concursos</h1>
        <p>Se saiu um sorteio novo, digite as 15 dezenas e toque em Adicionar.</p>
        <Ajuda topico="baseConcursos" rotulo="Como funciona?" />
      </div>

      <section className="panel">
        <Numeros
          itens={[
            { rotulo: 'Concursos', valor: NUM(p.totalConcursos), detalhe: `até o ${p.lastC}` },
            { rotulo: 'Adicionados aqui', valor: NUM(p.extras.length), detalhe: 'nesta visita' },
            { rotulo: 'Volta por R$ 1', valor: 'R$ ' + (1 + p.roi).toFixed(2).replace('.', ','), detalhe: 'em média, por jogo', tom: 'neg' },
          ]}
        />
      </section>

      <section className="panel">
        <h2>
          Adicionar um sorteio
          <Ajuda topico="base" />
        </h2>
        <p className="desc">A base vai até o concurso {p.lastC}. O que você adicionar vale enquanto esta página estiver aberta.</p>
        <div className="linha-campo">
          <div style={{ flex: '0 0 96px' }}>
            <label className="rotulo" htmlFor="b-conc">Concurso</label>
            <input id="b-conc" type="text" inputMode="numeric" value={p.addC} onChange={(e) => p.setAddC(e.target.value)} placeholder={String(p.lastC + 1)} />
          </div>
          <div>
            <label className="rotulo" htmlFor="b-dez">As 15 dezenas</label>
            <input id="b-dez" type="text" inputMode="numeric" value={p.addNums} onChange={(e) => p.setAddNums(e.target.value)} placeholder="01 02 03 05 08 …" />
          </div>
        </div>
        <button type="button" className="btn" onClick={p.doAdd}>
          Adicionar sorteio
        </button>
      </section>

      <Secao titulo="Adicionar vários de uma vez">
        <label className="rotulo" htmlFor="b-lote">Um sorteio por linha: número do concurso e as 15 dezenas, ou só as 15 dezenas</label>
        <textarea id="b-lote" rows="4" value={p.importTxt} onChange={(e) => p.setImportTxt(e.target.value)} placeholder="3247, 1, 3, 4, 7, 9, 11, 12, 14, 16, 18, 20, 21, 23, 24, 25" />
        <div className="acoes">
          <button type="button" className="btn ghost" onClick={p.doImport}>
            Adicionar a lista
          </button>
        </div>
      </Secao>

      <Secao titulo="Frequência de cada dezena" extra={p.periodMode === '5y' ? 'últimos 5 anos' : 'todo o histórico'}>
        <div className="seg" role="group" aria-label="Período">
          <button type="button" className={p.periodMode === '5y' ? 'on' : ''} onClick={() => p.setPeriodMode('5y')}>
            Últimos 5 anos
          </button>
          <button type="button" className={p.periodMode === 'all' ? 'on' : ''} onClick={() => p.setPeriodMode('all')}>
            Tudo ({NUM(p.totalConcursos)})
          </button>
        </div>
        <Volante mask={0} freq={p.freq} maxFreq={p.maxFreq} periodLen={p.periodLen} />
        <p className="desc num">
          Esperado: 60% para cada dezena. A que mais saiu: {PCT(p.maxFreq / p.periodLen)}; a que menos saiu: {PCT(menor / p.periodLen)}. A diferença é do tamanho que o acaso produz.
        </p>
      </Secao>

      <Secao titulo="Prêmios de 14 e 15 pontos" ajuda="premios">
        <div className="campos">
          <div>
            <label className="rotulo" htmlFor="b-p14">Prêmio médio de 14 pontos (R$)</label>
            <input id="b-p14" type="number" inputMode="decimal" value={p.p14} onChange={(e) => p.setP14(+e.target.value)} />
          </div>
          <div>
            <label className="rotulo" htmlFor="b-p15">Prêmio médio de 15 pontos (R$)</label>
            <input id="b-p15" type="number" inputMode="decimal" value={p.p15} onChange={(e) => p.setP15(+e.target.value)} />
          </div>
        </div>
      </Secao>

      <button type="button" className="btn ghost" onClick={p.exportarBase}>
        Baixar a base completa (CSV)
      </button>
    </div>
  );
}
