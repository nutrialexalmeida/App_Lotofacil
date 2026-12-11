import { BASE, TOTAL } from '../../lib/probabilidade.js';
import { BRL, NUM, PCT4 } from '../../lib/formatos.js';

// Quanto custa cada nível de chance de fazer 14 pontos ou mais (jogos espalhados).
export default function Chance14({ B, custoConcurso }) {
  const COBRE = 151; // resultados (de TOTAL) em que cada jogo faz 14 ou mais
  const agora = Math.min(1, (COBRE * B) / TOTAL);
  const niveis = [0.01, 0.05, 0.1, 0.25, 0.5, 0.9].map((p) => {
    const n = Math.ceil((p * TOTAL) / COBRE);
    return { p, n, custo: n * BASE };
  });
  return (
    <>
      <p className="leitura num">
        Com {NUM(B)} jogos ({BRL(custoConcurso)}), a chance de fazer 14 pontos ou mais é de <b>{PCT4(agora)}</b>
        {agora > 0 ? `, cerca de 1 vez a cada ${NUM(Math.round(1 / agora))} concursos` : ''}.
      </p>
      <div className="rolagem">
        <table>
          <thead>
            <tr>
              <th>Chance de 14+ no concurso</th>
              <th>Jogos</th>
              <th>Custo</th>
            </tr>
          </thead>
          <tbody>
            {niveis.map((r) => (
              <tr key={r.p} className={B >= r.n ? 'marcada' : ''}>
                <td>{PCT4(r.p)}</td>
                <td>{NUM(r.n)}</td>
                <td>{BRL(r.custo)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="desc">Cada jogo espalhado faz 14+ em {COBRE} dos {NUM(TOTAL)} resultados possíveis. Para 50% de chance seriam uns 10,8 mil jogos por concurso, e o prêmio de 14 costuma ser de R$ 1 mil a R$ 2 mil.</p>
    </>
  );
}
