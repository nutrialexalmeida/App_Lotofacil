// Gráfico de custo × retorno acumulado do backtest.
export default function Grafico({ series }) {
  if (!series || !series.length) return null;
  const W = 900,
    H = 240,
    pad = 60;
  const maxY = Math.max(series[series.length - 1].cost, series[series.length - 1].ret, 1);
  const x = (i) => pad + (i / (series.length - 1)) * (W - pad * 1.3);
  const y = (v) => H - pad - (v / maxY) * (H - pad * 1.6);
  const path = (k, c) => {
    let d = '';
    series.forEach((s, i) => {
      d += (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(s[k]).toFixed(1) + ' ';
    });
    return <path d={d} fill="none" stroke={c} strokeWidth="3" />;
  };
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      style={{
        width: '100%',
        height: 'auto',
      }}
    >
      {[0, 0.25, 0.5, 0.75, 1].map((t, i) => {
        const v = t * maxY;
        return (
          <g key={i}>
            <line x1={pad} x2={W - 10} y1={y(v)} y2={y(v)} stroke="#E4E4E0" />
            <text x={6} y={y(v) + 4} fill="#5B6169" fontSize="20">
              {(v / 1000).toFixed(0) + 'k'}
            </text>
          </g>
        );
      })}
      {path('cost', '#B4232A')}
      {path('ret', '#2E7049')}
      <text x={W - 12} y={y(series[series.length - 1].cost) - 10} fill="#B4232A" fontSize="20" textAnchor="end">
        custo
      </text>
      <text x={W - 12} y={y(series[series.length - 1].ret) + 24} fill="#2E7049" fontSize="20" textAnchor="end">
        retorno
      </text>
    </svg>
  );
}
