import Ajuda from '../../componentes/Ajuda.jsx';
import Secao from '../../componentes/Secao.jsx';
import Numeros from '../../componentes/Numeros.jsx';
import Dezenas from '../../componentes/Dezenas.jsx';
import Disputa from '../../componentes/Disputa.jsx';
import { avisar } from '../../componentes/Avisos.jsx';
import { BRL, DZ, NUM, PCT, UM_EM, baixarArquivo, copiarTexto } from '../../lib/formatos.js';

/** "uma vez a cada 85 concursos", em linguagem de conversa. */
const aCada = (p) => (p > 0 ? (p >= 0.5 ? 'na maioria dos concursos' : `cerca de 1 vez a cada ${NUM(Math.round(1 / p))} concursos`) : 'praticamente nunca');

// Tela "Meus jogos" do bolão: resumo, chances, lista de jogos e, recolhidos, os detalhes.
export default function TelaJogos({ bolao, gerar, ocupado, irParaBolao }) {
  if (!bolao)
    return (
      <div className="panel vazio">
        <h2>Você ainda não gerou o bolão</h2>
        <p className="desc">Preencha as pessoas e as dezenas (ou toque em "Preencher exemplo") e toque em Gerar. Os jogos aparecem aqui.</p>
        <button type="button" className="btn" onClick={irParaBolao}>
          Ir para o bolão
        </button>
      </div>
    );

  const { resumo, jogos, dezenas, participantes, chances, avisos } = bolao;
  const popularidade = Array.isArray(bolao.popularidade) ? bolao.popularidade : null;
  const repetidas = new Set(dezenas.filter((d) => d.votos >= 2).map((d) => d.dezena));
  const texto = jogos.map((j, i) => String(i + 1).padStart(String(jogos.length).length, '0') + ': ' + j.map(DZ).join(' ')).join('\n');

  return (
    <div className="pilha">
      <div className="titulo-tela">
        <h1>Os jogos do bolão estão prontos</h1>
        <p>Copie e mande para o grupo, ou imprima para levar à lotérica.</p>
      </div>
      <section className="panel">
        <Numeros
          itens={[
            { rotulo: 'Jogos', valor: NUM(resumo.jogos), detalhe: 'todos diferentes' },
            { rotulo: 'Custo', valor: BRL(resumo.custo), detalhe: `sobra ${BRL(resumo.sobra)}` },
            { rotulo: 'Cota de cada um', valor: PCT(resumo.cotaPorPessoa), detalhe: `${resumo.participantes} pessoas` },
          ]}
        />
        <p className="leitura">
          Com estes {NUM(resumo.jogos)} jogos, o bolão faz quadra ou mais <b>{aCada(chances.quadraOuMais)}</b>.
        </p>
        {typeof bolao.popularidadeMedia === 'number' && (
          <p className="desc num">
            Disputa média dos jogos: {Math.round(bolao.popularidadeMedia)} de 100 <Disputa nota={bolao.popularidadeMedia} />
          </p>
        )}
      </section>

      {(avisos || []).map((a, i) => (
        <div key={i} className="note warn">
          {a}
        </div>
      ))}

      <section className="panel">
        <h2>
          Chance do bolão em um concurso
          <Ajuda topico="bolaoChances" />
        </h2>
        <table>
          <tbody>
            {[
              ['Sena (6 acertos)', chances.sena],
              ['Quina ou mais (5+)', chances.quinaOuMais],
              ['Quadra ou mais (4+)', chances.quadraOuMais],
            ].map(([rotulo, p]) => (
              <tr key={rotulo}>
                <td>{rotulo}</td>
                <td>
                  <b>{UM_EM(p)}</b>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="desc">Conta exata para este conjunto de jogos, entre os {NUM(resumo.totalResultados)} resultados possíveis.</p>
      </section>

      <section className="panel">
        <h2>
          Os {NUM(jogos.length)} jogos
          {popularidade ? <Ajuda topico="bolaoDisputa" /> : null}
        </h2>
        <div className="acoes noprint">
          <button type="button" className="btn" onClick={async () => avisar((await copiarTexto(texto)) ? `${jogos.length} jogos copiados.` : 'Não deu para copiar. Abra "Jogos em texto" e copie de lá.')}>
            Copiar
          </button>
          <button type="button" className="btn ghost" onClick={() => baixarArquivo('bolao_megasena.csv', jogos.map((j, i) => [i + 1, ...j.map(DZ)].join(',')).join('\n'))}>
            Baixar
          </button>
          <button type="button" className="btn ghost" onClick={() => window.print()}>
            Imprimir
          </button>
          <button type="button" className="btn ghost" disabled={ocupado} onClick={gerar}>
            {ocupado ? 'Gerando…' : 'Gerar outros'}
          </button>
        </div>
        {repetidas.size > 0 && <p className="desc">Em amarelo, as dezenas escolhidas por duas ou mais pessoas.</p>}
        <div>
          {jogos.map((j, i) => (
            <div key={i} className="jogo">
              <span className="idx">{String(i + 1).padStart(2, '0')}</span>
              <Dezenas lista={j} destaque={repetidas} />
              {popularidade ? <Disputa nota={popularidade[i]} /> : null}
            </div>
          ))}
        </div>
      </section>

      <Secao titulo="Jogos em texto" extra="para mandar no grupo">
        <textarea readOnly rows={Math.min(12, jogos.length + 1)} value={texto} aria-label="Jogos em texto" />
      </Secao>

      <Secao titulo="Em quantos jogos cada dezena entrou">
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
      </Secao>

      <Secao titulo="As dezenas de cada pessoa">
        <p className="desc">E quantas dezenas dela acertou o jogo do bolão mais parecido com a escolha dela.</p>
        <div>
          {participantes.map((p, i) => (
            <div key={i} className="jogo">
              <span className="jogo-nome">{p.nome}</span>
              <Dezenas lista={p.dezenas} destaque={repetidas} />
              <span className="pill">jogo mais parecido: {p.melhorJogo} de 6</span>
            </div>
          ))}
        </div>
      </Secao>
    </div>
  );
}
