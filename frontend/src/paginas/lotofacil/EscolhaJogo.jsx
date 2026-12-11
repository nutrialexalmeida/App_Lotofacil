import Ajuda from '../../componentes/Ajuda.jsx';
import Cartao from '../../componentes/Cartao.jsx';
import PrimeirosPassos from '../../componentes/PrimeirosPassos.jsx';
import { BRL, NUM } from '../../lib/formatos.js';

const PASSOS = ['Escolha como quer jogar.', 'Escolha uma das opções e confira o valor, que já vem preenchido.', 'Toque em Gerar. Os jogos ficam em "Meus jogos", prontos para copiar.'];

// Nível 2 da Lotofácil: "Como você quer jogar?" (um cartão por tipo) e, abaixo, as consultas.
export default function EscolhaJogo({ sempre, totalConcursos, ultimoConcurso, abrir, temJogos }) {
  const info = sempre.info;
  return (
    <div className="pilha">
      <div className="titulo-tela">
        <h1>Como você quer jogar?</h1>
        <p>Toque num dos jeitos de jogar. Na dúvida, escolha Espalhar.</p>
        <Ajuda topico="lotofacil" rotulo="Como funciona?" />
      </div>
      <PrimeirosPassos modulo="lotofacil" passos={PASSOS} />

      <div className="cartoes">
        <Cartao tipo="principal" titulo="Espalhar" frase="Muitos jogos diferentes entre si para premiar mais vezes." detalhe="Recomendado · a partir de R$ 3,50" ajuda="espalhar" aoAbrir={() => abrir('espalhar')} />
        <Cartao tipo="principal" titulo="Fechamento" frase="Escolha um grupo de dezenas e tenha garantia de pontos se elas saírem." detalhe="6 garantias para escolher" ajuda="fechamento" aoAbrir={() => abrir('fechamento')} />
        <Cartao
          tipo="principal"
          titulo="Pontuar sempre"
          frase={info ? `${NUM(info.quantidade)} jogos que garantem ${info.minimo} pontos em qualquer resultado.` : 'Um conjunto fixo de jogos que garante 11 pontos em qualquer resultado.'}
          detalhe={info ? `${BRL(info.custo)} por concurso` : sempre.estado === 'carregando' ? 'Calculando o custo…' : 'Custo fixo'}
          ajuda="pontuarSempre"
          aoAbrir={() => abrir('sempre')}
        />
      </div>

      {temJogos && (
        <button type="button" className="btn ghost" onClick={() => abrir('jogos')}>
          Ver os jogos que você já gerou
        </button>
      )}

      <h2 className="grupo-titulo">Para consultar</h2>
      <div className="cartoes">
        <Cartao tipo="consulta" titulo="Números" frase="Dezenas que mais saem, combinações repetidas e se dá para prever." ajuda="numeros" aoAbrir={() => abrir('numeros')} />
        <Cartao
          tipo="consulta"
          titulo="Base de concursos"
          frase={`${NUM(totalConcursos)} sorteios, até o concurso ${ultimoConcurso}. Adicione o último resultado.`}
          ajuda="baseConcursos"
          aoAbrir={() => abrir('base')}
        />
        <Cartao tipo="consulta" titulo="Guia" frase="O que cada termo quer dizer e o que nenhuma estratégia muda." ajuda="guiaLoto" aoAbrir={() => abrir('guia')} />
      </div>
    </div>
  );
}
