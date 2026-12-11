import { useState } from 'react';

const chave = (modulo) => 'passos-vistos-' + modulo;
function jaViu(modulo) {
  try {
    return localStorage.getItem(chave(modulo)) === '1';
  } catch {
    return false;
  }
}

// Mini passo a passo da primeira visita a um módulo. Some ao tocar em "Entendi" (fica guardado
// no aparelho); os mesmos passos continuam no botão "Como funciona" da tela.
export default function PrimeirosPassos({ modulo, passos }) {
  const [visivel, setVisivel] = useState(() => !jaViu(modulo));
  if (!visivel) return null;
  const fechar = () => {
    try {
      localStorage.setItem(chave(modulo), '1');
    } catch {
      // sem armazenamento: só esconde nesta visita
    }
    setVisivel(false);
  };
  return (
    <section className="panel primeiros noprint" aria-label="Primeiros passos">
      <h2>É a sua primeira vez aqui?</h2>
      <ol className="primeiros-lista">
        {passos.map((p, i) => (
          <li key={i}>
            <span className="passo-n">{i + 1}</span>
            <span>{p}</span>
          </li>
        ))}
      </ol>
      <button type="button" className="btn ghost" onClick={fechar}>
        Entendi
      </button>
    </section>
  );
}
