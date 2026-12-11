import Icone from './Icone.jsx';

// Menu de telas: abas no topo em telas largas, barra fixa no rodapé no celular.
// itens: [{ id, rotulo, icone, aviso }]
export default function Menu({ itens, atual, aoEscolher }) {
  return (
    <nav className="menu noprint" aria-label="Telas">
      {itens.map((item) => (
        <button
          key={item.id}
          className={'menu-item' + (atual === item.id ? ' on' : '')}
          aria-current={atual === item.id ? 'page' : undefined}
          onClick={() => aoEscolher(item.id)}
        >
          <span className="menu-icone">
            <Icone nome={item.icone} />
            {item.aviso ? <span className="menu-aviso">{item.aviso}</span> : null}
          </span>
          <span className="menu-rotulo">{item.rotulo}</span>
        </button>
      ))}
    </nav>
  );
}
