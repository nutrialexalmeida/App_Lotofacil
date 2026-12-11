import { irPara } from '../lib/rota.js';

// Barra do topo de cada módulo: volta para a escolha de loteria e mostra onde o usuário está.
export default function Cabecalho({ modulo, detalhe }) {
  return (
    <header className="topo noprint">
      <button className="topo-voltar" onClick={() => irPara()} aria-label="Voltar para o início">
        ← Início
      </button>
      <div className="topo-titulo">
        <b>{modulo}</b>
        {detalhe ? <span>{detalhe}</span> : null}
      </div>
    </header>
  );
}
