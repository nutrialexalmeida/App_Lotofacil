import { useRota } from './lib/rota.js';
import Inicio from './paginas/Inicio.jsx';
import Lotofacil from './paginas/lotofacil/Lotofacil.jsx';
import MegaSena from './paginas/megasena/MegaSena.jsx';

// Raiz do app: a primeira parte do endereço escolhe a loteria, a segunda a tela.
export default function App() {
  const { modulo, tela } = useRota();
  if (modulo === 'lotofacil') return <Lotofacil tela={tela} />;
  if (modulo === 'megasena') return <MegaSena tela={tela} />;
  return <Inicio />;
}
