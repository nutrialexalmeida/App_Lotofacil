import Ajuda from '../../componentes/Ajuda.jsx';
import Secao from '../../componentes/Secao.jsx';
import { BRL, NUM } from '../../lib/formatos.js';

const COMBINACOES = { 6: 1, 7: 7, 8: 28, 9: 84, 10: 210 };

// Tela "Guia": como o bolão é calculado.
export default function TelaGuia({ preco }) {
  return (
    <div className="pilha">
      <div className="titulo-tela">
        <h1>Guia da Mega-Sena</h1>
        <p>Como o bolão é montado e o que nenhuma escolha de dezenas muda.</p>
        <Ajuda topico="megasena" rotulo="Como funciona?" />
      </div>
      <div className="panel">
        <h2>Como o bolão é montado</h2>
        <ol className="passos">
          <li>
            <b>Orçamento.</b> Participantes × valor por pessoa. O sistema compra o máximo de jogos simples de 6 dezenas que
            esse valor paga; o que não completa um jogo aparece como sobra.
          </li>
          <li>
            <b>Votos.</b> Cada dezena recebe um voto por pessoa que a escolheu. Só entram nos jogos as dezenas que alguém
            escolheu.
          </li>
          <li>
            <b>Presença.</b> O peso das repetidas (leve, média ou forte) transforma os votos em quantos jogos cada dezena
            ocupa. No modo forte, as mais votadas entram em todos ou quase todos os jogos; até 4 dezenas podem estar em 100%
            deles, para sobrar variação.
          </li>
          <li>
            <b>Combinações.</b> Os jogos são montados respeitando essa presença, sem repetir jogo, e as dezenas são
            trocadas entre jogos até ficarem o mais diferentes possível entre si.
          </li>
        </ol>
      </div>
      <Secao titulo="Por que jogos simples" abertaNoComputador>
        <p className="desc">
          Na Mega-Sena, uma aposta com mais dezenas custa exatamente o preço de todos os jogos de 6 dezenas que ela
          contém. O custo por combinação é sempre o mesmo, então jogos simples dão a mesma quantidade de combinações com
          liberdade total para distribuir as dezenas.
        </p>
        <div className="rolagem">
          <table>
            <thead>
              <tr>
                <th>Dezenas na aposta</th>
                <th>Combinações de 6</th>
                <th>Preço</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(COMBINACOES).map(([n, c]) => (
                <tr key={n}>
                  <td>{n}</td>
                  <td>{NUM(c)}</td>
                  <td>{BRL(c * preco)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Secao>
      <div className="panel">
        <h2>O que não muda</h2>
        <ul className="passos">
          <li>A chance de sena de cada jogo é de 1 em 50.063.860, quaisquer que sejam as dezenas.</li>
          <li>Com N jogos diferentes, a chance de sena do bolão é N em 50.063.860. A distribuição das dezenas não altera isso.</li>
          <li>Jogos parecidos entre si diminuem a chance de quina e quadra do bolão; jogos espalhados aumentam.</li>
          <li>Confira o preço do jogo simples antes de apostar: ele pode ser ajustado na tela do bolão.</li>
        </ul>
      </div>
    </div>
  );
}
