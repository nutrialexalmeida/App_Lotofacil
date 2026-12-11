// Aba 5: conceitos e recomendações de uso.
export default function AbaGuia() {
  return (
    <div>
      <div className="panel">
        <h2>Guia rápido — os conceitos</h2> <p className="desc">Tudo o que o app faz, em linguagem direta.</p>
        <table>
          <thead>
            <tr>
              <th>Termo</th>
              <th style={{ textAlign: 'left' }}>O que é</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <b>Cartela</b>
              </td>
              <td
                style={{
                  textAlign: 'left',
                  color: 'var(--muted)',
                }}
              >
                As 25 dezenas (01–25). Cada jogo marca 15; o sorteio também tira 15.
              </td>
            </tr>
            <tr>
              <td>
                <b>Pool</b>
              </td>
              <td
                style={{
                  textAlign: 'left',
                  color: 'var(--muted)',
                }}
              >
                O conjunto de dezenas de onde seus jogos saem. Pool de 18 = cada jogo é 15 dessas 18. Pool maior = mais
                espalhamento; menor = mais concentração.
              </td>
            </tr>
            <tr>
              <td>
                <b>Espalhamento</b>
              </td>
              <td
                style={{
                  textAlign: 'left',
                  color: 'var(--muted)',
                }}
              >
                Vários jogos cobrindo combinações DIFERENTES, com mínima sobreposição. Cada jogo vira uma tentativa
                quase independente → maximiza a CHANCE de cair em 13/14/15.
              </td>
            </tr>
            <tr>
              <td>
                <b>Fechamento</b>
              </td>
              <td
                style={{
                  textAlign: 'left',
                  color: 'var(--muted)',
                }}
              >
                (desdobramento / wheel) Jogos montados pra GARANTIR uma pontuação mínima SE um certo número das suas
                dezenas sair. Troca cobertura por certeza condicional.
              </td>
            </tr>
            <tr>
              <td>
                <b>Garantia</b>
              </td>
              <td
                style={{
                  textAlign: 'left',
                  color: 'var(--muted)',
                }}
              >
                “11 se 12 das 18” = se 12 das suas 18 dezenas saírem, ao menos um jogo crava 11 pontos.
              </td>
            </tr>
            <tr>
              <td>
                <b>Dezenas fixas</b>
              </td>
              <td
                style={{
                  textAlign: 'left',
                  color: 'var(--muted)',
                }}
              >
                Dezenas em TODOS os jogos. Economizam, mas concentram o risco nelas (5 fixas saem juntas só ~5,6% das
                vezes).
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="grid2">
        <div className="panel">
          <h2>Quanto escolher no pool?</h2>
          <table>
            <thead>
              <tr>
                <th>Pool</th> <th>Jogos possíveis</th>
                <th style={{ textAlign: 'left' }}>Quando usar</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>15</td> <td>1</td>
                <td
                  style={{
                    textAlign: 'left',
                    color: 'var(--muted)',
                  }}
                >
                  1 jogo só, sem variação
                </td>
              </tr>
              <tr>
                <td>16–18</td> <td>16–816</td>
                <td
                  style={{
                    textAlign: 'left',
                    color: 'var(--muted)',
                  }}
                >
                  fechamento com garantia real
                </td>
              </tr>
              <tr>
                <td>19–20</td> <td>milhares</td>
                <td
                  style={{
                    textAlign: 'left',
                    color: 'var(--muted)',
                  }}
                >
                  espalhamento equilibrado
                </td>
              </tr>
              <tr>
                <td>25</td> <td>3,27 mi</td>
                <td
                  style={{
                    textAlign: 'left',
                    color: 'var(--muted)',
                  }}
                >
                  espalhamento puro (máx. acertos)
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="panel">
          <h2>Espalhamento × Fechamento</h2>
          <div className="note" style={{ marginBottom: 10 }}>
            <b>Espalhamento</b>
            {' maximiza a '} <b>chance de ganhar algo</b>
            {
              ' — mais tentativas independentes. Foi a config vencedora no backtest dos 3.246 concursos para a taxa de ≥13.'
            }
          </div>
          <div className="note warn">
            <b>Fechamento</b>
            {' maximiza a '} <b>garantia</b>
            {
              ' quando seu palpite bate (prêmios empilhados), mas tem taxa de acerto geral menor. Bom pra previsibilidade, não pra cravar 13/14.'
            }
          </div>
        </div>
      </div>
      <div className="panel">
        <h2>Estratégia recomendada</h2>
        <table style={{ marginBottom: 10 }}>
          <thead>
            <tr>
              <th>Seu objetivo</th>
              <th style={{ textAlign: 'left' }}>Estratégia</th>
              <th style={{ textAlign: 'left' }}>Config no app</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Máx. chance de acerto</td>
              <td style={{ textAlign: 'left' }} className="acc">
                Espalhamento
              </td>
              <td
                style={{
                  textAlign: 'left',
                  color: 'var(--muted)',
                }}
              >
                Pool 25 · “Máx. acertos” · botão Calibrar R$50
              </td>
            </tr>
            <tr>
              <td>Garantia / previsível</td>
              <td style={{ textAlign: 'left' }} className="gld">
                Fechamento
              </td>
              <td
                style={{
                  textAlign: 'left',
                  color: 'var(--muted)',
                }}
              >
                Pool 18 · “Garantia” · Auto (≈ 11-se-12)
              </td>
            </tr>
            <tr>
              <td>Tenho palpites fortes</td>
              <td style={{ textAlign: 'left' }}>Fechamento + fixas</td>
              <td
                style={{
                  textAlign: 'left',
                  color: 'var(--muted)',
                }}
              >
                Pool 18 · 1–3 fixas (evite 5)
              </td>
            </tr>
          </tbody>
        </table>
        <div className="note">
          {'Quantos jogos / orçamento? Fixe um '} <b>teto mensal</b>
          {' que você aceita perder. Dentro dele, mais jogos = mais cobertura (linear). '} <b>R$50 → 14 jogos</b>
          {' é um bom ponto. O orçamento não “vence” — só dimensiona a cobertura.'}
        </div>
      </div>
      <div className="panel">
        <h2>A verdade que nenhuma estratégia muda</h2>
        <ul
          className="mono"
          style={{
            fontSize: 12.5,
            lineHeight: 1.9,
            color: 'var(--muted)',
          }}
        >
          <li>
            {'· Cada sorteio é '} <b style={{ color: 'var(--text)' }}>independente</b>. Nenhuma escolha de números muda
            a probabilidade — frequência e atraso não preveem nada.
          </li>
          <li>
            {'· EV ≈ '} <b style={{ color: 'var(--cost)' }}>−57%</b>: no longo prazo cada R$ volta ~R$0,43. Nenhuma
            estratégia inverte isso.
          </li>
          <li>· “Maximizar acertos” ≠ “ganhar dinheiro”: acertar 11 (~86% no espalhamento) paga só R$7.</li>
          <li>
            {'· O melhor uso disto: jogar com '} <b style={{ color: 'var(--text)' }}>teto</b>, como entretenimento —
            decidindo com número na mão.
          </li>
        </ul>
      </div>
    </div>
  );
}
