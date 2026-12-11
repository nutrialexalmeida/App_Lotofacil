import Ajuda from '../../componentes/Ajuda.jsx';
import Cartao from '../../componentes/Cartao.jsx';
import PrimeirosPassos from '../../componentes/PrimeirosPassos.jsx';
import { BRL } from '../../lib/formatos.js';

const PASSOS = ['Toque em Bolão.', 'Diga quantas pessoas, quanto cada uma dá e as 6 dezenas de cada uma (ou toque em "Preencher exemplo").', 'Toque em Gerar. Os jogos ficam em "Meus jogos", prontos para copiar.'];

// Nível 2 da Mega-Sena: o bolão, a conta do prêmio acumulado e o guia.
export default function EscolhaMega({ abrir, preco, temJogos }) {
  return (
    <div className="pilha">
      <div className="titulo-tela">
        <h1>O que você quer fazer?</h1>
        <p>Para jogar em grupo, toque em Bolão.</p>
        <Ajuda topico="megasena" rotulo="Como funciona?" />
      </div>
      <PrimeirosPassos modulo="megasena" passos={PASSOS} />
      <div className="cartoes dois">
        <Cartao tipo="principal" titulo="Bolão" frase="Cada pessoa dá 6 dezenas e um valor. O sistema monta todos os jogos que o total paga." detalhe={`Jogo simples a ${BRL(preco)}`} ajuda="bolao" aoAbrir={() => abrir('bolao')} />
        <Cartao tipo="principal" titulo="Vale mais a pena hoje?" frase="Informe o prêmio estimado e veja quanto volta, em média, de cada real apostado." ajuda="acumulado" aoAbrir={() => abrir('acumulado')} />
      </div>
      {temJogos && (
        <button type="button" className="btn ghost" onClick={() => abrir('jogos')}>
          Ver os jogos do bolão que você já gerou
        </button>
      )}
      <h2 className="grupo-titulo">Para consultar</h2>
      <div className="cartoes">
        <Cartao tipo="consulta" titulo="Guia" frase="Como o bolão é montado e o que nenhuma escolha de dezenas muda." ajuda="megaGuia" aoAbrir={() => abrir('guia')} />
      </div>
    </div>
  );
}
