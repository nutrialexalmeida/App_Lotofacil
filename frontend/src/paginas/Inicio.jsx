import { irPara } from '../lib/rota.js';

const OPCOES = [
  {
    modulo: 'megasena',
    tela: 'bolao',
    selo: 'Mega-Sena',
    titulo: 'Bolão da Mega-Sena',
    texto: 'Informe quem participa, quanto cada um contribui e as 6 dezenas de cada pessoa. O sistema monta os jogos que o valor paga, com as dezenas mais votadas em mais jogos.',
    acao: 'Montar bolão',
  },
  {
    modulo: 'lotofacil',
    tela: 'montar',
    selo: 'Lotofácil',
    titulo: 'Jogos da Lotofácil',
    texto: 'Diga o orçamento e receba os jogos mais bem distribuídos, com fechamento, conferência no histórico e as dezenas e combinações que mais se repetiram.',
    acao: 'Montar jogos',
  },
];

// Tela de entrada: escolha da loteria.
export default function Inicio() {
  return (
    <div className="wrap inicio">
      <div className="eyebrow">Otimizador de loterias</div>
      <h1>Que jogo vamos montar?</h1>
      <p className="sub">Escolha a loteria. Você pode voltar para esta tela a qualquer momento.</p>
      <div className="inicio-opcoes">
        {OPCOES.map((o) => (
          <button key={o.modulo} className={'inicio-cartao ' + o.modulo} onClick={() => irPara(o.modulo, o.tela)}>
            <span className="pill">{o.selo}</span>
            <strong>{o.titulo}</strong>
            <span className="inicio-texto">{o.texto}</span>
            <span className="inicio-acao">{o.acao} →</span>
          </button>
        ))}
      </div>
      <div className="foot">
        Loteria tem expectativa negativa. Nenhuma estratégia muda a probabilidade do sorteio.
        <br />
        Jogue por entretenimento, com limite. Ajuda: Jogadores Anônimos.
      </div>
    </div>
  );
}
