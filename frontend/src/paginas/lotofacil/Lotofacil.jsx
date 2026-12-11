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
import Menu from '../../componentes/Menu.jsx';
import Cabecalho from '../../componentes/Cabecalho.jsx';
import { irPara } from '../../lib/rota.js';

const TELAS = [
  { id: 'montar', rotulo: 'Montar', icone: 'montar' },
  { id: 'jogos', rotulo: 'Jogos', icone: 'jogos' },
  { id: 'numeros', rotulo: 'Números', icone: 'numeros' },
  { id: 'base', rotulo: 'Base', icone: 'base' },
  { id: 'guia', rotulo: 'Guia', icone: 'guia' },
];
const FREQ_VAZIA = Object.fromEntries(Array.from({ length: 25 }, (_, i) => [i + 1, 0]));

// Página da Lotofácil: guarda o estado da tela e conversa com o backend.
// Os cálculos pesados (gerar jogos, garantia, backtest, análise) são feitos pela API.
export default function Lotofacil({ tela }) {
  const atual = TELAS.some((t) => t.id === tela) ? tela : 'montar';
  const abrir = (id) => irPara('lotofacil', id);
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
  const [nJogos, setNJogos] = useState(20);
  const [orcamento, setOrcamento] = useState(35);
  const B = inputMode === 'jogos' ? Math.max(1, Math.floor(nJogos) || 1) : Math.max(1, Math.floor(orcamento / BASE));
  const [targetId, setTargetId] = useState('auto');
  const [strategy, setStrategy] = useState('spread'); // spread (espalhar) | wheel (fechamento) | always (pontuar sempre)
  const [objetivo, setObjetivo] = useState('premiar'); // premiar (mais vezes) | valor (prêmios maiores)
  const [evitarPopulares, setEvitarPopulares] = useState(true);

  // Fechamento só faz sentido com um grupo menor que as 25 dezenas: ao escolher o modo, o
  // grupo automático passa para 18 (e volta para 25 ao sair), a menos que a pessoa já tenha mexido.
  const grupoAjustado = useRef(false);
  function escolherModo(m) {
    if (m === 'wheel' && poolMethod !== 'manual' && poolSize === 25) {
      setPoolSize(18);
      grupoAjustado.current = true;
    } else if (m !== 'wheel' && grupoAjustado.current) {
      if (poolMethod !== 'manual' && poolSize === 18) setPoolSize(25);
      grupoAjustado.current = false;
    }
    setStrategy(m);
  }

  // modo "Pontuar sempre": quantidade e custo vêm do servidor, pedidos ao abrir o modo
  const [sempre, setSempre] = useState({ estado: 'parado' });
  const [preferidasMask, setPreferidasMask] = useState(0);
  function carregarSempre() {
    setSempre({ estado: 'carregando' });
    pontuarSempre()
      .then((r) => setSempre({ estado: 'ok', info: r.info }))
      .catch(() => setSempre({ estado: 'erro' }));
  }
  useEffect(() => {
    if (strategy === 'always' && sempre.estado === 'parado') carregarSempre();
  }, [strategy]);
  const [p14, setP14] = useState(1500);
  const [p15, setP15] = useState(1700000);
  const pm = { 11: 7, 12: 14, 13: 35, 14: p14, 15: p15 };

  // resultado
  const [result, setResult] = useState(null);
  const [matrix, setMatrix] = useState([]);
  const [busy, setBusy] = useState(false);
  const [erroAcao, setErroAcao] = useState('');
  const [bt, setBt] = useState(null);
  useEffect(() => {
    setBt(null);
  }, [result]);

  async function gerar(pedir) {
    setBusy(true);
    setErroAcao('');
    try {
      const r = await pedir();
      setResult(r.result);
      setMatrix(r.matrix);
      abrir('jogos');
    } catch (e) {
      setErroAcao(e.message);
    } finally {
      setBusy(false);
    }
  }
  function optimize() {
    if (strategy === 'always') {
      gerar(() => pontuarSempre({ semente: Math.floor(Math.random() * 1e9), preferidas: maskToNums(preferidasMask) }));
      return;
    }
    if (poolNums.length < 15) {
      setErroAcao('O grupo de dezenas precisa ter pelo menos 15. Abra "Opções avançadas" e marque mais dezenas.');
      return;
    }
    if (!(B >= 1) || (inputMode === 'orcamento' && !(orcamento >= BASE))) {
      setErroAcao('Informe um valor de pelo menos R$ 3,50, que é o preço de um jogo.');
      return;
    }
    gerar(() => otimizar({ poolNums, fixedMask, B, strategy, targetId, objetivo, evitarPopulares, pm, extras }));
  }
  /** Configuração de referência: R$ 50 espalhados nas 25 dezenas, sem fixas. */
  function calibrate() {
    const pool25 = Array.from({ length: 25 }, (_, i) => i + 1);
    setInputMode('orcamento');
    setOrcamento(50);
    setStrategy('spread');
    setPoolSize(25);
    setFixedMask(0);
    setPoolMask(numsToMask(pool25));
    grupoAjustado.current = false;
    gerar(() =>
      otimizar({ poolNums: pool25, fixedMask: 0, B: Math.max(1, Math.floor(50 / BASE)), strategy: 'spread', targetId: 'auto', objetivo, evitarPopulares, pm, extras }),
    );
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


  if (!config || !analise)
    return (
      <div className="wrap mod-lotofacil">
        <Cabecalho modulo="Lotofácil" />
        {erro ? <div className="note warn">{erro} Recarregue a página para tentar de novo.</div> : <div className="carregando">Carregando os concursos…</div>}
      </div>
    );

  return (
    <div className="wrap com-menu mod-lotofacil">
      <Cabecalho modulo="Lotofácil" detalhe={`${NUM(totalConcursos)} concursos · até o ${lastC}`} />
      <Menu itens={TELAS.map((t) => (t.id === 'jogos' && result ? { ...t, aviso: result.tickets.length } : t))} atual={atual} aoEscolher={abrir} />
      {atual === 'montar' && (
        <AbaOtimizador
          TARGETS={config.alvos}
          {...{ B, Ffx, busy, calibrate, custoConcurso, erroAcao, evitarPopulares, fixedMask, freq, inputMode, maxDistinct, maxFreq, nJogos }}
          {...{ objetivo, optimize, orcamento, p14, p15, periodLen, poolMask, poolMethod, poolNums, poolSize, preferidasMask, sempre }}
          {...{ setEvitarPopulares, setInputMode, setNJogos, setObjetivo, setOrcamento, setP14, setP15, setPoolMask, setPoolMethod, setPoolSize }}
          {...{ setPreferidasMask, setTargetId, strategy, targetId, toggleFixed, carregarSempre }}
          setStrategy={escolherModo}
        />
      )}
      {atual === 'jogos' && (
        <AbaJogos {...{ bt, busy, copyAll, exportTickets, matrix, periodLen, result, runBacktest, optimize }} poolSize={poolNums.length} irParaMontar={() => abrir('montar')} />
      )}
      {atual === 'numeros' && (
        <Estatisticas
          {...{ periodMode, setPeriodMode, extras, analise, freq, maxFreq, periodLen, poolMask, totalConcursos, B, custoConcurso }}
          novoSorteio={() => setSemente(semente + 1)}
          travarFixas={(m) => {
            setFixedMask(m);
            setPoolMask((p) => p | m);
            if (strategy === 'always') escolherModo('spread');
            avisar('Dezenas fixas marcadas. Elas entram em todos os jogos.');
            abrir('montar');
          }}
          usarComoPool={(nums) => {
            setPoolMethod('manual');
            setFixedMask(0);
            setPoolMask(numsToMask(nums));
            if (strategy === 'always') escolherModo('spread');
            avisar('Grupo de dezenas trocado. Confira em "Opções avançadas".');
            abrir('montar');
          }}
        />
      )}
      {atual === 'base' && (
        <AbaBase
          {...{ addC, addNums, doAdd, doImport, exportarBase, extras, freq, importTxt, lastC, maxFreq, p14, p15, periodLen }}
          {...{ periodMode, poolMask, roi, setAddC, setAddNums, setImportTxt, setP14, setP15, setPeriodMode, totalConcursos }}
        />
      )}
      {atual === 'guia' && (
        <div className="pilha">
          <AbaGuia totalConcursos={totalConcursos} />
          <AbaModelos />
        </div>
      )}
      <div className="foot">Nenhuma estratégia muda a probabilidade do sorteio. Jogue por diversão, com limite. Ajuda: Jogadores Anônimos.</div>
    </div>
  );
}
