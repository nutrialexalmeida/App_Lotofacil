import Ajuda from '../../componentes/Ajuda.jsx';
import { BRL, DZ, NUM, PCT, UM_EM, baixarArquivo, copiarTexto } from '../../lib/formatos.js';
import Dezenas from '../../componentes/Dezenas.jsx';

// Tela "Jogos": o resultado do bolão — jogos, custo, chances e presença de cada dezena.
export default function TelaJogos({ bolao, gerar, ocupado, irParaBolao }) {
  if (!bolao)
    return (
      <div className="panel">
        <div className="note">Nenhum bolão gerado ainda. Preencha os participantes e as dezenas primeiro.</div>
        <div className="acoes">
          <button className="btn" onClick={irParaBolao}>
            Ir para o bolão
          </button>
        </div>
      </div>
    );

  const { resumo, jogos, dezenas, participantes, chances, avisos } = bolao;
  const repetidas = new Set(dezenas.filter((d) => d.votos >= 2).map((d) => d.dezena));
  const texto = jogos.map((j, i) => String(i + 1).padStart(String(jogos.length).length, '0') + ': ' + j.map(DZ).join(' ')).join('\n');

  return (
    <>
      <div className="grid3" style={{ marginBottom: 16 }}>
        <div className="stat">
          <div className="k">Jogos</div>
          <div className="v gld">{NUM(resumo.jogos)}</div>
          <div className="k baixo">de 6 dezenas, todos diferentes</div>
        </div>
        <div className="stat">
          <div className="k">Custo</div>
          <div className="v sm">{BRL(resumo.custo)}</div>
          <div className="k baixo">
            arrecadado {BRL(resumo.arrecadado)} · sobra {BRL(resumo.sobra)}
          </div>
        </div>
        <div className="stat">
          <div className="k">Cota de cada pessoa</div>
          <div className="v sm">{PCT(resumo.cotaPorPessoa)}</div>
          <div className="k baixo">
            {resumo.participantes} pessoas · {BRL(resumo.valorPorPessoa)} cada
          </div>
        </div>
      </div>

      {avisos.map((a, i) => (
        <div key={i} className="note warn" style={{ marginBottom: 10 }}>
          {a}
        </div>
      ))}

      <div className="panel">
        <h2>Chance do bolão em um concurso<Ajuda topico="bolaoChances" /></h2>
        <p className="desc">Calculada exatamente para este conjunto de jogos, entre os {NUM(resumo.totalResultados)} resultados possíveis.</p>
        <div className="grid3">
          <div className="stat">
            <div className="k">Sena</div>
            <div className="v sm">{UM_EM(chances.sena)}</div>
          </div>
          <div className="stat">
            <div className="k">Quina ou mais</div>
            <div className="v sm">{UM_EM(chances.quinaOuMais)}</div>
          </div>
          <div className="stat">
            <div className="k">Quadra ou mais</div>
            <div className="v sm">{UM_EM(chances.quadraOuMais)}</div>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="titulo-acoes">
          <h2>Os {NUM(jogos.length)} jogos</h2>
          <div className="acoes noprint">
            <button className="btn ghost" onClick={async () => alert((await copiarTexto(texto)) ? 'Jogos copiados!' : 'Não foi possível copiar.')}>
              Copiar
            </button>
            <button className="btn ghost" onClick={() => baixarArquivo('bolao_megasena.csv', jogos.map((j, i) => [i + 1, ...j.map(DZ)].join(',')).join('\n'))}>
              Baixar CSV
            </button>
            <button className="btn ghost" onClick={() => window.print()}>
              Imprimir
            </button>
            <button className="btn ghost" disabled={ocupado} onClick={gerar}>
              {ocupado ? 'Gerando…' : 'Gerar outra combinação'}
            </button>
          </div>
        </div>
        <p className="desc">Em dourado, as dezenas escolhidas por duas ou mais pessoas.</p>
        <div className="lista-jogos">
          {jogos.map((j, i) => (
            <div key={i} className="jogo">
              <span className="idx">{String(i + 1).padStart(2, '0')}</span>
              <Dezenas lista={j} destaque={repetidas} />
            </div>
          ))}
        </div>
      </div>

      <div className="panel">
        <h2>Em quantos jogos cada dezena entrou</h2>
        <p className="desc">Quanto mais pessoas escolheram a dezena, em mais jogos ela aparece.</p>
        <div className="rolagem">
          <table>
            <thead>
              <tr>
                <th>Dezena</th>
                <th>Escolhida por</th>
                <th>Jogos</th>
                <th className="col-barra">Presença</th>
              </tr>
            </thead>
            <tbody>
              {dezenas.map((d) => (
                <tr key={d.dezena}>
                  <td>
                    <span className={'dz' + (d.votos >= 2 ? ' fix' : '')}>{DZ(d.dezena)}</span>
                  </td>
                  <td>
                    {d.votos} {d.votos > 1 ? 'pessoas' : 'pessoa'}
                  </td>
                  <td>
                    {d.jogos} ({PCT(d.fracao)})
                  </td>
                  <td className="col-barra">
                    <div className="barwrap">
                      <div className="bar" style={{ width: `${Math.round(d.fracao * 100)}%` }} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <h2>Participantes</h2>
        <p className="desc">As dezenas de cada pessoa e o jogo do bolão que mais coincide com a escolha dela.</p>
        {participantes.map((p, i) => (
          <div key={i} className="jogo">
            <span className="participante-nome">{p.nome}</span>
            <Dezenas lista={p.dezenas} destaque={repetidas} />
            <span className="pill">melhor jogo: {p.melhorJogo} de 6</span>
          </div>
        ))}
      </div>
    </>
  );
}
