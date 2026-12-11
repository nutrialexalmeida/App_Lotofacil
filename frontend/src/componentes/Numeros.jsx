// Resumo em poucos números grandes. itens: [{ rotulo, valor, detalhe, tom }]
// (tom: 'pos' | 'neg' | 'acc' | 'gld', opcional).
export default function Numeros({ itens }) {
  return (
    <div className="numeros">
      {itens.map((n) => (
        <div key={n.rotulo} className="numero">
          <div className="numero-k">{n.rotulo}</div>
          <div className={'numero-v' + (n.tom ? ' ' + n.tom : '')}>{n.valor}</div>
          {n.detalhe ? <div className="numero-d">{n.detalhe}</div> : null}
        </div>
      ))}
    </div>
  );
}
