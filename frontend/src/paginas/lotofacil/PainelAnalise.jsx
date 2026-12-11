import { useState } from 'react';
import Dezenas from '../../componentes/Dezenas.jsx';
import { DZ, PCT } from '../../lib/formatos.js';
import { numsToMask } from '../../lib/mascaras.js';

// Nome e motivo de cada sugestão de fixas que o backend calcula.
const TEXTOS = {
  quentes: (F) => ({ nome: 'Mais sorteadas', motivo: `As ${F} dezenas que mais saíram no período.` }),
  equilibrada: () => ({ nome: 'Equilibrada', motivo: 'Mistura ímpares e pares na proporção mais comum nos sorteios.' }),
  cluster: (F) => ({ nome: 'Saem juntas', motivo: `As ${F} que mais apareceram no mesmo concurso. É a que parece melhor no passado justamente porque foi escolhida olhando o passado.` }),
  aleatoria: (F) => ({ nome: 'Ao acaso (comparação)', motivo: `${F} dezenas sorteadas. Serve de régua: se as outras não forem melhores que esta no futuro, a análise não ajudou.` }),
};

// Leitura do histórico (calculada no backend) e sugestões de dezenas fixas.
export default function PainelAnalise({ analise, novoSorteio, apply }) {
  const [F, setF] = useState(3);
  const freq = analise.frequencia;
  const pTeorica = analise.fixas[F].probTeorica;
  const sugestoes = analise.fixas[F].sugestoes.map((s) => ({ id: s.id, nums: s.dezenas, taxa: s.taxaHistorica, ...(TEXTOS[s.id] || (() => ({ nome: s.id, motivo: '' })))(F) }));
  const top = (obj) =>
    Object.keys(obj)
      .map(Number)
      .sort((a, b) => obj[b] - obj[a])
      .slice(0, 5);
  return (
    <>
      <table className="texto">
        <tbody>
          <tr>
            <td>As 5 mais sorteadas</td>
            <td className="num">{top(freq).map(DZ).join(' ')}</td>
          </tr>
          <tr>
            <td>As 5 há mais tempo sem sair</td>
            <td className="num">{top(analise.atraso).map(DZ).join(' ')}</td>
          </tr>
          <tr>
            <td>Ímpares por sorteio</td>
            <td className="num">{analise.mediaImpares.toFixed(1).replace('.', ',')} de 15, em média</td>
          </tr>
        </tbody>
      </table>
      <div>
        <label className="rotulo" htmlFor="pa-fixas">Quantas fixas: {F}</label>
        <input id="pa-fixas" type="range" min="1" max="5" value={F} onChange={(e) => setF(+e.target.value)} />
      </div>
      <div className="note">
        A chance de {F} dezenas quaisquer saírem juntas é <b>{PCT(pTeorica)}</b>, seja qual for o conjunto. A porcentagem de cada sugestão abaixo é o que aconteceu no passado.
      </div>
      <div>
        {sugestoes.map((c) => (
          <div key={c.id} className="item">
            <div className="item-topo">
              <b>{c.nome}</b>
              <span className="desc num">saíram juntas em {PCT(c.taxa)}</span>
            </div>
            <Dezenas lista={c.nums} destaque={new Set(c.nums)} />
            <p className="desc">{c.motivo}</p>
            <div className="acoes">
              <button type="button" className="btn ghost" onClick={() => apply(numsToMask(c.nums))}>
                Usar como fixas
              </button>
            </div>
          </div>
        ))}
      </div>
      <button type="button" className="btn texto" onClick={novoSorteio}>
        Sortear outra comparação ao acaso
      </button>
      <p className="desc">"Atrasada" não quer dizer "vai sair". No futuro, todas as sugestões tendem a {PCT(pTeorica)}.</p>
    </>
  );
}
