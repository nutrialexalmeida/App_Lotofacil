import Ajuda from '../../componentes/Ajuda.jsx';
import { useEffect, useMemo, useState } from 'react';
import { BRL, NUM, PCT, DZ, baixarArquivo, copiarTexto } from '../../lib/formatos.js';
import { maskToNums, numsToMask, popcount } from '../../lib/mascaras.js';
import { BASE, Cb, pScore, poolBalanced, poolByFreq, poolRandom } from '../../lib/probabilidade.js';
import { buscarAnalise, buscarConcursos, buscarConfig, otimizar, rodarBacktest } from '../../servicos/lotofacil.js';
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
  const [orcamento, setOrcamento] = useState(50);
  const B = inputMode === 'jogos' ? nJogos : Math.max(1, Math.floor(orcamento / BASE));
  const [targetId, setTargetId] = useState('auto');
  const [strategy, setStrategy] = useState('spread'); // spread (espalhar) | wheel (fechamento)
  const [p14, setP14] = useState(1500);
  const [p15, setP15] = useState(1700000);
  const pm = { 11: 7, 12: 14, 13: 35, 14: p14, 15: p15 };

  // resultado
  const [result, setResult] = useState(null);
  const [matrix, setMatrix] = useState([]);
  const [busy, setBusy] = useState(false);
  const [bt, setBt] = useState(null);
  useEffect(() => {
    setBt(null);
  }, [result]);

  async function gerar(pedido) {
    setBusy(true);
    try {
      const r = await otimizar({ ...pedido, pm, extras });
      setResult(r.result);
      setMatrix(r.matrix);
      abrir('jogos');
    } catch (e) {
      alert(e.message);
    } finally {
      setBusy(false);
    }
  }
  function optimize() {
    if (poolNums.length < 15) {
      alert('O pool precisa de pelo menos 15 dezenas.');
      return;
    }
    gerar({ poolNums, fixedMask, B, strategy, targetId });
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
    gerar({
      poolNums: pool25,
      fixedMask: 0,
      B: Math.max(1, Math.floor(50 / BASE)),
      strategy: 'spread',
      targetId: 'auto',
    });
  }
  async function runBacktest() {
    if (!result) return;
    setBusy(true);
    try {
      setBt(await rodarBacktest({ tickets: result.tickets, periodo: periodMode, pm, extras }));
    } catch (e) {
      alert(e.message);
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
    alert(ok + ' adicionado(s). ' + (ruins ? ruins + ' ignorada(s).' : ''));
  }
  function doAdd() {
    const nums = addNums
      .split(/[;,\t ]+/)
      .map((x) => parseInt(x.trim()))
      .filter((x) => !isNaN(x));
    if (!dezenasValidas(nums)) {
      alert('Informe 15 dezenas (1–25).');
      return;
    }
    const c = addC ? parseInt(addC) : lastC + 1;
    if (!(c > 0)) {
      alert('Número de concurso inválido.');
      return;
    }
    setExtras([...extras.filter((l) => l[0] !== c), [c, ...nums.sort((a, b) => a - b)]]);
    setAddNums('');
    setAddC('');
  }
  async function exportarBase() {
    try {
      const { concursos } = await buscarConcursos();
      const mapa = new Map([...concursos, ...extras].map((l) => [l[0], l]));
      const linhas = [...mapa.values()].sort((a, b) => a[0] - b[0]).map((l) => l.join(','));
      baixarArquivo('base_lotofacil.csv', linhas.join('\n'));
    } catch (e) {
      alert(e.message);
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
    alert(
      (await copiarTexto(txt))
        ? 'Todas as ' + result.tickets.length + ' sequências copiadas!'
        : 'Selecione o texto no quadro e copie manualmente.',
    );
  }


  if (!config || !analise)
    return (
      <div className="wrap">
        <Cabecalho modulo="Lotofácil" />
        {erro ? <div className="note warn">{erro}</div> : <div className="carregando">Carregando a base de concursos…</div>}
      </div>
    );

  return (
    <div className="wrap com-menu">
      <Cabecalho modulo="Lotofácil" detalhe={`${NUM(totalConcursos)} concursos · até o ${lastC}`} />
      <Menu itens={TELAS.map((t) => (t.id === 'jogos' && result ? { ...t, aviso: result.tickets.length } : t))} atual={atual} aoEscolher={abrir} />
      {atual === 'montar' && (
        <>
          <div className="titulo-tela">
            <h1>Você diz o orçamento. O sistema monta os jogos.</h1>
            <p className="sub">
              Espalha as apostas para a maior chance de premiar ou monta um <b>fechamento</b> com garantia. Otimizar
              cobertura <b>não é</b> ganhar: o retorno esperado continua ~{PCT(roi)}.
            </p>
            <Ajuda topico="lotofacil" rotulo="Como funciona" />
          </div>
          <div className="panel rapido">
            <h2>Jogo rápido<Ajuda topico="jogoRapido" /></h2>
            <p className="desc">Informe quanto quer gastar e gere. Os ajustes abaixo são opcionais.</p>
            <div className="rapido-linha">
              <div>
                <label className="fld" htmlFor="rapido-valor">Quanto quer gastar (R$)</label>
                <input
                  id="rapido-valor"
                  type="number"
                  inputMode="decimal"
                  min="3.5"
                  step="0.5"
                  value={orcamento}
                  onChange={(e) => {
                    setInputMode('orcamento');
                    setOrcamento(+e.target.value);
                  }}
                />
              </div>
              <button className="btn" disabled={busy} onClick={optimize}>
                {busy ? 'Gerando…' : `Gerar ${B} jogo${B > 1 ? 's' : ''}`}
              </button>
            </div>
            <div className="rapido-resumo">
              {B} jogo{B > 1 ? 's' : ''} de R$ 3,50 · {BRL(custoConcurso)} por concurso · {poolNums.length} dezenas
              {Ffx ? ` · ${Ffx} fixa${Ffx > 1 ? 's' : ''}` : ''} · {strategy === 'wheel' ? 'fechamento' : 'espalhado'}
            </div>
          </div>
          <AbaOtimizador
            TARGETS={config.alvos}
            {...{ B, Ffx, busy, calibrate, custoConcurso, fixedMask, freq, inputMode, maxDistinct, maxFreq, nJogos }}
            {...{ optimize, orcamento, periodLen, poolMask, poolMethod, poolNums, poolSize, setFixedMask, setInputMode }}
            {...{ setNJogos, setOrcamento, setPoolMask, setPoolMethod, setPoolSize, setStrategy, setTargetId, strategy }}
            {...{ targetId, toggleFixed, totalConcursos }}
          />
        </>
      )}
      {atual === 'jogos' && <AbaJogos {...{ bt, busy, copyAll, exportTickets, matrix, periodLen, poolNums, result, runBacktest }} />}
      {atual === 'numeros' && (
        <Estatisticas
          {...{ periodMode, setPeriodMode, extras, analise, freq, maxFreq, periodLen, poolMask, totalConcursos, B, custoConcurso }}
          novoSorteio={() => setSemente(semente + 1)}
          travarFixas={(m) => {
            setFixedMask(m);
            setPoolMask((p) => p | m);
            abrir('montar');
          }}
          usarComoPool={(nums) => {
            setPoolMethod('manual');
            setFixedMask(0);
            setPoolMask(numsToMask(nums));
            abrir('montar');
          }}
        />
      )}
      {atual === 'base' && (
        <AbaBase
          {...{ addC, addNums, doAdd, doImport, exportarBase, freq, importTxt, lastC, maxFreq, p14, p15, periodLen }}
          {...{ periodMode, poolMask, roi, setAddC, setAddNums, setImportTxt, setP14, setP15, setPeriodMode, totalConcursos }}
        />
      )}
      {atual === 'guia' && (
        <>
          <AbaGuia />
          <AbaModelos />
        </>
      )}
      <div className="foot">
        Loteria tem expectativa negativa. Jogue por entretenimento, com limite. Ajuda: Jogadores Anônimos.
      </div>
    </div>
  );
}
