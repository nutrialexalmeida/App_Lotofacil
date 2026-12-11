// Aba 4: o que os fechamentos conhecidos realmente entregam.
export default function AbaModelos() {
  return (
    <div className="panel">
      <h2>Os modelos reais (e o que eles fazem de fato)</h2>
      <p
        className="desc"
        style={{
          maxWidth: '72ch',
          fontSize: 13.5,
          lineHeight: 1.6,
        }}
      >
        Todos os sistemas sérios de loteria caem em três famílias, e a literatura combinatória (Bluskov, Gail Howard) é
        unânime: eles redistribuem cobertura, não mudam o valor esperado.
      </p>
      <table style={{ marginBottom: 14 }}>
        <thead>
          <tr>
            <th>Modelo</th>
            <th style={{ textAlign: 'left' }}>O que faz</th>
            <th style={{ textAlign: 'left' }}>Para quem</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <b>Desdobramento completo</b>
            </td>
            <td
              style={{
                textAlign: 'left',
                color: 'var(--muted)',
              }}
            >
              Todas as combinações do pool. Garante o topo se todas as N saírem. Caro (18 dez = 816 jogos).
            </td>
            <td
              style={{
                textAlign: 'left',
                color: 'var(--muted)',
              }}
            >
              Bolões/sindicatos
            </td>
          </tr>
          <tr>
            <td>
              <b>Fechamento (abbreviated)</b>
            </td>
            <td
              style={{
                textAlign: 'left',
                color: 'var(--muted)',
              }}
            >
              Subconjunto mínimo que garante “g pontos se t das N saírem”. Equilíbrio custo×garantia.
            </td>
            <td
              style={{
                textAlign: 'left',
                color: 'var(--muted)',
              }}
            >
              Jogador solo — é o que este app gera
            </td>
          </tr>
          <tr>
            <td>
              <b>Dezenas fixas (key)</b>
            </td>
            <td
              style={{
                textAlign: 'left',
                color: 'var(--muted)',
              }}
            >
              Algumas dezenas em todos os jogos; reduz nº de jogos, mas exige acertar as fixas.
            </td>
            <td
              style={{
                textAlign: 'left',
                color: 'var(--muted)',
              }}
            >
              Quem tem “números de confiança”
            </td>
          </tr>
        </tbody>
      </table>
      <div className="note" style={{ marginBottom: 12 }}>
        {'Exemplos de fechamentos públicos: '} <b>20-15-11-14</b>
        {' (4 jogos, garante 11 se acertar 14 das 20) · '} <b>18-15-12</b>
        {' (~13 jogos, garante 12 se as 15 saírem nas 18) · '} <b>18-15-14</b>
        {
          ' (28 jogos, garante 14 — vs. 816 do completo). Os de 11 pontos só recuperam parte do investimento (R$7 fixo).'
        }
      </div>
      <h2 style={{ fontSize: 15 }}>“Os maiores vencedores com apps” — o que é real</h2>
      <ul
        className="mono"
        style={{
          fontSize: 12.5,
          lineHeight: 1.8,
          color: 'var(--muted)',
        }}
      >
        <li>
          {'· '} <b style={{ color: 'var(--text)' }}>Sindicatos/bolões</b>
          {' juntam dinheiro e compram fechamentos enormes — mais cobertura por rateio, mesmo EV.'}
        </li>
        <li>
          {'· '} <b style={{ color: 'var(--text)' }}>Stefan Mandel</b>
          {' (único “sistema vencedor” histórico) comprava '} <i>todas</i>
          {
            ' as combinações quando o prêmio passava o custo total. Inviável na Lotofácil: 3,27M jogos = R$11,4M, acima de quase todo prêmio.'
          }
        </li>
        <li>
          {'· '} <b style={{ color: 'var(--text)' }}>Apps</b>
          {
            ' vendem gerador de fechamento + estatística. Depoimentos de “ganhador” são marketing e viés de sobrevivência.'
          }
        </li>
        <li>
          · Consenso das fontes técnicas: “wheeling melhora cobertura e estrutura, não certeza. É sorte. Nada que você
          faça muda o sorteio.”
        </li>
      </ul>
      <div className="note warn">
        Veredito honesto: este otimizador faz exatamente o que os melhores sistemas fazem — monta o conjunto
        matematicamente mais eficiente de jogos para o seu orçamento. Ele não “ganha”. Fixe um teto mensal de
        entretenimento.
      </div>
    </div>
  );
}
