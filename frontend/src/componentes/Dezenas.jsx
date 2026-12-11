import { DZ } from '../lib/formatos.js';

// Linha de dezenas em "bolinhas". `destaque` recebe as dezenas que ficam em dourado.
export default function Dezenas({ lista, destaque }) {
  return (
    <span className="dezenas">
      {lista.map((n) => (
        <span key={n} className={'dz' + (destaque && destaque.has(n) ? ' fix' : '')}>
          {DZ(n)}
        </span>
      ))}
    </span>
  );
}
