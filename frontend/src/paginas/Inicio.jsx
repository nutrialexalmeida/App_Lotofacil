import { irPara } from '../lib/rota.js';

const OPCOES = [
  {
    modulo: 'megasena',
    tela: 'bolao',
    selo: 'Mega-Sena',
    titulo: 'Montar bolão',
    texto: 'Informe quem participa, o valor e as 6 dezenas de cada pessoa. O sistema monta os jogos que o valor paga.',
    acao: 'Montar bolão',
  },
  {
    modulo: 'lotofacil',
    tela: 'montar',
    selo: 'Lotofácil',
    titulo: 'Montar jogos',
    texto: 'Diga quanto quer gastar e receba os jogos prontos, bem distribuídos e conferidos no histórico.',
    acao: 'Montar jogos',
  },
];

// Tela de entrada: escolha da loteria.
export default function Inicio() {
  return (
    <div className="wrap inicio pilha">
      <div className="titulo-tela">
        <h1>Que jogo vamos montar?</h1>
        <p>Escolha a loteria. Dá para voltar a esta tela a qualquer momento.</p>
      </div>
      <div className="inicio-opcoes">
        {OPCOES.map((o) => (
          <button key={o.modulo} className={'inicio-cartao ' + o.modulo} onClick={() => irPara(o.modulo, o.tela)}>
            <span className="inicio-selo">{o.selo}</span>
            <strong>{o.titulo}</strong>
            <span className="inicio-texto">{o.texto}</span>
            <span className="inicio-acao">{o.acao}</span>
          </button>
        ))}
      </div>
      <div className="foot">Nenhuma estratégia muda a probabilidade do sorteio. Jogue por diversão, com limite. Ajuda: Jogadores Anônimos.</div>
    </div>
  );
}
