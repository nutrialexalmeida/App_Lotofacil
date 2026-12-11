import Ajuda from './Ajuda.jsx';

// Cartão clicável de escolha (loteria, tipo de jogo, subjogo). O cartão inteiro leva à próxima
// tela; "Como funciona?" abre a ajuda sem sair dela.
// tipo: 'principal' (maior) | 'consulta' (mais discreto) | padrão.
export default function Cartao({ titulo, frase, detalhe, selo, ajuda, aoAbrir, tipo, classe }) {
  return (
    <div className={'cartao' + (tipo ? ' ' + tipo : '') + (classe ? ' ' + classe : '')}>
      <button type="button" className="cartao-area" onClick={aoAbrir}>
        {selo ? <span className="cartao-selo">{selo}</span> : null}
        <span className="cartao-titulo">{titulo}</span>
        {frase ? <span className="cartao-frase">{frase}</span> : null}
        {detalhe ? <span className="cartao-detalhe">{detalhe}</span> : null}
      </button>
      {ajuda ? (
        <div className="cartao-pe">
          <Ajuda topico={ajuda} rotulo="Como funciona?" />
        </div>
      ) : (
        <div style={{ height: 8 }} />
      )}
    </div>
  );
}
