import { useEffect, useMemo, useRef, useState } from 'react';
import { NUM, DZ, baixarArquivo, copiarTexto } from '../../lib/formatos.js';
import { maskToNums, numsToMask, popcount } from '../../lib/mascaras.js';
import { BASE, Cb, pScore, poolBalanced, poolByFreq, poolRandom } from '../../lib/probabilidade.js';
import { buscarAnalise, buscarConcursos, buscarConfig, otimizar, pontuarSempre, rodarBacktest } from '../../servicos/lotofacil.js';
import { avisar } from '../../componentes/Avisos.jsx';
import AbaOtimizador from './AbaOtimizador.jsx';
import AbaJogos from './AbaJogos.jsx';
import AbaBase from './AbaBase.jsx';
import AbaModelos from './AbaModelos.jsx';
import AbaGuia from './AbaGuia.jsx';
import Estatisticas from './Estatisticas.jsx';
import EscolhaJogo from './EscolhaJogo.jsx';
import SubJogos from './SubJogos.jsx';
import { FECHAMENTOS, jogosParaFechar, lerAlvo, nomeFechamento } from '../../lib/fechamentos.js';
import Menu from '../../componentes/Menu.jsx';
import Cabecalho from '../../componentes/Cabecalho.jsx';
import { irPara } from '../../lib/rota.js';

// Barra do módulo (abas no computador, rodapé no celular): os destinos principais.
// A escolha do tipo de jogo e do subjogo acontece pelos cartões das telas "Jogar".
const MENU = [
  { id: 'jogar', rotulo: 'Jogar', icone: 'montar' },
  { id: 'jogos', rotulo: 'Meus jogos', icone: 'jogos' },
  { id: 'numeros', rotulo: 'Números', icone: 'numeros' },
  { id: 'guia', rotulo: 'Guia', icone: 'guia' },
];
const TIPOS = {
  espalhar: { nome: 'Espalhar', estrategia: 'spread' },
  fechamento: { nome: 'Fechamento', estrategia: 'wheel' },
  sempre: { nome: 'Pontuar sempre', estrategia: 'always' },
};
export const SUBJOGOS = {
  espalhar: { premiar: 'Premiar mais vezes', valor: 'Buscar prêmios maiores', rapido: 'Jogo rápido' },
  sempre: { sistema: 'Dezenas sorteadas pelo sistema', preferidas: 'Minhas dezenas preferidas' },
};
const CONSULTAS = { jogos: 'Meus jogos', numeros: 'Números', base: 'Base de concursos', guia: 'Guia' };
const FREQ_VAZIA = Object.fromEntries(Array.from({ length: 25 }, (_, i) => [i + 1, 0]));
const POOL25 = Array.from({ length: 25 }, (_, i) => i + 1);

// Página da Lotofácil: guarda o estado e conversa com o backend. Navegação em níveis:
//   #/lotofacil                      → como você quer jogar? (tipos + consultas)
//   #/lotofacil/<tipo>               → subjogos do tipo (cartões)
//   #/lotofacil/<tipo>/<subjogo>     → formulário do subjogo
//   #/lotofacil/jogos|numeros|base|guia
// Os cálculos pesados (gerar jogos, garantia, teste no histórico, análise) são feitos pela API.
export default function Lotofacil({ tela, sub }) {
  const [config, setConfig] = useState(null);
  const [analise, setAnalise] = useState(null);
  const [erro, setErro] = useState('');

  // sorteios adicionados nesta sessão: [[concurso, d1..d15], ...]
  const [extras, setExtras] = useState([]);
  const [periodMode, setPeriodMode] = useState('5y');
  const [semente, setSemente] = useState(1);

  useEffect(() => {
    buscarConfig()
      .then(setConfig)
      .catch((e) => setErro(e.message));
  }, []);
  useEffect(() => {
    let vivo = true;
    buscarAnalise(periodMode, extras, semente)
      .then((a) => vivo && setAnalise(a))
      .catch((e) => vivo && setErro(e.message));
    return () => {
      vivo = false;
    };
  }, [periodMode, extras, semente]);

  const freq = analise ? analise.frequencia : FREQ_VAZIA;
  const chaveFreq = JSON.stringify(freq);
  const maxFreq = Math.max(...Object.values(freq));
  const periodLen = analise ? analise.concursos : 0;
  const totalConcursos = analise ? analise.totalConcursos : 0;
  const lastC = analise ? analise.ultimoConcurso : 0;

  // ----- onde estamos -----
  const alvos = config ? config.alvos : [];
  const tipo = TIPOS[tela] ? tela : '';
  const nomeSub = (t, s) => (t === 'fechamento' ? (lerAlvo(s) && alvos.some((a) => a.id === s) ? nomeFechamento(lerAlvo(s)) : '') : SUBJOGOS[t]?.[s] || '');
  const subValido = tipo && sub && nomeSub(tipo, sub) ? sub : '';
  const abrir = (...partes) => irPara('lotofacil', ...partes);

  // pool e fixas
  const [poolMethod, setPoolMethod] = useState('freq');
  const [poolSize, setPoolSize] = useState(25);
  const [poolMask, setPoolMask] = useState(0);
  const [fixedMask, setFixedMask] = useState(0);
  function forceFixed(nums, fxArr) {
    let arr = [...nums];
    for (const f of fxArr) {
      if (arr.includes(f)) continue;
      let worst = -1;
      let wf = Infinity;
      for (const x of arr) {
        if (fxArr.includes(x)) continue;
        if ((freq[x] || 0) < wf) {
          wf = freq[x] || 0;
          worst = x;
        }
      }
      if (worst >= 0) arr = arr.filter((x) => x !== worst);
      arr.push(f);
    }
    return arr.sort((a, b) => a - b);
  }
  useEffect(() => {
    if (!analise || poolMethod === 'manual') return;
    let nums;
    if (poolMethod === 'freq') nums = poolByFreq(freq, poolSize);
    else if (poolMethod === 'balanced') nums = poolBalanced(freq, poolSize);
    else nums = poolRandom(poolSize);
    setPoolMask(numsToMask(forceFixed(nums, maskToNums(fixedMask))));
  }, [poolMethod, poolSize, fixedMask, chaveFreq]);
  const poolNums = useMemo(() => maskToNums(poolMask), [poolMask]);
  function toggleFixed(n) {
    const bit = 1 << (n - 1);
    if (fixedMask & bit) setFixedMask(fixedMask & ~bit);
    else {
      if (popcount(fixedMask) >= 5) return;
      setFixedMask(fixedMask | bit);
      if (!(poolMask & bit)) setPoolMask(poolMask | bit);
    }
  }

  // orçamento e estratégia
  const [inputMode, setInputMode] = useState('orcamento'); // jogos | orcamento
  const [nJogos, setNJogos] = useState(10);
  const [orcamento, setOrcamentoBruto] = useState(35);
  const orcamentoMexido = useRef(false); // depois que a pessoa mexe no valor, não sugerimos outro
  const setOrcamento = (v) => {
    orcamentoMexido.current = true;
    setOrcamentoBruto(v);
  };
  const B = inputMode === 'jogos' ? Math.max(1, Math.floor(nJogos) || 1) : Math.max(1, Math.floor(orcamento / BASE));
  const [targetId, setTargetId] = useState('auto');
  const [strategy, setStrategy] = useState('spread'); // spread (espalhar) | wheel (fechamento) | always (pontuar sempre)
  const [objetivo, setObjetivo] = useState('premiar'); // premiar (mais vezes) | valor (prêmios maiores)
  const [evitarPopulares, setEvitarPopulares] = useState(true);

  // Ao abrir o formulário de um subjogo, ajusta o modo e os valores iniciais para que o caminho
  // padrão funcione sem configurar nada (o grupo e o valor sugeridos fecham a garantia).
  const formularioAnterior = useRef('');
  useEffect(() => {
    if (!tipo || !subValido) return;
    // o valor digitado vale dentro do mesmo tipo; ao trocar de tipo (ou de garantia), volta o sugerido
    const chave = tipo === 'fechamento' ? tipo + '/' + subValido : tipo;
    if (formularioAnterior.current !== chave) orcamentoMexido.current = false;
    formularioAnterior.current = chave;
    setStrategy(TIPOS[tipo].estrategia);
    if (tipo === 'espalhar') {
      setObjetivo(subValido === 'valor' ? 'valor' : 'premiar');
      if (poolMethod !== 'manual') setPoolSize(25);
      if (!orcamentoMexido.current) setOrcamentoBruto(35);
    } else if (tipo === 'fechamento') {
      setTargetId(subValido);
      setObjetivo('premiar');
      if (poolMethod !== 'manual') setPoolSize(FECHAMENTOS[subValido]?.grupo || 18);
    }
  }, [tipo, subValido]);
  // no fechamento, o valor sugerido acompanha o tamanho do grupo (quando já foi medido)
  useEffect(() => {
    if (tipo !== 'fechamento' || !subValido || orcamentoMexido.current) return;
    const j = jogosParaFechar(subValido, poolNums.length);
    if (j) setOrcamentoBruto(Math.max(1, j) * BASE);
  }, [tipo, subValido, poolNums.length]);

  // modo "Pontuar sempre": quantidade e custo vêm do servidor, pedidos ao abrir o módulo
  const [sempre, setSempre] = useState({ estado: 'parado' });
  const [preferidasMask, setPreferidasMask] = useState(0);
  function carregarSempre() {
    setSempre({ estado: 'carregando' });
    pontuarSempre()
      .then((r) => setSempre({ estado: 'ok', info: r.info }))
      .catch((e) => setSempre({ estado: 'erro', erro: e.message }));
  }
  useEffect(() => {
    carregarSempre();
  }, []);
  const [p14, setP14] = useState(1500);
  const [p15, setP15] = useState(1700000);
  const pm = { 11: 7, 12: 14, 13: 35, 14: p14, 15: p15 };

  // resultado
  const [result, setResult] = useState(null);
  const [matrix, setMatrix] = useState([]);
  const [busy, setBusy] = useState(false);
  const [erroAcao, setErroAcao] = useState('');
  const [bt, setBt] = useState(null);
  const ultimoPedido = useRef(null); // para "Gerar outros" repetir o mesmo pedido
  const [origem, setOrigem] = useState(null); // rota do formulário que gerou os jogos
  useEffect(() => {
    setBt(null);
  }, [result]);
  useEffect(() => {
    setErroAcao('');
  }, [tela, sub]);

  async function gerar(pedir) {
    setBusy(true);
    setErroAcao('');
    const ondeEstava = window.location.hash;
    try {
      const r = await pedir();
      ultimoPedido.current = pedir;
      setResult(r.result);
      setMatrix(r.matrix);
      if (tipo && subValido) setOrigem([tipo, subValido]);
      // se a pessoa mudou de tela enquanto gerava, não a tira de onde está
      if (window.location.hash === ondeEstava) abrir('jogos');
      else avisar('Jogos gerados. Veja em "Meus jogos".');
    } catch (e) {
      setErroAcao(e.message);
    } finally {
      setBusy(false);
    }
  }
  function optimize() {
    if (strategy === 'always') {
      const preferidas = subValido === 'preferidas' || tipo !== 'sempre' ? maskToNums(preferidasMask) : [];
      gerar(() => pontuarSempre({ semente: Math.floor(Math.random() * 1e9), preferidas }));
      return;
    }
    if (poolNums.length < 15) {
      setErroAcao(`O grupo de dezenas precisa ter pelo menos 15. Marque mais ${15 - poolNums.length} dezena${15 - poolNums.length > 1 ? 's' : ''} no grupo.`);
      return;
    }
    if (!(B >= 1) || (inputMode === 'orcamento' && !(orcamento >= BASE))) {
      setErroAcao('Informe um valor de pelo menos R$ 3,50, que é o preço de um jogo.');
      return;
    }
    const pedido = { poolNums, fixedMask, B, strategy, targetId, objetivo, evitarPopulares, pm, extras };
    gerar(() => otimizar(pedido));
  }
  /** Jogo rápido: um toque, tudo no padrão (25 dezenas, sem fixas, espalhado). */
  function gerarRapido(valor) {
    setStrategy('spread');
    setOrcamentoBruto(valor);
    setInputMode('orcamento');
    const pedido = { poolNums: POOL25, fixedMask: 0, B: Math.max(1, Math.floor(valor / BASE)), strategy: 'spread', targetId: 'auto', objetivo: 'premiar', evitarPopulares: true, pm, extras };
    gerar(() => otimizar(pedido));
  }
  /** Configuração de referência: R$ 50 espalhados nas 25 dezenas, sem fixas. */
  function calibrate() {
    setInputMode('orcamento');
    setOrcamentoBruto(50);
    setStrategy('spread');
    setPoolMethod('freq');
    setPoolSize(25);
    setFixedMask(0);
    setPoolMask(numsToMask(POOL25));
    const pedido = { poolNums: POOL25, fixedMask: 0, B: Math.max(1, Math.floor(50 / BASE)), strategy: 'spread', targetId: 'auto', objetivo, evitarPopulares, pm, extras };
    gerar(() => otimizar(pedido));
  }
  function gerarOutros() {
    if (ultimoPedido.current) gerar(ultimoPedido.current);
  }
  async function runBacktest() {
    if (!result) return;
    setBusy(true);
    try {
      setBt(await rodarBacktest({ tickets: result.tickets, periodo: periodMode, pm, extras }));
    } catch (e) {
      avisar(e.message);
    } finally {
      setBusy(false);
    }
  }

  const evSingle = useMemo(() => {
    let g = 0;
    for (let s = 11; s <= 15; s++) g += pScore(s) * pm[s];
    return g;
  }, [p14, p15]);
  const roi = evSingle / BASE - 1;
  const custoConcurso = B * BASE;
  const Ffx = popcount(fixedMask);
  const maxDistinct = (Cb[Math.max(0, poolNums.length - Ffx)] || [])[Math.max(0, 15 - Ffx)] || 0;

  // sorteios adicionados à mão
  const [importTxt, setImportTxt] = useState('');
  const [addNums, setAddNums] = useState('');
  const [addC, setAddC] = useState('');
  const dezenasValidas = (nums) =>
    nums.length === 15 && new Set(nums).size === 15 && nums.every((n) => Number.isInteger(n) && n >= 1 && n <= 25);
  function doImport() {
    const mapa = new Map(extras.map((l) => [l[0], l]));
    let proximo = lastC + 1;
    let ok = 0;
    let ruins = 0;
    for (const linha of importTxt
      .split(/\n/)
      .map((l) => l.trim())
      .filter(Boolean)) {
      const p = linha
        .split(/[;,\t ]+/)
        .filter(Boolean)
        .map(Number);
      const temNumero = p.length === 16;
      const nums = temNumero ? p.slice(1) : p;
      if ((p.length !== 15 && p.length !== 16) || !dezenasValidas(nums) || (temNumero && !(p[0] > 0))) {
        ruins++;
        continue;
      }
      const c = temNumero ? p[0] : proximo;
      proximo = Math.max(proximo, c + 1);
      mapa.set(c, [c, ...nums.sort((a, b) => a - b)]);
      ok++;
    }
    setExtras([...mapa.values()]);
    setImportTxt('');
    avisar(ok + ' sorteio(s) adicionado(s).' + (ruins ? ' ' + ruins + ' linha(s) ignorada(s): confira se têm 15 dezenas de 1 a 25.' : ''));
  }
  function doAdd() {
    const nums = addNums
      .split(/[;,\t ]+/)
      .map((x) => parseInt(x.trim()))
      .filter((x) => !isNaN(x));
    if (!dezenasValidas(nums)) {
      avisar('Informe as 15 dezenas do sorteio, de 1 a 25, sem repetir.');
      return;
    }
    const c = addC ? parseInt(addC) : lastC + 1;
    if (!(c > 0)) {
      avisar('O número do concurso precisa ser maior que zero.');
      return;
    }
    setExtras([...extras.filter((l) => l[0] !== c), [c, ...nums.sort((a, b) => a - b)]]);
    setAddNums('');
    setAddC('');
    avisar('Sorteio ' + c + ' adicionado.');
  }
  async function exportarBase() {
    try {
      const { concursos } = await buscarConcursos();
      const mapa = new Map([...concursos, ...extras].map((l) => [l[0], l]));
      const linhas = [...mapa.values()].sort((a, b) => a[0] - b[0]).map((l) => l.join(','));
      baixarArquivo('base_lotofacil.csv', linhas.join('\n'));
    } catch (e) {
      avisar(e.message);
    }
  }
  function exportTickets() {
    if (!result) return;
    baixarArquivo(
      'jogos_otimizados.csv',
      result.tickets.map((t, i) => i + 1 + ',' + maskToNums(t).map(DZ).join(',')).join('\n'),
    );
  }
  async function copyAll() {
    if (!result) return;
    const txt = result.tickets.map((t, i) => DZ(i + 1) + ': ' + maskToNums(t).map(DZ).join(' ')).join('\n');
    avisar((await copiarTexto(txt)) ? result.tickets.length + ' jogos copiados.' : 'Não deu para copiar. Abra "Jogos em texto" e copie de lá.');
  }


  // ----- cabeçalho: trilho até a tela atual -----
  const trilho = [{ rotulo: 'Lotofácil', rota: ['lotofacil'] }];
  if (tipo) trilho.push({ rotulo: TIPOS[tipo].nome, rota: ['lotofacil', tipo] });
  if (tipo && subValido) trilho.push({ rotulo: nomeSub(tipo, subValido), rota: ['lotofacil', tipo, subValido] });
  if (CONSULTAS[tela]) trilho.push({ rotulo: CONSULTAS[tela], rota: ['lotofacil', tela] });
  const menuAtual = CONSULTAS[tela] ? tela : tela && !tipo && tela !== 'montar' ? '' : 'jogar';

  if (!config || !analise)
    return (
      <div className="wrap mod-lotofacil">
        <Cabecalho trilho={trilho} />
        {erro ? (
          <div className="note warn" role="alert">
            {erro} Recarregue a página para tentar de novo.
          </div>
        ) : (
          <div className="carregando">Carregando os concursos…</div>
        )}
      </div>
    );

  const usarComoPool = (nums) => {
    setPoolMethod('manual');
    setFixedMask(0);
    setPoolMask(numsToMask(nums));
    avisar('Grupo de dezenas trocado. Agora escolha a garantia do fechamento.');
    abrir('fechamento');
  };
  const travarFixas = (m) => {
    setFixedMask(m);
    setPoolMask((p) => p | m);
    avisar('Dezenas fixas marcadas. Elas entram em todos os jogos.');
    abrir('espalhar', 'premiar');
  };

  let conteudo;
  if (tipo && subValido)
    conteudo = (
      <AbaOtimizador
        tipo={tipo}
        sub={subValido}
        nome={nomeSub(tipo, subValido)}
        alvo={tipo === 'fechamento' ? alvos.find((a) => a.id === subValido) : null}
        {...{ B, Ffx, busy, calibrate, custoConcurso, erroAcao, evitarPopulares, fixedMask, freq, gerarRapido, inputMode, maxDistinct, maxFreq, nJogos }}
        {...{ optimize, orcamento, p14, p15, periodLen, poolMask, poolMethod, poolNums, poolSize, preferidasMask, sempre }}
        {...{ setEvitarPopulares, setInputMode, setNJogos, setOrcamento, setP14, setP15, setPoolMask, setPoolMethod, setPoolSize }}
        {...{ setPreferidasMask, toggleFixed, carregarSempre }}
      />
    );
  else if (tipo) conteudo = <SubJogos tipo={tipo} alvos={alvos} sempre={sempre} abrir={abrir} />;
  else if (tela === 'jogos')
    conteudo = (
      <AbaJogos
        {...{ bt, busy, copyAll, exportTickets, matrix, periodLen, result, runBacktest }}
        optimize={gerarOutros}
        irParaJogar={() => abrir()}
        mudarOpcoes={origem ? () => abrir(...origem) : null}
      />
    );
  else if (tela === 'numeros')
    conteudo = (
      <Estatisticas
        {...{ periodMode, setPeriodMode, extras, analise, freq, maxFreq, periodLen, poolMask, totalConcursos, B, custoConcurso }}
        novoSorteio={() => setSemente(semente + 1)}
        travarFixas={travarFixas}
        usarComoPool={usarComoPool}
      />
    );
  else if (tela === 'base')
    conteudo = (
      <AbaBase
        {...{ addC, addNums, doAdd, doImport, exportarBase, extras, freq, importTxt, lastC, maxFreq, p14, p15, periodLen }}
        {...{ periodMode, poolMask, roi, setAddC, setAddNums, setImportTxt, setP14, setP15, setPeriodMode, totalConcursos }}
      />
    );
  else if (tela === 'guia')
    conteudo = (
      <div className="pilha">
        <AbaGuia totalConcursos={totalConcursos} />
        <AbaModelos />
      </div>
    );
  else conteudo = <EscolhaJogo sempre={sempre} totalConcursos={totalConcursos} ultimoConcurso={lastC} abrir={abrir} temJogos={!!result} />;

  return (
    <div className="wrap com-menu mod-lotofacil">
      <Cabecalho trilho={trilho} />
      <Menu
        itens={MENU.map((t) => (t.id === 'jogos' && result ? { ...t, aviso: result.tickets.length } : t))}
        atual={menuAtual}
        aoEscolher={(id) => (id === 'jogar' ? abrir() : abrir(id))}
      />
      {conteudo}
      <div className="foot">Nenhuma estratégia muda a probabilidade do sorteio. Jogue por diversão, com limite. Ajuda: Jogadores Anônimos.</div>
    </div>
  );
}
