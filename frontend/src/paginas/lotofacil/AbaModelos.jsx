import Secao from '../../componentes/Secao.jsx';

// Os sistemas conhecidos de loteria e o que eles entregam de fato.
export default function AbaModelos() {
  return (
    <Secao titulo="Os sistemas que existem por aí">
      <p className="desc">Todos os sistemas sérios de loteria caem em três famílias. Eles reorganizam os jogos, mas não mudam quanto volta em média.</p>
      <dl className="glossario">
        <div>
          <dt>Todas as combinações do grupo</dt>
          <dd>Garante o prêmio máximo se todas as dezenas do grupo saírem. É caro: 18 dezenas dão 816 jogos. Usado por bolões grandes.</dd>
        </div>
        <div>
          <dt>Fechamento reduzido</dt>
          <dd>O menor conjunto que garante "tantos pontos se tantas dezenas saírem". É o que este app gera em Fechamento.</dd>
        </div>
        <div>
          <dt>Dezenas fixas</dt>
          <dd>Algumas dezenas em todos os jogos. Diminui o número de jogos, mas exige acertar as fixas.</dd>
        </div>
      </dl>
      <div className="note">
        Exemplos conhecidos: 4 jogos garantem 11 pontos se 14 das suas 20 dezenas saírem; 28 jogos garantem 14 pontos se as 15 sorteadas estiverem nas suas 18 (contra 816 de todas as combinações).
      </div>
      <ul className="passos">
        <li>Bolões juntam dinheiro para comprar mais jogos. A chance por real apostado é a mesma.</li>
        <li>O único "sistema vencedor" conhecido comprava todas as combinações quando o prêmio passava do custo. Na Lotofácil, isso custaria R$ 11,4 milhões.</li>
        <li>Depoimentos de "ganhadores" em propaganda de app são marketing: quem perdeu não aparece.</li>
      </ul>
    </Secao>
  );
}
