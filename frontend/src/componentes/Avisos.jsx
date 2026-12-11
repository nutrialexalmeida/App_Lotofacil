import { useEffect, useState } from 'react';

// Mensagem curta que aparece por alguns segundos (ex.: "Jogos copiados").
// Qualquer tela chama avisar('texto'); o componente <Avisos /> fica montado na raiz do app.
export function avisar(texto) {
  window.dispatchEvent(new CustomEvent('aviso', { detail: texto }));
}

export default function Avisos() {
  const [texto, setTexto] = useState('');
  useEffect(() => {
    let relogio;
    const aoAvisar = (e) => {
      setTexto(e.detail);
      clearTimeout(relogio);
      relogio = setTimeout(() => setTexto(''), 3500);
    };
    window.addEventListener('aviso', aoAvisar);
    return () => {
      window.removeEventListener('aviso', aoAvisar);
      clearTimeout(relogio);
    };
  }, []);
  return (
    <div className="avisos noprint" role="status" aria-live="polite">
      {texto ? <div className="aviso">{texto}</div> : null}
    </div>
  );
}
