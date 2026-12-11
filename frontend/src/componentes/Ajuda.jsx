import { useRef } from 'react';
import { AJUDAS } from '../conteudo/ajudas.js';

// Botão "?" que abre um pop-up explicando o item ao lado dele.
// `rotulo` troca o "?" por um botão com texto (ex.: "Como funciona").
export default function Ajuda({ topico, rotulo }) {
  const dialogo = useRef(null);
  const a = AJUDAS[topico];
  if (!a) return null;
  return (
    <>
      <button
        type="button"
        className={rotulo ? 'ajuda-botao texto noprint' : 'ajuda-botao noprint'}
        aria-label={`Ajuda: ${a.titulo}`}
        onClick={() => dialogo.current.showModal()}
      >
        {rotulo || '?'}
      </button>
      <dialog
        ref={dialogo}
        className="ajuda"
        onClick={(e) => {
          if (e.target === dialogo.current) dialogo.current.close(); // toque fora fecha
        }}
      >
        <div className="ajuda-corpo">
          <h3>{a.titulo}</h3>
          {a.resumo && <p className="ajuda-resumo">{a.resumo}</p>}
          {a.blocos.map((b, i) => (
            <div key={i} className="ajuda-bloco">
              <h4>{b.titulo}</h4>
              {b.texto && <p>{b.texto}</p>}
              {b.itens && (
                <ul>
                  {b.itens.map((item, k) => (
                    <li key={k}>{item}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          <button type="button" className="btn ajuda-fechar" onClick={() => dialogo.current.close()}>
            Entendi
          </button>
        </div>
      </dialog>
    </>
  );
}
