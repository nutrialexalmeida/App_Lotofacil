import { BASE, TOTAL } from '../../lib/probabilidade.js';
import { BRL, NUM, PCT4 } from '../../lib/formatos.js';

// Quanto custa cada nível de chance de fazer 14 pontos ou mais.
export default function Chance14({ B, custoConcurso }) {
  const COVER = 151; // resultados (de TOTAL) que cada jogo espalhado cobre para >=14
  const pNow = Math.min(1, (COVER * B) / TOTAL);
  const levels = [0.01, 0.05, 0.1, 0.25, 0.5, 0.9];
  const rows = levels.map((p) => {
    const n = Math.ceil((p * TOTAL) / COVER);
    return {
      p,
      n,
      cost: n * BASE,
    };
  });
  return (
    <div className="panel">
      <h2>Chance de acertar ≥14 pontos</h2>
      <p className="desc">
        {'Cada jogo espalhado cobre '}
        {COVER}
        {' dos '}
        {NUM(TOTAL)}
        {' resultados possíveis. Mantendo sobreposição ≤12 entre os jogos (o que o modo '} <b>espalhar</b>
        {' faz), a chance soma sem desperdício: '}{' '}
        <b>
          {'P = '}
          {COVER}
          {' × jogos / '}
          {NUM(TOTAL)}
        </b>
        .
      </p>
      <div
        className="stat"
        style={{
          marginBottom: 14,
          padding: '14px 16px',
        }}
      >
        <div className="k">
          {'Seu orçamento atual — '}
          {NUM(B)}
          {' jogos · '}
          {BRL(custoConcurso)}/concurso
        </div>
        <div className="v gld" style={{ fontSize: 26 }}>
          {PCT4(pNow)}
        </div>
        <div
          className="k"
          style={{
            textTransform: 'none',
            marginTop: 2,
          }}
        >
          {pNow > 0 ? '≈ 1 em ' + NUM(Math.round(1 / pNow)) + ' concursos' : '—'}
        </div>
      </div>
      <table>
        <thead>
          <tr>
            <th style={{ textAlign: 'left' }}>Chance de ≥14 num concurso</th>
            <th>Jogos</th> <th>Custo/concurso</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const hit = B >= r.n;
            return (
              <tr
                key={i}
                style={
                  hit
                    ? {
                        background: 'rgba(168,85,247,.10)',
                      }
                    : null
                }
              >
                <td style={{ textAlign: 'left' }}>
                  {PCT4(r.p)}
                  {hit ? ' ✓' : ''}
                </td>
                <td style={{ fontWeight: 700 }}>{NUM(r.n)}</td>
                <td>{BRL(r.cost)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="note warn" style={{ marginTop: 10 }}>
        {'Pra ~50% de chance de um único 14 você precisa de ~10,8 mil jogos (~R$38 mil) '} <b>por concurso</b>
        {
          ' — e o prêmio de 14 costuma ser R$1–2 mil. Espalhar dá a melhor chance por real gasto; não muda o EV, que segue −57%.'
        }
      </div>
    </div>
  );
}
