import { useEffect, useMemo, useState } from 'react';
import { irPara } from '../../lib/rota.js';
import { buscarConfigMega, criarBolao } from '../../servicos/megasena.js';
import { avisar } from '../../componentes/Avisos.jsx';
import Ajuda from '../../componentes/Ajuda.jsx';
import Cabecalho from '../../componentes/Cabecalho.jsx';
import Menu from '../../componentes/Menu.jsx';
import TelaBolao from './TelaBolao.jsx';
import TelaJogos from './TelaJogos.jsx';
import TelaGuia from './TelaGuia.jsx';
import EscolhaMega from './EscolhaMega.jsx';
import Acumulado from './Acumulado.jsx';

// Barra do módulo: os destinos principais. A escolha acontece pelos cartões de "Jogar".
const MENU = [
  { id: 'jogar', rotulo: 'Jogar', icone: 'pessoas' },
  { id: 'jogos', rotulo: 'Meus jogos', icone: 'jogos' },
  { id: 'guia', rotulo: 'Guia', icone: 'guia' },
];
const NOMES = { bolao: 'Bolão', jogos: 'Meus jogos', acumulado: 'Vale mais a pena hoje?', guia: 'Guia' };
const EXEMPLO = [
  { nome: 'Ana', texto: '05 12 23 34 45 56' },
  { nome: 'Bruno', texto: '07 12 19 33 45 58' },
  { nome: 'Carla', texto: '03 12 23 30 41 60' },
];

const novaPessoa = () => ({ nome: '', texto: '' });

/** Lê "5 12 23 34 45 56" e devolve { dezenas, erro }. */
export function lerDezenas(texto) {
  const partes = texto.split(/[^0-9]+/).filter(Boolean).map(Number);
  if (!partes.length) return { dezenas: [], erro: '' };
  if (partes.some((n) => n < 1 || n > 60)) return { dezenas: partes, erro: 'Use dezenas de 1 a 60.' };
  if (new Set(partes).size !== partes.length) return { dezenas: partes, erro: 'Há dezena repetida.' };
  if (partes.length > 6) return { dezenas: partes, erro: 'São só 6 dezenas por pessoa.' };
  return { dezenas: partes, erro: partes.length < 6 ? `Faltam ${6 - partes.length}.` : '' };
}

// Página da Mega-Sena: guarda os participantes do bolão e conversa com o backend, que calcula
// quantos jogos o valor paga e monta as combinações. Níveis: #/megasena (escolha) →
// #/megasena/bolao (formulário) → #/megasena/jogos; e #/megasena/acumulado, #/megasena/guia.
export default function MegaSena({ tela }) {
  const atual = NOMES[tela] ? tela : '';
  const abrir = (...partes) => irPara('megasena', ...partes);

  const [config, setConfig] = useState(null);
  const [pessoas, setPessoas] = useState(() => [novaPessoa(), novaPessoa(), novaPessoa()]);
  const [valor, setValor] = useState(30);
  const [preco, setPreco] = useState(6);
  const [forca, setForca] = useState('forte');
  const [incluirOriginais, setIncluirOriginais] = useState(false);
  const [bolao, setBolao] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    buscarConfigMega()
      .then((c) => {
        setConfig(c);
        setPreco(c.precoJogo);
      })
      .catch(() => {});
  }, []);

  const lidas = useMemo(() => pessoas.map((p) => lerDezenas(p.texto)), [pessoas]);
  const completas = lidas.filter((l) => l.dezenas.length === 6 && !l.erro).length;
  const arrecadado = pessoas.length * (Number(valor) || 0);
  const cabem = preco > 0 ? Math.floor((arrecadado + 1e-9) / preco) : 0;

  function mudarQuantidade(n) {
    const q = Math.max(1, Math.min(config?.maxParticipantes || 200, n || 1));
    setPessoas((atuais) => (q <= atuais.length ? atuais.slice(0, q) : [...atuais, ...Array.from({ length: q - atuais.length }, novaPessoa)]));
  }
  const mudarPessoa = (i, campo, v) => setPessoas((atuais) => atuais.map((p, k) => (k === i ? { ...p, [campo]: v } : p)));
  const removerPessoa = (i) => setPessoas((atuais) => (atuais.length > 1 ? atuais.filter((_, k) => k !== i) : atuais));
  function surpresinha(i) {
    const s = new Set();
    while (s.size < 6) s.add(1 + Math.floor(Math.random() * 60));
    mudarPessoa(i, 'texto', [...s].sort((a, b) => a - b).map((n) => String(n).padStart(2, '0')).join(' '));
  }
  /** Lista colada: uma pessoa por linha, "Nome: 5 12 23 34 45 56" (o nome é opcional). */
  function colarLista(texto) {
    const novas = texto.split(/\n/).map((l) => l.trim()).filter(Boolean).map((linha) => {
      const m = linha.match(/^(.*?)[:\-–]\s*([\d\s,;./]+)$/);
      return m && /[^\d\s,;./]/.test(m[1]) ? { nome: m[1].trim(), texto: m[2].trim() } : { nome: '', texto: linha.replace(/[^\d\s]+/g, ' ').trim() };
    });
    if (novas.length) setPessoas(novas.slice(0, config?.maxParticipantes || 200));
    return novas.length;
  }

  const preencherExemplo = () => setPessoas(EXEMPLO.map((p) => ({ ...p })));

  async function gerar() {
    const faltando = lidas.findIndex((l) => l.dezenas.length !== 6 || l.erro);
    if (faltando >= 0) {
      setErro(`Confira as dezenas de ${pessoas[faltando].nome || 'Participante ' + (faltando + 1)}: são 6 dezenas diferentes, de 1 a 60.`);
      return;
    }
    setErro('');
    setOcupado(true);
    const ondeEstava = window.location.hash;
    try {
      const r = await criarBolao({
        participantes: pessoas.map((p, i) => ({ nome: p.nome, dezenas: lidas[i].dezenas })),
        valorPorPessoa: Number(valor),
        precoJogo: Number(preco),
        forca,
        incluirOriginais,
      });
      setBolao(r);
      if (window.location.hash === ondeEstava) abrir('jogos');
      else avisar('Bolão gerado. Veja em "Meus jogos".');
    } catch (e) {
      setErro(e.message);
    } finally {
      setOcupado(false);
    }
  }

  const trilho = [{ rotulo: 'Mega-Sena', rota: ['megasena'] }];
  if (atual) trilho.push({ rotulo: NOMES[atual], rota: ['megasena', atual] });
  const menuAtual = atual === 'jogos' || atual === 'guia' ? atual : 'jogar';

  let conteudo;
  if (atual === 'bolao')
    conteudo = (
      <TelaBolao
        {...{ pessoas, lidas, completas, valor, setValor, preco, setPreco, forca, setForca, incluirOriginais, setIncluirOriginais }}
        {...{ arrecadado, cabem, mudarQuantidade, mudarPessoa, removerPessoa, surpresinha, colarLista, gerar, ocupado, erro, preencherExemplo }}
        maxJogos={config?.maxJogos || 2000}
      />
    );
  else if (atual === 'jogos') conteudo = <TelaJogos bolao={bolao} gerar={gerar} ocupado={ocupado} irParaBolao={() => abrir('bolao')} />;
  else if (atual === 'acumulado')
    conteudo = (
      <div className="pilha">
        <div className="titulo-tela">
          <h1>Vale mais a pena hoje?</h1>
          <p>Toque no prêmio estimado do próximo concurso (ou digite) para ver quanto volta, em média, de cada real.</p>
          <Ajuda topico="acumulado" rotulo="Como funciona?" />
        </div>
        <section className="panel">
          <Acumulado preco={Number(preco) || 6} />
        </section>
      </div>
    );
  else if (atual === 'guia') conteudo = <TelaGuia preco={Number(preco) || 6} />;
  else conteudo = <EscolhaMega abrir={abrir} preco={Number(preco) || 6} temJogos={!!bolao} />;

  return (
    <div className="wrap com-menu mod-megasena">
      <Cabecalho trilho={trilho} />
      <Menu
        itens={MENU.map((t) => (t.id === 'jogos' && bolao ? { ...t, aviso: bolao.resumo.jogos } : t))}
        atual={menuAtual}
        aoEscolher={(id) => (id === 'jogar' ? abrir() : abrir(id))}
      />
      {conteudo}
      <div className="foot">Loteria tem expectativa negativa. Jogue por entretenimento, com limite. Ajuda: Jogadores Anônimos.</div>
    </div>
  );
}
