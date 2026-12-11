import Ajuda from '../../componentes/Ajuda.jsx';
import { useEffect, useState } from 'react';
import { DZ, NUM, PCT, copiarTexto } from '../../lib/formatos.js';
import { numsToMask } from '../../lib/mascaras.js';
import { buscarEstatisticas } from '../../servicos/lotofacil.js';
import Dezenas from '../../componentes/Dezenas.jsx';
import Volante from '../../componentes/Volante.jsx';
import PainelAnalise from './PainelAnalise.jsx';
import Chance14 from './Chance14.jsx';

const TAMANHOS = [15, 14, 13];

// Tela "Números": as 15 dezenas que mais saíram, as combinações de 13/14/15 dezenas que se
// repetiram, o mapa de frequência e as sugestões de fixas.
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
    <div>
      <div className="seg noprint" style={{ marginBottom: 14 }}>
        <button className={periodMode === '5y' ? 'on' : ''} onClick={() => setPeriodMode('5y')}>
          Últimos ~5 anos
        </button>
        <button className={periodMode === 'all' ? 'on' : ''} onClick={() => setPeriodMode('all')}>
          Todo o histórico ({NUM(totalConcursos)})
        </button>
      </div>
      {erro && <div className="note warn">{erro}</div>}
      {!dados && !erro && <div className="carregando">Cruzando os concursos…</div>}

      {top && (
        <div className="panel">
          <h2>As 15 dezenas que mais saíram<Ajuda topico="maisSorteadas" /></h2>
          <p className="desc">
            Em ordem crescente, contando os {NUM(dados.concursos)} concursos do período. Em média cada dezena sai em 60% dos
            sorteios.
          </p>
          <div className="jogo-destaque">
            <Dezenas lista={top.dezenas} />
          </div>
          <div className="acoes">
            <button className="btn ghost" onClick={async () => alert((await copiarTexto(top.dezenas.map(DZ).join(' '))) ? 'Jogo copiado!' : 'Não foi possível copiar.')}>
              Copiar jogo
            </button>
            <button className="btn ghost" onClick={() => usarComoPool(top.dezenas)}>
              Usar como base dos jogos
            </button>
          </div>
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
                    <td style={{ fontWeight: 700 }}>{DZ(r.dezena)}</td>
                    <td>{NUM(r.vezes)}</td>
                    <td>{PCT(r.fracao)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="note warn" style={{ marginTop: 12 }}>
            Se este jogo tivesse sido repetido em todos os concursos do período, o melhor resultado seria{' '}
            <b>{top.melhorPontuacao} pontos</b>
            {[13, 12, 11].filter((q) => top.acertosNoHistorico[q]).length > 0 && (
              <> ({[15, 14, 13, 12, 11].filter((q) => top.acertosNoHistorico[q]).map((q) => `${top.acertosNoHistorico[q]}× ${q}`).join(' · ')})</>
            )}
            . A diferença entre a dezena que mais saiu e a que menos saiu é pequena e não indica o próximo sorteio.
          </div>
        </div>
      )}

      {dados && (
        <div className="panel">
          <h2>Combinações que se repetiram<Ajuda topico="repetidas" /></h2>
          <p className="desc">
            Grupos de dezenas que saíram juntos em mais de um concurso. Escolha o tamanho do grupo.
          </p>
          <div className="seg" style={{ marginBottom: 12 }}>
            {TAMANHOS.map((t) => (
              <button key={t} className={tamanho === t ? 'on' : ''} onClick={() => setTamanho(t)}>
                {t} dezenas ({NUM(dados.repetidos[t].total)})
              </button>
            ))}
          </div>
          {rep.total === 0 ? (
            <div className="note">
              {tamanho === 15
                ? 'Nenhum resultado completo de 15 dezenas se repetiu neste período.'
                : `Nenhuma combinação de ${tamanho} dezenas se repetiu neste período.`}
            </div>
          ) : (
            <>
              <div className="note" style={{ marginBottom: 10 }}>
                {NUM(rep.total)} combinações de {tamanho} dezenas saíram em mais de um concurso; a mais repetida saiu{' '}
                <b>{rep.maisVezes} vezes</b>.{rep.total > rep.lista.length ? ` Abaixo, as ${rep.lista.length} primeiras.` : ''}
              </div>
              {rep.lista.map((c, i) => (
                <div key={i} className="repetido">
                  <div className="repetido-topo">
                    <span className="pill">{c.vezes}× juntas</span>
                    <span className="repetido-concursos">concursos {c.concursos.join(', ')}</span>
                  </div>
                  <Dezenas lista={c.dezenas} />
                </div>
              ))}
            </>
          )}
        </div>
      )}

      <div className="panel">
        <h2>Mapa de frequência</h2>
        <p className="desc">Quanto mais forte a cor, mais vezes a dezena saiu. O contorno dourado marca as dezenas dos seus jogos.</p>
        <Volante mask={poolMask} freq={freq} maxFreq={maxFreq} periodLen={periodLen} />
      </div>

      <PainelAnalise
        analise={analise}
        novoSorteio={novoSorteio}
        apply={(m) => travarFixas(m)}
      />
      <Chance14 B={B} custoConcurso={custoConcurso} />
    </div>
  );
}
