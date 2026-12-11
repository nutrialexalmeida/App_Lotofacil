import Ajuda from '../../componentes/Ajuda.jsx';
import Secao from '../../componentes/Secao.jsx';
import { NUM } from '../../lib/formatos.js';

const TERMOS = [
  ['Cartela', 'As 25 dezenas (01 a 25). Cada jogo marca 15, e o sorteio também tira 15.'],
  ['Grupo de dezenas', 'As dezenas de onde os seus jogos saem. Com um grupo de 18, cada jogo usa 15 dessas 18. Grupo maior espalha mais; menor concentra.'],
  ['Espalhar', 'Vários jogos bem diferentes entre si. Cada jogo vira uma tentativa quase independente, o que dá mais chance de algum premiar.'],
  ['Fechamento', 'Jogos montados para garantir um mínimo de pontos se um certo número das suas dezenas sair.'],
  ['Garantia', '"14 se acertar 15" quer dizer: se as 15 sorteadas estiverem no seu grupo, pelo menos um jogo faz 14 pontos.'],
  ['Pontuar sempre', 'Um conjunto fixo de jogos em que qualquer sorteio dá pelo menos 11 pontos em algum jogo.'],
  ['Dezenas fixas', 'Dezenas que entram em todos os jogos. Concentram o risco: 5 fixas saem juntas só em cerca de 5,6% dos concursos.'],
  ['Teste no histórico', 'Simula ter apostado os seus jogos em todos os concursos já realizados, para ver quanto teria voltado.'],
];

// Tela "Guia": os termos do app e as recomendações de uso.
export default function AbaGuia({ totalConcursos }) {
  return (
    <>
      <div className="titulo-tela">
        <h1>Guia</h1>
        <p>O que cada palavra quer dizer, qual jeito escolher e o que nenhuma estratégia muda.</p>
        <Ajuda topico="lotofacil" rotulo="Como funciona?" />
      </div>

      <section className="panel">
        <h2>As palavras do app</h2>
        <dl className="glossario">
          {TERMOS.map(([t, d]) => (
            <div key={t}>
              <dt>{t}</dt>
              <dd>{d}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Secao titulo="Qual jeito escolher" abertaNoComputador>
        <div className="rolagem">
          <table className="texto">
            <thead>
              <tr>
                <th>Se você quer…</th>
                <th>Escolha</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Mais chance de ganhar algum prêmio</td>
                <td>Espalhar › Premiar mais vezes</td>
              </tr>
              <tr>
                <td>Dividir menos o prêmio, se ganhar</td>
                <td>Espalhar › Buscar prêmios maiores</td>
              </tr>
              <tr>
                <td>Garantia se o seu palpite estiver certo</td>
                <td>Fechamento, com grupo de 18 dezenas</td>
              </tr>
              <tr>
                <td>Nunca sair sem prêmio</td>
                <td>Pontuar sempre (custa mais do que garante)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="desc">Quanto gastar? Defina um teto mensal que você aceita perder. Dentro dele, mais jogos cobrem mais resultados, na mesma proporção.</p>
      </Secao>

      <Secao titulo="Quantas dezenas no grupo">
        <div className="rolagem">
          <table>
            <thead>
              <tr>
                <th>Dezenas</th>
                <th>Jogos possíveis</th>
                <th>Quando usar</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>15</td>
                <td>1</td>
                <td>um jogo só, sem variação</td>
              </tr>
              <tr>
                <td>16 a 18</td>
                <td>16 a 816</td>
                <td>fechamento com garantia</td>
              </tr>
              <tr>
                <td>19 a 20</td>
                <td>milhares</td>
                <td>fechamento com garantia menor</td>
              </tr>
              <tr>
                <td>25</td>
                <td>3,27 milhões</td>
                <td>espalhar</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Secao>

      <Secao titulo="O que nenhuma estratégia muda" abertaNoComputador>
        <ul className="passos">
          <li>
            Cada sorteio é <b>independente</b>. Nenhuma escolha de números muda a probabilidade; dezena "atrasada" não está "para sair".
          </li>
          <li>
            Em média, de cada <b>R$ 1</b> apostado voltam cerca de <b>R$ 0,43</b> em prêmios. Nenhuma estratégia inverte isso.
          </li>
          <li>Acertar 11 pontos com frequência não é ganhar dinheiro: 11 pontos pagam R$ 7.</li>
          <li>
            O melhor uso deste app: jogar com <b>teto</b>, como diversão, sabendo os números.
          </li>
        </ul>
        {totalConcursos ? <p className="desc">Contas feitas sobre {NUM(totalConcursos)} concursos.</p> : null}
      </Secao>
    </>
  );
}
