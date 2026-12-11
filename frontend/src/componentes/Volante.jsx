import { PCT } from '../lib/formatos.js';

// Volante 5×5 da Lotofácil: marca dezenas (modo clique) ou mostra a frequência como mapa de calor.
export default function Volante({ mask, freq, maxFreq, periodLen, click }) {
  return (
    <div className="volante">
      {Array.from(
        {
          length: 25,
        },
        (_, i) => {
          const n = i + 1,
            bit = 1 << i;
          const on = !!(mask & bit);
          let style = {},
            cls = 'cell';
          if (click) {
            cls += ' click';
            if (on) cls += ' on';
          } else if (freq) {
            const r = maxFreq ? freq[n] / maxFreq : 0;
            const it = 0.12 + 0.88 * r;
            style = {
              background: `linear-gradient(160deg,rgba(168,85,247,${it}),rgba(225,29,155,${it * 0.8}))`,
              color: r > 0.45 ? '#fff' : 'var(--text)',
              border: '1px solid transparent',
            };
            if (on) style.boxShadow = '0 0 0 2px var(--gold) inset';
          } else if (on) cls += ' on';
          return (
            <div
              key={n}
              className={cls}
              style={style}
              onClick={click ? () => click(on ? mask & ~bit : mask | bit) : undefined}
            >
              <span>{String(n).padStart(2, '0')}</span>
              {freq && <span className="pct">{PCT(freq[n] / periodLen)}</span>}
            </div>
          );
        },
      )}
    </div>
  );
}
