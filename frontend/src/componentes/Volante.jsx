import { DZ, PCT } from '../lib/formatos.js';

// Volante 5×5 da Lotofácil. Com `click`, marca e desmarca dezenas (botões); com `freq`, mostra
// a frequência como mapa de calor. `fixa` pinta as marcadas em dourado (dezenas fixas).
export default function Volante({ mask, freq, maxFreq, periodLen, click, fixa, rotulo }) {
  return (
    <div className="volante" role={click ? 'group' : undefined} aria-label={rotulo}>
      {Array.from({ length: 25 }, (_, i) => {
        const n = i + 1;
        const bit = 1 << i;
        const on = !!(mask & bit);
        if (click)
          return (
            <button key={n} type="button" aria-pressed={on} className={'cell click' + (fixa ? ' fixa' : '') + (on ? ' on' : '')} onClick={() => click(on ? mask & ~bit : mask | bit, n)}>
              {DZ(n)}
            </button>
          );
        let style;
        if (freq) {
          const r = maxFreq ? freq[n] / maxFreq : 0;
          // a escala começa perto do mínimo real (~85% do máximo) para a diferença aparecer
          const forca = Math.round(Math.max(0, Math.min(1, (r - 0.85) / 0.15)) * 100);
          style = {
            background: `color-mix(in srgb, var(--acento-forte) ${forca}%, var(--sup2))`,
            color: '#fff',
            borderColor: on ? 'var(--alerta)' : 'transparent',
          };
        }
        return (
          <div key={n} className={'cell' + (!freq && on ? ' on' : '')} style={style}>
            <span>{DZ(n)}</span>
            {freq && periodLen ? <span className="pct">{PCT(freq[n] / periodLen)}</span> : null}
          </div>
        );
      })}
    </div>
  );
}
