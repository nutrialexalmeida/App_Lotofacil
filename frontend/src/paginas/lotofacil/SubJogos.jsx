import Ajuda from '../../componentes/Ajuda.jsx';
import Cartao from '../../componentes/Cartao.jsx';
import { BRL, NUM } from '../../lib/formatos.js';
import { FECHAMENTOS, fraseFechamento, nomeFechamento } from '../../lib/fechamentos.js';

const TEXTOS = {
  espalhar: { titulo: 'Espalhar', frase: 'Escolha o que é mais importante para você.', ajuda: 'espalhar' },
  fechamento: { titulo: 'Fechamento', frase: 'Escolha a garantia. Quanto mais pontos garantidos, mais difícil é a condição acontecer.', ajuda: 'fechamento' },
  sempre: { titulo: 'Pontuar sempre', frase: 'Escolha se as dezenas ficam por conta do sistema ou se você marca as suas preferidas.', ajuda: 'pontuarSempre' },
};

// Nível 3: os subjogos de um tipo, como cartões clicáveis.
export default function SubJogos({ tipo, alvos, sempre, abrir }) {
  const t = TEXTOS[tipo];
  const info = sempre.info;
  let cartoes;
  if (tipo === 'espalhar')
    cartoes = [
      <Cartao key="p" titulo="Premiar mais vezes" frase="Mais concursos com algum prêmio, mesmo que pequeno." detalhe="O mais escolhido" ajuda="espalharPremiar" aoAbrir={() => abrir('espalhar', 'premiar')} />,
      <Cartao key="v" titulo="Buscar prêmios maiores" frase="Jogos pouco comuns: se ganhar, divide o prêmio com menos gente." ajuda="espalharValor" aoAbrir={() => abrir('espalhar', 'valor')} />,
      <Cartao key="r" titulo="Jogo rápido" frase="Escolha um valor e os jogos saem na hora, sem configurar nada." detalhe="Um toque" ajuda="jogoRapido" aoAbrir={() => abrir('espalhar', 'rapido')} />,
    ];
  else if (tipo === 'fechamento')
    cartoes = alvos.map((a) => {
      const f = FECHAMENTOS[a.id];
      const jogos = f?.jogosPorGrupo[f.grupo];
      return (
        <Cartao
          key={a.id}
          titulo={nomeFechamento(a)}
          frase={fraseFechamento(a)}
          detalhe={f ? `Escolha ${f.grupo} dezenas${jogos ? ` · cerca de ${jogos} jogos (${BRL(jogos * 3.5)})` : ''}` : null}
          ajuda={'fechamento-' + a.id}
          aoAbrir={() => abrir('fechamento', a.id)}
        />
      );
    });
  else
    cartoes = [
      <Cartao
        key="s"
        titulo="Dezenas sorteadas pelo sistema"
        frase="O sistema embaralha as dezenas. Você só confere o custo e gera."
        detalhe={info ? `${NUM(info.quantidade)} jogos · ${BRL(info.custo)}` : null}
        ajuda="sempreSistema"
        aoAbrir={() => abrir('sempre', 'sistema')}
      />,
      <Cartao
        key="p"
        titulo="Escolher minhas dezenas preferidas"
        frase="Marque as dezenas de que gosta: elas aparecem em mais jogos. A garantia continua."
        detalhe={info ? `${NUM(info.quantidade)} jogos · ${BRL(info.custo)}` : null}
        ajuda="semprePreferidas"
        aoAbrir={() => abrir('sempre', 'preferidas')}
      />,
    ];
  return (
    <div className="pilha">
      <div className="titulo-tela">
        <h1>{t.titulo}</h1>
        <p>{t.frase}</p>
        <Ajuda topico={t.ajuda} rotulo="Como funciona?" />
      </div>
      {tipo === 'sempre' && sempre.estado === 'erro' && (
        <div className="note warn" role="alert">
          Não deu para saber quantos jogos este modo usa: {sempre.erro || 'o servidor não respondeu'}. Você ainda pode abrir as opções e tentar de novo.
        </div>
      )}
      <div className={'cartoes' + (tipo === 'fechamento' ? '' : ' dois')}>{cartoes}</div>
    </div>
  );
}
