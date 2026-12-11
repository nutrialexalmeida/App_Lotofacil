import { useEffect, useState } from 'react';
import { irPara } from '../lib/rota.js';

const chave = (modulo) => 'passos-vistos-' + modulo;
function jaViu(modulo) {
  try {
    return localStorage.getItem(chave(modulo)) === '1';
  } catch {
    return false;
  }
}

/** Reabre o passo a passo de um módulo (usado pelo botão dentro da ajuda "Como funciona"). */
export function mostrarPassos(modulo) {
  try {
    localStorage.removeItem(chave(modulo));
  } catch {
    // sem armazenamento: só mostra de novo nesta visita
  }
  window.dispatchEvent(new CustomEvent('mostrar-passos', { detail: modulo }));
  irPara(modulo); // o passo a passo fica na tela de entrada do módulo
}

// Mini passo a passo da primeira visita a um módulo. Some ao tocar em "Entendi" (fica guardado
// no aparelho) e volta pelo botão "Mostrar o passo a passo" da ajuda "Como funciona".
export default function PrimeirosPassos({ modulo, passos }) {
  const [visivel, setVisivel] = useState(() => !jaViu(modulo));
  useEffect(() => {
    const aoPedir = (e) => {
      if (e.detail === modulo) {
        setVisivel(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('mostrar-passos', aoPedir);
    return () => window.removeEventListener('mostrar-passos', aoPedir);
  }, [modulo]);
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
      <h2>Primeira vez aqui? É assim:</h2>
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
