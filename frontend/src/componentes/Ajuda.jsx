import { useRef } from 'react';
import { ajuda as buscarAjuda } from '../conteudo/ajudas.js';
import { mostrarPassos } from './PrimeirosPassos.jsx';

// Botão "?" que abre um pop-up explicando o item ao lado dele.
// `rotulo` troca o "?" por um botão com texto (ex.: "Como funciona?").
// Cada bloco do tópico tem `texto`, `itens` (lista) ou `passos` (lista numerada).
export default function Ajuda({ topico, rotulo }) {
  const dialogo = useRef(null);
  const a = buscarAjuda(topico);
  if (!a) return null;
  return (
    <>
      <button
        type="button"
        className={rotulo ? 'ajuda-botao texto noprint' : 'ajuda-botao noprint'}
        aria-label={rotulo ? `${rotulo} ${a.titulo}` : `Ajuda: ${a.titulo}`}
        onClick={(e) => {
          e.stopPropagation();
          dialogo.current.showModal();
        }}
      >
        {rotulo || <span>?</span>}
      </button>
      <dialog
        ref={dialogo}
        className="ajuda"
        onClick={(e) => {
          e.stopPropagation();
          if (e.target === dialogo.current) dialogo.current.close(); // toque fora fecha
        }}
      >
        <div className="ajuda-corpo">
          <h3>{a.titulo}</h3>
          {a.resumo && <p>{a.resumo}</p>}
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
              {b.passos && (
                <ol>
                  {b.passos.map((item, k) => (
                    <li key={k}>{item}</li>
                  ))}
                </ol>
              )}
            </div>
          ))}
          {a.primeiros && (
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                dialogo.current.close();
                mostrarPassos(a.primeiros);
              }}
            >
              Mostrar o passo a passo na tela
            </button>
          )}
          <button type="button" className="btn ajuda-fechar" onClick={() => dialogo.current.close()}>
            Entendi
          </button>
        </div>
      </dialog>
    </>
  );
}
