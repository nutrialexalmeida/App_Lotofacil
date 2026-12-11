import { useId, useState } from 'react';
import Ajuda from './Ajuda.jsx';

const telaLarga = () => typeof window !== 'undefined' && window.matchMedia('(min-width: 761px)').matches;

// Cartão que abre e fecha. `resumo` fica visível mesmo fechado; `extra` é um texto curto à
// direita do título (ex.: o valor atual). `plana` tira a caixa, para usar em lista sanfonada.
export default function Secao({ titulo, ajuda, extra, resumo, aberta: abertaNoInicio = false, abertaNoComputador = false, plana = false, children }) {
  const [aberta, setAberta] = useState(() => abertaNoInicio || (abertaNoComputador && telaLarga()));
  const id = useId();
  return (
    <section className={(plana ? 'secao plana' : 'panel secao') + (aberta ? ' aberta' : '')}>
      <div className="secao-topo">
        <h2 className="secao-h">
          <button type="button" className="secao-botao" aria-expanded={aberta} aria-controls={id} onClick={() => setAberta(!aberta)}>
            <span className="secao-seta" aria-hidden="true" />
            <span>{titulo}</span>
            {extra ? <span className="secao-extra">{extra}</span> : null}
          </button>
        </h2>
        {ajuda ? <Ajuda topico={ajuda} /> : null}
      </div>
      {resumo}
      {aberta && (
        <div id={id} className="secao-corpo">
          {children}
        </div>
      )}
    </section>
  );
}
