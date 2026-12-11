import Ajuda from '../../componentes/Ajuda.jsx';
import { useState } from 'react';
import { PCT } from '../../lib/formatos.js';
import { numsToMask } from '../../lib/mascaras.js';

// Nome e justificativa de cada sugestão de fixas que o backend calcula.
const TEXTOS = {
  quentes: (F) => ({
    nome: 'Mais frequentes',
    just:
      'As ' +
      F +
      ' dezenas que mais saíram no período. Justificativa: se a frequência refletisse a probabilidade real, seriam as que mais elevam a chance das fixas saírem juntas.',
  }),
  equilibrada: () => ({
    nome: 'Equilibrada',
    just: 'Mistura ímpares e pares na proporção típica de um jogo premiado. Justificativa: evita um conjunto "extremo" (tudo par, tudo ímpar), que foge do formato usual dos sorteios.',
  }),
  cluster: (F) => ({
    nome: 'Cluster — saem juntas',
    just:
      'As ' +
      F +
      ' que historicamente mais aparecem no MESMO concurso (busca gulosa). Justificativa: como grupo têm a maior taxa de coincidência no passado — mas é onde o viés de seleção mais infla o número.',
  }),
  aleatoria: (F) => ({
    nome: 'Aleatória — controle',
    just:
      'Sorteio neutro de ' +
      F +
      ' dezenas. Justificativa: é a régua honesta. Se as de cima não baterem isto FORA da amostra, a análise não dá edge nenhum.',
  }),
};

// Leitura do histórico (calculada no backend) e sugestões de dezenas fixas.
export default function PainelAnalise({ analise, novoSorteio, apply }) {
  const [F, setF] = useState(5);
  const freq = analise.frequencia;
  const stats = { avgOdd: analise.mediaImpares, avgBorder: analise.mediaBorda, atraso: analise.atraso };
  const pTheo = analise.fixas[F].probTeorica;
  const cands = analise.fixas[F].sugestoes.map((s) => ({
    id: s.id,
    nums: s.dezenas,
    hr: s.taxaHistorica,
    ...TEXTOS[s.id](F),
  }));
  const hottest = Object.keys(freq)
    .map(Number)
    .sort((a, b) => freq[b] - freq[a])
    .slice(0, 5);
  const mostDelayed = Object.keys(stats.atraso)
    .map(Number)
    .sort((a, b) => stats.atraso[b] - stats.atraso[a])
    .slice(0, 5);
  return (
    <div className="panel">
      <h2>Análise histórica & sugestões de fixas<Ajuda topico="sugestoesFixas" /></h2>
      <p className="desc">
        Quatro lógicas diferentes pra você escolher — cada uma justificada. Tudo é leitura do passado; não prevê o
        próximo sorteio.
      </p>
      <div className="grid3" style={{ marginBottom: 12 }}>
        <div className="stat">
          <div className="k">Mais quentes (top 5)</div>
          <div className="v sm">{hottest.map((n) => String(n).padStart(2, '0')).join(' ')}</div>
        </div>
        <div className="stat">
          <div className="k">Composição média/jogo</div>
          <div className="v sm">
            {stats.avgOdd.toFixed(1)}
            {' ímp · '}
            {stats.avgBorder.toFixed(1)}
            {' borda'}
          </div>
        </div>
        <div className="stat">
          <div className="k">Mais atrasadas</div>
          <div className="v sm">{mostDelayed.map((n) => String(n).padStart(2, '0')).join(' ')}</div>
        </div>
      </div>
      <div className="row" style={{ marginBottom: 6 }}>
        <div>
          <label className="fld">
            {'Quantas fixas: '}
            {F}
          </label>
          <input
            type="range"
            min="1"
            max="5"
            value={F}
            onChange={(e) => setF(+e.target.value)}
            style={{ width: '100%' }}
          />
        </div>
        <button className="btn ghost" onClick={novoSorteio}>
          Novo sorteio (controle)
        </button>
      </div>
      <div className="note" style={{ marginBottom: 6 }}>
        P({F}
        {' fixas saírem juntas) '} <b>teórica</b>
        {', igual para qualquer conjunto: '} <b className="gld">{PCT(pTheo)}</b>
        {'. O que muda entre as opções é só a '} <b>taxa histórica</b>
        {' (dentro da amostra).'}
      </div>
      {cands.map((c) => {
        const hr = c.hr;
        return (
          <div key={c.id} className="stat" style={{ marginTop: 10 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 8,
              }}
            >
              <div
                style={{
                  fontSize: 13.5,
                  fontWeight: 600,
                }}
              >
                {c.nome}
              </div>
              <span
                className="mono"
                style={{
                  fontSize: 12,
                  color: 'var(--muted)',
                }}
              >
                {'taxa hist.: '} <b className={hr > pTheo ? 'gld' : 'pos'}>{PCT(hr)}</b>
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                gap: 6,
                margin: '8px 0',
                flexWrap: 'wrap',
              }}
            >
              {c.nums.map((n) => (
                <span key={n} className="dz fix">
                  {String(n).padStart(2, '0')}
                </span>
              ))}
            </div>
            <div
              style={{
                fontSize: 11.5,
                color: 'var(--muted)',
                lineHeight: 1.5,
                marginBottom: 8,
              }}
            >
              {c.just}
            </div>
            <button className="btn ghost" onClick={() => apply(numsToMask(c.nums))}>
              Travar esta
            </button>
          </div>
        );
      })}
      <div className="note warn" style={{ marginTop: 12 }}>
        Repare: o "Cluster" terá a maior taxa histórica — e é o mais enganoso, porque foi montado a partir DESTE
        histórico (viés de seleção). Fora da amostra, todas regridem para ~{PCT(pTheo)}. Maior taxa in-sample = mais
        overfitting, não mais previsão. "Atrasada" não é "devida". EV continua −57%.
      </div>
    </div>
  );
}
