import { irPara } from '../lib/rota.js';

// Barra do topo: "‹ Voltar" sobe um nível e o trilho mostra onde a pessoa está
// (Início › Lotofácil › Fechamento › 14 se acertar 15). Cada parte do trilho é clicável.
// trilho: [{ rotulo, rota: ['lotofacil', 'fechamento'] }], do mais alto ao atual.
export default function Cabecalho({ trilho }) {
  const caminho = [{ rotulo: 'Início', rota: [] }, ...trilho];
  const acima = caminho[caminho.length - 2];
  return (
    <header className="topo noprint">
      <button type="button" className="topo-voltar" onClick={() => irPara(...acima.rota)} aria-label={`Voltar para ${acima.rotulo}`}>
        ‹ Voltar
      </button>
      <nav className="trilho" aria-label="Onde você está">
        {caminho.map((c, i) => {
          const ultimo = i === caminho.length - 1;
          return (
            <span key={i}>
              {ultimo ? (
                <span aria-current="page">{c.rotulo}</span>
              ) : (
                <>
                  <button type="button" onClick={() => irPara(...c.rota)}>
                    {c.rotulo}
                  </button>
                  <span className="trilho-sep" aria-hidden="true">
                    ›
                  </span>
                </>
              )}
            </span>
          );
        })}
      </nav>
    </header>
  );
}
