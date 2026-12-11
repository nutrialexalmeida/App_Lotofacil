import Cartao from '../componentes/Cartao.jsx';
import { irPara } from '../lib/rota.js';

// Nível 1: escolha da loteria. Cada cartão diz o que faz e para quem serve.
export default function Inicio() {
  return (
    <div className="wrap inicio pilha">
      <div className="titulo-tela">
        <h1>Qual loteria?</h1>
        <p>Toque na loteria que você quer jogar. Dá para voltar a esta tela a qualquer momento.</p>
      </div>
      <div className="cartoes dois">
        <Cartao
          tipo="principal"
          classe="mod-lotofacil"
          selo="Para quem joga sozinho"
          titulo="Lotofácil"
          frase="Diga quanto quer gastar e receba jogos de 15 dezenas prontos, bem distribuídos e conferidos no histórico."
          detalhe="Jogo a partir de R$ 3,50"
          ajuda="lotofacil"
          aoAbrir={() => irPara('lotofacil')}
        />
        <Cartao
          tipo="principal"
          classe="mod-megasena"
          selo="Para jogar em grupo"
          titulo="Mega-Sena"
          frase="Monte um bolão: cada pessoa dá 6 dezenas e um valor, e o sistema transforma o total em jogos diferentes."
          detalhe="Bolão com 2 pessoas ou mais"
          ajuda="megasena"
          aoAbrir={() => irPara('megasena')}
        />
      </div>
      <div className="foot">Nenhuma estratégia muda a probabilidade do sorteio. Jogue por diversão, com limite. Ajuda: Jogadores Anônimos.</div>
    </div>
  );
}
