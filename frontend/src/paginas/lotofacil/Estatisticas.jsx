import { useEffect, useState } from 'react';
import Ajuda from '../../componentes/Ajuda.jsx';
import Secao from '../../componentes/Secao.jsx';
import Dezenas from '../../componentes/Dezenas.jsx';
import Volante from '../../componentes/Volante.jsx';
import { avisar } from '../../componentes/Avisos.jsx';
import { DZ, NUM, PCT, copiarTexto } from '../../lib/formatos.js';
import { buscarEstatisticas } from '../../servicos/lotofacil.js';
import PainelAnalise from './PainelAnalise.jsx';
import Chance14 from './Chance14.jsx';
import Evidencias from './Evidencias.jsx';

const TAMANHOS = [15, 14, 13];

// Tela "Números": dá para prever?, as 15 dezenas que mais saíram, as combinações que se
// repetiram, o mapa de frequência, as sugestões de fixas e o custo de cada chance de 14 pontos.
export default function Estatisticas({ periodMode, setPeriodMode, extras, analise, freq, maxFreq, periodLen, poolMask, totalConcursos, novoSorteio, travarFixas, usarComoPool, B, custoConcurso }) {
  const [dados, setDados] = useState(null);
  const [erro, setErro] = useState('');
  const [tamanho, setTamanho] = useState(14);
  useEffect(() => {
    let vivo = true;
    setDados(null);
    setErro('');
    buscarEstatisticas(periodMode, extras)
      .then((d) => vivo && setDados(d))
      .catch((e) => vivo && setErro(e.message));
    return () => {
      vivo = false;
    };
  }, [periodMode, extras]);

  const top = dados?.maisSorteadas;
  const rep = dados?.repetidos[tamanho];

  return (
    <div className="pilha">
      <div className="titulo-tela">
        <h1>Números do histórico</h1>
        <p>Veja o que mais saiu e se dá para prever. Nada aqui muda a chance do próximo sorteio.</p>
        <Ajuda topico="numeros" rotulo="Como funciona?" />
      </div>
      <div className="seg noprint" role="group" aria-label="Período">
        <button type="button" className={periodMode === '5y' ? 'on' : ''} onClick={() => setPeriodMode('5y')}>
          Últimos 5 anos
        </button>
        <button type="button" className={periodMode === 'all' ? 'on' : ''} onClick={() => setPeriodMode('all')}>
          Tudo ({NUM(totalConcursos)})
        </button>
      </div>

      <Evidencias />

      {erro && (
        <div className="note warn" role="alert">
          {erro} Troque o período ou recarregue a página.
        </div>
      )}
      {!dados && !erro && <div className="carregando">Cruzando os concursos…</div>}

      {top && (
        <Secao titulo="As 15 dezenas que mais saíram" ajuda="maisSorteadas" aberta resumo={<Dezenas lista={top.dezenas} />}>
          <p className="desc">Contando os {NUM(dados.concursos)} concursos do período. Em média, cada dezena sai em 60% dos sorteios.</p>
          <div className="acoes">
            <button
              type="button"
              className="btn ghost"
              onClick={async () => avisar((await copiarTexto(top.dezenas.map(DZ).join(' '))) ? 'Jogo copiado.' : 'Não deu para copiar. Anote as dezenas acima.')}
            >
              Copiar como jogo
            </button>
            <button type="button" className="btn ghost" onClick={() => usarComoPool(top.dezenas)}>
              Usar como grupo de dezenas
            </button>
          </div>
          <details className="mais">
            <summary>Ver quantas vezes cada uma saiu</summary>
            <div className="rolagem">
              <table>
                <thead>
                  <tr>
                    <th>Posição</th>
                    <th>Dezena</th>
                    <th>Vezes</th>
                    <th>% dos concursos</th>
                  </tr>
                </thead>
                <tbody>
                  {top.ranking.map((r, i) => (
                    <tr key={r.dezena}>
                      <td>{i + 1}º</td>
                      <td>
                        <b>{DZ(r.dezena)}</b>
                      </td>
                      <td>{NUM(r.vezes)}</td>
                      <td>{PCT(r.fracao)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
          <p className="desc">
            Se este jogo tivesse sido feito em todos os concursos do período, o melhor resultado seria <b>{top.melhorPontuacao} pontos</b>
            {[15, 14, 13, 12, 11].some((q) => top.acertosNoHistorico[q]) && (
              <> ({[15, 14, 13, 12, 11].filter((q) => top.acertosNoHistorico[q]).map((q) => `${top.acertosNoHistorico[q]}× ${q}`).join(' · ')})</>
            )}
            . A diferença entre a dezena que mais saiu e a que menos saiu é pequena.
          </p>
        </Secao>
      )}

      {dados && (
        <Secao titulo="Combinações que se repetiram" ajuda="repetidas" extra={`${NUM(dados.repetidos[14].total)} de 14 dezenas`}>
          <p className="desc">Grupos de dezenas que saíram juntos em mais de um concurso. Escolha o tamanho do grupo.</p>
          <div className="seg" role="group" aria-label="Tamanho do grupo">
            {TAMANHOS.map((t) => (
              <button key={t} type="button" className={tamanho === t ? 'on' : ''} onClick={() => setTamanho(t)}>
                {t} dezenas ({NUM(dados.repetidos[t].total)})
              </button>
            ))}
          </div>
          {rep.total === 0 ? (
            <p className="desc">{tamanho === 15 ? 'Nenhum resultado completo de 15 dezenas se repetiu neste período.' : `Nenhuma combinação de ${tamanho} dezenas se repetiu neste período.`}</p>
          ) : (
            <>
              <p className="desc">
                {NUM(rep.total)} combinações de {tamanho} dezenas saíram em mais de um concurso; a mais repetida saiu <b>{rep.maisVezes} vezes</b>.
                {rep.total > rep.lista.length ? ` Abaixo, as ${rep.lista.length} primeiras.` : ''}
              </p>
              <div>
                {rep.lista.map((c, i) => (
                  <div key={i} className="repetido">
                    <div className="repetido-topo">
                      <span className="pill">{c.vezes}× juntas</span>
                      <span>concursos {c.concursos.join(', ')}</span>
                    </div>
                    <Dezenas lista={c.dezenas} />
                  </div>
                ))}
              </div>
            </>
          )}
        </Secao>
      )}

      <Secao titulo="Mapa de frequência" extra={`${NUM(periodLen)} concursos`}>
        <p className="desc">Quanto mais forte a cor, mais vezes a dezena saiu. Abaixo de cada dezena, a parte dos concursos em que ela saiu.</p>
        <Volante mask={poolMask} freq={freq} maxFreq={maxFreq} periodLen={periodLen} />
      </Secao>

      <Secao titulo="Sugestões de dezenas fixas" ajuda="sugestoesFixas">
        <PainelAnalise analise={analise} novoSorteio={novoSorteio} apply={(m) => travarFixas(m)} />
      </Secao>

      <Secao titulo="Quanto custa a chance de 14 pontos">
        <Chance14 B={B} custoConcurso={custoConcurso} />
      </Secao>
    </div>
  );
}
