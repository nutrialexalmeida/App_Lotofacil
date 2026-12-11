import { useRota } from './lib/rota.js';
import Avisos from './componentes/Avisos.jsx';
import Inicio from './paginas/Inicio.jsx';
import Lotofacil from './paginas/lotofacil/Lotofacil.jsx';
import MegaSena from './paginas/megasena/MegaSena.jsx';

// Raiz do app: a primeira parte do endereço escolhe a loteria, as seguintes, a tela e o subjogo.
export default function App() {
  const { modulo, tela, sub } = useRota();
  return (
    <>
      {modulo === 'lotofacil' ? <Lotofacil tela={tela} sub={sub} /> : modulo === 'megasena' ? <MegaSena tela={tela} sub={sub} /> : <Inicio />}
      <Avisos />
    </>
  );
}
