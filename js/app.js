const {
  useState,
  useMemo,
  useEffect
} = React;
const BASE = 3.50,
  TOTAL = 3268760;
const Cb = (() => {
  const t = [];
  for (let n = 0; n <= 25; n++) {
    t[n] = [];
    for (let k = 0; k <= 25; k++) {
      t[n][k] = k < 0 || k > n ? 0 : k === 0 || k === n ? 1 : t[n - 1][k - 1] + t[n - 1][k];
    }
  }
  return t;
})();
function popcount(x) {
  let c = 0;
  while (x) {
    x &= x - 1;
    c++;
  }
  return c;
}
function maskToNums(m) {
  const a = [];
  for (let n = 1; n <= 25; n++) if (m & 1 << n - 1) a.push(n);
  return a;
}
function numsToMask(a) {
  let m = 0;
  for (const n of a) m |= 1 << n - 1;
  return m;
}
function pScore(s) {
  return Cb[15][s] * Cb[10][15 - s] / TOTAL;
}
function pTrig(N, t) {
  let s = 0;
  for (let j = t; j <= Math.min(15, N); j++) s += Cb[N][j] * Cb[25 - N][15 - j] / TOTAL;
  return s;
}
function ticketPrize(s, m, pm) {
  let t = 0;
  const miss = m - s;
  for (let q = 11; q <= 15; q++) {
    const sub = Cb[s][q] * Cb[miss][15 - q];
    if (sub > 0 && pm[q]) t += sub * pm[q];
  }
  return t;
}
const BRL = v => v.toLocaleString('pt-BR', {
  style: 'currency',
  currency: 'BRL'
});
const NUM = v => v.toLocaleString('pt-BR');
const PCT = v => (v * 100).toFixed(v < 0.01 && v > 0 ? 2 : 1) + '%';
const PCT4 = v => {
  const x = v * 100;
  let s;
  if (x <= 0) return '0%';
  if (x >= 10) s = String(Math.round(x));else if (x >= 1) s = String(Math.round(x * 10) / 10);else if (x >= 0.01) s = x.toFixed(2);else s = x.toFixed(4);
  return s.replace('.', ',') + '%';
};

// ---- combinatorial enumerators ----
function enumCombos(arr, k, cap) {
  const res = [];
  const n = arr.length;
  let trunc = false;
  (function rec(start, depth, mask) {
    if (res.length >= cap) {
      trunc = true;
      return;
    }
    if (depth === k) {
      res.push(mask);
      return;
    }
    for (let i = start; i <= n - (k - depth); i++) {
      if (trunc) return;
      rec(i + 1, depth + 1, mask | 1 << arr[i] - 1);
    }
  })(0, 0, 0);
  return {
    masks: res,
    trunc
  };
}
function sampleCombos(arr, k, count) {
  const set = new Set();
  const out = [];
  let g = 0;
  while (out.length < count && g < count * 80) {
    g++;
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.random() * (i + 1) | 0;
      [a[i], a[j]] = [a[j], a[i]];
    }
    let m = 0;
    for (let i = 0; i < k; i++) m |= 1 << a[i] - 1;
    if (!set.has(m)) {
      set.add(m);
      out.push(m);
    }
  }
  return out;
}
function getCombos(pool, k, cap) {
  const total = Cb[pool.length][k];
  if (total <= cap) return {
    masks: enumCombos(pool, k, cap + 5).masks,
    exact: true
  };
  return {
    masks: sampleCombos(pool, k, cap),
    exact: false
  };
}

// ---- guarantee matrix (exact w/ guard) ----
function guaranteeMatrix(pool, tickets) {
  const n = pool.length;
  const rows = [];
  for (let j = 0; j <= Math.min(15, n); j++) {
    const need = 15 - j;
    if (need > 25 - n) continue;
    const total = Cb[n][j];
    if (total === 0) continue;
    const LIM = 180000;
    const {
      masks,
      trunc
    } = enumCombos(pool, j, LIM);
    let mn = 15,
      dist = {};
    for (const sm of masks) {
      let best = 0;
      for (const t of tickets) {
        const sc = popcount(t & sm);
        if (sc > best) best = sc;
      }
      if (best < mn) mn = best;
      dist[best] = (dist[best] || 0) + 1;
    }
    const prob = Cb[n][j] * Cb[25 - n][15 - j] / TOTAL;
    rows.push({
      j,
      minScore: mn,
      prob,
      sampled: trunc,
      best: Math.max(...Object.keys(dist).map(Number))
    });
  }
  return rows;
}

// ---- THE OPTIMIZER: abbreviated wheel (greedy set cover) ----
function optimizeWheel(pool, B, g, t, fixedMask) {
  fixedMask = fixedMask || 0;
  const F = popcount(fixedMask);
  const k = 15 - F;
  const varPool = pool.filter(n => !(fixedMask & 1 << n - 1));
  const big = pool.length >= 21;
  const candCap = big ? 2500 : 4500,
    univCap = big ? 6000 : 16000;
  let varMasks, candExact;
  if (k <= 0) {
    varMasks = [0];
    candExact = true;
  } else {
    const cg = getCombos(varPool, k, candCap);
    varMasks = cg.masks;
    candExact = cg.exact;
  }
  const ug = getCombos(pool, t, univCap);
  const cands = varMasks.map(mm => mm | fixedMask),
    univ = ug.masks,
    Cn = cands.length,
    U = univ.length;
  const cov = new Array(Cn);
  let entries = 0;
  const MAXE = 9000000;
  let overflow = false;
  for (let c = 0; c < Cn; c++) {
    const lst = [];
    const cm = cands[c];
    for (let u = 0; u < U; u++) {
      if (popcount(cm & univ[u]) >= g) lst.push(u);
    }
    cov[c] = lst;
    entries += lst.length;
    if (entries > MAXE) {
      overflow = true;
      break;
    }
  }
  if (overflow) {
    // fallback: pure spread
    const chosen = [cands[0] || 0];
    while (chosen.length < B && chosen.length < Cn) {
      let bm = null,
        bs = 1e9;
      for (const c of cands) {
        if (chosen.includes(c)) continue;
        let mx = 0;
        for (const ch of chosen) {
          const ov = popcount(c & ch);
          if (ov > mx) mx = ov;
        }
        if (mx < bs) {
          bs = mx;
          bm = c;
        }
      }
      if (bm == null) break;
      chosen.push(bm);
    }
    return {
      tickets: chosen.filter(Boolean),
      coverage: null,
      fullCovered: false,
      used: chosen.length,
      B,
      heur: true,
      exact: false
    };
  }
  const covered = new Uint8Array(U);
  let cc = 0;
  const chosen = [];
  const used = new Uint8Array(Cn);
  for (let step = 0; step < B && cc < U; step++) {
    let best = -1,
      bg = 0;
    for (let c = 0; c < Cn; c++) {
      if (used[c]) continue;
      let gain = 0;
      const lst = cov[c];
      for (let i = 0; i < lst.length; i++) if (!covered[lst[i]]) gain++;
      if (gain > bg) {
        bg = gain;
        best = c;
      }
    }
    if (best < 0 || bg <= 0) break;
    used[best] = 1;
    chosen.push(cands[best]);
    const lst = cov[best];
    for (let i = 0; i < lst.length; i++) if (!covered[lst[i]]) {
      covered[lst[i]] = 1;
      cc++;
    }
  }
  const usedForGuarantee = chosen.length;
  // fill remaining budget with max-spread leftovers (extra low-tier coverage)
  while (chosen.length < B) {
    let pick = -1,
      bs = 1e9;
    for (let c = 0; c < Cn; c++) {
      if (used[c]) continue;
      let mx = 0;
      for (const ch of chosen) {
        const ov = popcount(cands[c] & ch);
        if (ov > mx) mx = ov;
      }
      if (mx < bs) {
        bs = mx;
        pick = c;
      }
    }
    if (pick < 0) break;
    used[pick] = 1;
    chosen.push(cands[pick]);
  }
  return {
    tickets: chosen,
    coverage: cc / U,
    fullCovered: cc >= U,
    used: usedForGuarantee,
    B,
    exact: candExact && ug.exact,
    heur: false
  };
}

// ---- backtest a ticket set over draws ----
function backtest(tickets, draws, m, pm) {
  let cost = 0,
    ret = 0;
  const series = [];
  const tier = {
    11: 0,
    12: 0,
    13: 0,
    14: 0,
    15: 0
  };
  const wins = [];
  let winAny = 0,
    win12 = 0,
    win13 = 0,
    win14 = 0,
    win15 = 0;
  const cpc = tickets.length * Cb[m][15] * BASE;
  for (const d of draws) {
    cost += cpc;
    let r = 0,
      bestThis = 0;
    for (const t of tickets) {
      const s = popcount(t & d.m);
      if (s > bestThis) bestThis = s;
      r += ticketPrize(s, m, pm);
      const miss = m - s;
      for (let q = 11; q <= 15; q++) {
        const sub = Cb[s][q] * Cb[miss][15 - q];
        if (sub > 0) tier[q] += sub;
      }
    }
    if (bestThis >= 11) winAny++;
    if (bestThis >= 12) win12++;
    if (bestThis >= 13) {
      win13++;
      wins.push({
        c: d.c,
        pts: bestThis
      });
    }
    if (bestThis >= 14) win14++;
    if (bestThis >= 15) win15++;
    ret += r;
    series.push({
      c: d.c,
      cost,
      ret
    });
  }
  wins.sort((a, b) => b.pts - a.pts || b.c - a.c);
  const n = draws.length;
  return {
    cost,
    ret,
    series,
    tier,
    cpc,
    n,
    rateAny: winAny / n,
    rate12: win12 / n,
    rate13: win13 / n,
    rate14: win14 / n,
    rate15: win15 / n,
    wins
  };
}
function genMaxSpread(pool, G, fixedMask) {
  fixedMask = fixedMask || 0;
  const F = popcount(fixedMask);
  const k = 15 - F;
  const varPool = pool.filter(n => !(fixedMask & 1 << n - 1));
  if (k <= 0) return [fixedMask];
  const samples = Math.min(4000, Math.max(1500, G * 120));
  const seen = new Set();
  const cand = [];
  let guard = 0;
  while (cand.length < samples && guard < samples * 5) {
    guard++;
    const a = varPool.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.random() * (i + 1) | 0;
      [a[i], a[j]] = [a[j], a[i]];
    }
    let mm = fixedMask;
    for (let i = 0; i < k; i++) mm |= 1 << a[i] - 1;
    if (!seen.has(mm)) {
      seen.add(mm);
      cand.push(mm);
    }
  }
  if (!cand.length) return [];
  const chosen = [cand[0]];
  const used = new Set([0]);
  while (chosen.length < G && chosen.length < cand.length) {
    let bm = -1,
      bs = 1e9;
    for (let ci = 0; ci < cand.length; ci++) {
      if (used.has(ci)) continue;
      let mx = 0;
      for (const ch of chosen) {
        const ov = popcount(cand[ci] & ch);
        if (ov > mx) mx = ov;
      }
      if (mx < bs) {
        bs = mx;
        bm = ci;
      }
    }
    if (bm < 0) break;
    used.add(bm);
    chosen.push(cand[bm]);
  }
  return chosen;
}

// ---- pool builders ----
function poolByFreq(freq, size) {
  return Object.keys(freq).map(Number).sort((a, b) => freq[b] - freq[a]).slice(0, size).sort((a, b) => a - b);
}
function poolBalanced(freq, size) {
  const byF = Object.keys(freq).map(Number).sort((a, b) => freq[b] - freq[a]);
  const odd = byF.filter(n => n % 2),
    even = byF.filter(n => !(n % 2));
  const out = [];
  let oi = 0,
    ei = 0;
  const tOdd = Math.round(size * .52);
  while (out.length < size) {
    if (out.filter(x => x % 2).length < tOdd && oi < odd.length || ei >= even.length) out.push(odd[oi++]);else out.push(even[ei++]);
  }
  return out.sort((a, b) => a - b);
}
function poolRandom(size) {
  const a = Array.from({
    length: 25
  }, (_, i) => i + 1);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.random() * (i + 1) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, size).sort((x, y) => x - y);
}
const TARGETS = [{
  id: '14-15',
  g: 14,
  t: 15,
  label: '14 se acertar 15 das N'
}, {
  id: '13-15',
  g: 13,
  t: 15,
  label: '13 se acertar 15 das N'
}, {
  id: '13-14',
  g: 13,
  t: 14,
  label: '13 se acertar 14 das N'
}, {
  id: '12-14',
  g: 12,
  t: 14,
  label: '12 se acertar 14 das N'
}, {
  id: '12-13',
  g: 12,
  t: 13,
  label: '12 se acertar 13 das N'
}, {
  id: '11-13',
  g: 11,
  t: 13,
  label: '11 se acertar 13 das N'
}];
function Volante({
  mask,
  freq,
  maxFreq,
  periodLen,
  click
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "volante"
  }, Array.from({
    length: 25
  }, (_, i) => {
    const n = i + 1,
      bit = 1 << i;
    const on = !!(mask & bit);
    let style = {},
      cls = "cell";
    if (click) {
      cls += " click";
      if (on) cls += " on";
    } else if (freq) {
      const r = maxFreq ? freq[n] / maxFreq : 0;
      const it = .12 + .88 * r;
      style = {
        background: `linear-gradient(160deg,rgba(168,85,247,${it}),rgba(225,29,155,${it * .8}))`,
        color: r > .45 ? '#fff' : 'var(--text)',
        border: '1px solid transparent'
      };
      if (on) style.boxShadow = '0 0 0 2px var(--gold) inset';
    } else if (on) cls += " on";
    return /*#__PURE__*/React.createElement("div", {
      key: n,
      className: cls,
      style: style,
      onClick: click ? () => click(on ? mask & ~bit : mask | bit) : undefined
    }, /*#__PURE__*/React.createElement("span", null, String(n).padStart(2, '0')), freq && /*#__PURE__*/React.createElement("span", {
      className: "pct"
    }, PCT(freq[n] / periodLen)));
  }));
}
function borderOf(n) {
  const i = n - 1,
    r = Math.floor(i / 5),
    c = i % 5;
  return r === 0 || r === 4 || c === 0 || c === 4;
}
function suggestionsFor(freq, draws, F, seed) {
  const byFreq = Object.keys(freq).map(Number).sort((a, b) => freq[b] - freq[a]);
  const hot = byFreq.slice(0, F).sort((a, b) => a - b);
  const tOdd = Math.round(F * 13 / 25);
  const odds = byFreq.filter(n => n % 2),
    evens = byFreq.filter(n => !(n % 2));
  const bal = [...odds.slice(0, tOdd), ...evens.slice(0, Math.max(0, F - tOdd))].sort((a, b) => a - b);
  const cluster = [byFreq[0]];
  let filt = draws.filter(d => d.m & 1 << byFreq[0] - 1);
  while (cluster.length < F) {
    const cnt = {};
    for (const d of filt) for (const n of maskToNums(d.m)) if (!cluster.includes(n)) cnt[n] = (cnt[n] || 0) + 1;
    let best = -1,
      bc = -1;
    for (const k in cnt) {
      if (cnt[k] > bc) {
        bc = cnt[k];
        best = +k;
      }
    }
    if (best < 0) break;
    cluster.push(best);
    filt = filt.filter(d => d.m & 1 << best - 1);
  }
  for (const n of byFreq) {
    if (cluster.length >= F) break;
    if (!cluster.includes(n)) cluster.push(n);
  }
  cluster.sort((a, b) => a - b);
  const all = Array.from({
    length: 25
  }, (_, i) => i + 1);
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.random() * (i + 1) | 0;
    [all[i], all[j]] = [all[j], all[i]];
  }
  const rnd = all.slice(0, F).sort((a, b) => a - b);
  return [{
    id: 'hot',
    nome: 'Mais frequentes',
    nums: hot,
    just: 'As ' + F + ' dezenas que mais saíram no período. Justificativa: se a frequência refletisse a probabilidade real, seriam as que mais elevam a chance das fixas saírem juntas.'
  }, {
    id: 'bal',
    nome: 'Equilibrada',
    nums: bal,
    just: 'Mistura ímpares/pares e borda/miolo na proporção típica de um jogo premiado. Justificativa: evita um conjunto "extremo" (tudo par, tudo na borda), que foge do formato usual dos sorteios.'
  }, {
    id: 'clu',
    nome: 'Cluster — saem juntas',
    nums: cluster,
    just: 'As ' + F + ' que historicamente mais aparecem no MESMO concurso (busca gulosa). Justificativa: como grupo têm a maior taxa de coincidência no passado — mas é onde o viés de seleção mais infla o número.'
  }, {
    id: 'rnd',
    nome: 'Aleatória — controle',
    nums: rnd,
    just: 'Sorteio neutro de ' + F + ' dezenas. Justificativa: é a régua honesta. Se as de cima não baterem isto FORA da amostra, a análise não dá edge nenhum.'
  }];
}
function AnalysisPanel({
  freq,
  draws,
  apply
}) {
  const [F, setF] = useState(5);
  const [seed, setSeed] = useState(1);
  const periodLen = draws.length || 1;
  const stats = useMemo(() => {
    let odd = 0,
      border = 0,
      sum = 0;
    const last = {};
    for (let n = 1; n <= 25; n++) last[n] = -1;
    draws.forEach((d, i) => {
      const ns = maskToNums(d.m);
      odd += ns.filter(x => x % 2).length;
      border += ns.filter(borderOf).length;
      sum += ns.reduce((a, b) => a + b, 0);
      for (const n of ns) last[n] = i;
    });
    const atraso = {};
    for (let n = 1; n <= 25; n++) atraso[n] = periodLen - 1 - last[n];
    return {
      avgOdd: odd / periodLen,
      avgBorder: border / periodLen,
      avgSum: sum / periodLen,
      atraso
    };
  }, [draws]);
  const cands = useMemo(() => suggestionsFor(freq, draws, F, seed), [freq, draws, F, seed]);
  const pTheo = Cb[25 - F][15 - F] / TOTAL;
  function histRate(nums) {
    const m = numsToMask(nums);
    let c = 0;
    for (const d of draws) if ((d.m & m) === m) c++;
    return c / periodLen;
  }
  const hottest = Object.keys(freq).map(Number).sort((a, b) => freq[b] - freq[a]).slice(0, 5);
  const mostDelayed = Object.keys(stats.atraso).map(Number).sort((a, b) => stats.atraso[b] - stats.atraso[a]).slice(0, 5);
  return /*#__PURE__*/React.createElement("div", {
    className: "panel"
  }, /*#__PURE__*/React.createElement("h2", null, "An\xE1lise hist\xF3rica & sugest\xF5es de fixas"), /*#__PURE__*/React.createElement("p", {
    className: "desc"
  }, "Quatro l\xF3gicas diferentes pra voc\xEA escolher \u2014 cada uma justificada. Tudo \xE9 leitura do passado; n\xE3o prev\xEA o pr\xF3ximo sorteio."), /*#__PURE__*/React.createElement("div", {
    className: "grid3",
    style: {
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "k"
  }, "Mais quentes (top 5)"), /*#__PURE__*/React.createElement("div", {
    className: "v sm"
  }, hottest.map(n => String(n).padStart(2, '0')).join(' '))), /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "k"
  }, "Composi\xE7\xE3o m\xE9dia/jogo"), /*#__PURE__*/React.createElement("div", {
    className: "v sm"
  }, stats.avgOdd.toFixed(1), " \xEDmp \xB7 ", stats.avgBorder.toFixed(1), " borda")), /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "k"
  }, "Mais atrasadas"), /*#__PURE__*/React.createElement("div", {
    className: "v sm"
  }, mostDelayed.map(n => String(n).padStart(2, '0')).join(' ')))), /*#__PURE__*/React.createElement("div", {
    className: "row",
    style: {
      marginBottom: 6
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "fld"
  }, "Quantas fixas: ", F), /*#__PURE__*/React.createElement("input", {
    type: "range",
    min: "1",
    max: "5",
    value: F,
    onChange: e => setF(+e.target.value),
    style: {
      width: '100%'
    }
  })), /*#__PURE__*/React.createElement("button", {
    className: "btn ghost",
    onClick: () => setSeed(seed + 1)
  }, "Novo sorteio (controle)")), /*#__PURE__*/React.createElement("div", {
    className: "note",
    style: {
      marginBottom: 6
    }
  }, "P(", F, " fixas sa\xEDrem juntas) ", /*#__PURE__*/React.createElement("b", null, "te\xF3rica"), ", igual para qualquer conjunto: ", /*#__PURE__*/React.createElement("b", {
    className: "gld"
  }, PCT(pTheo)), ". O que muda entre as op\xE7\xF5es \xE9 s\xF3 a ", /*#__PURE__*/React.createElement("b", null, "taxa hist\xF3rica"), " (dentro da amostra)."), cands.map(c => {
    const hr = histRate(c.nums);
    return /*#__PURE__*/React.createElement("div", {
      key: c.id,
      className: "stat",
      style: {
        marginTop: 10
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 13.5,
        fontWeight: 600
      }
    }, c.nome), /*#__PURE__*/React.createElement("span", {
      className: "mono",
      style: {
        fontSize: 12,
        color: 'var(--muted)'
      }
    }, "taxa hist.: ", /*#__PURE__*/React.createElement("b", {
      className: hr > pTheo ? 'gld' : 'pos'
    }, PCT(hr)))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        gap: 6,
        margin: '8px 0',
        flexWrap: 'wrap'
      }
    }, c.nums.map(n => /*#__PURE__*/React.createElement("span", {
      key: n,
      className: "dz fix"
    }, String(n).padStart(2, '0')))), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 11.5,
        color: 'var(--muted)',
        lineHeight: 1.5,
        marginBottom: 8
      }
    }, c.just), /*#__PURE__*/React.createElement("button", {
      className: "btn ghost",
      onClick: () => apply(numsToMask(c.nums))
    }, "Travar esta"));
  }), /*#__PURE__*/React.createElement("div", {
    className: "note warn",
    style: {
      marginTop: 12
    }
  }, "Repare: o \"Cluster\" ter\xE1 a maior taxa hist\xF3rica \u2014 e \xE9 o mais enganoso, porque foi montado a partir DESTE hist\xF3rico (vi\xE9s de sele\xE7\xE3o). Fora da amostra, todas regridem para ~", PCT(pTheo), ". Maior taxa in-sample = mais overfitting, n\xE3o mais previs\xE3o. \"Atrasada\" n\xE3o \xE9 \"devida\". EV continua \u221257%."));
}
function Chance14({
  B,
  custoConcurso
}) {
  const COVER = 151; // resultados (de TOTAL) que cada jogo espalhado cobre para >=14
  const pNow = Math.min(1, COVER * B / TOTAL);
  const levels = [0.01, 0.05, 0.10, 0.25, 0.50, 0.90];
  const rows = levels.map(p => {
    const n = Math.ceil(p * TOTAL / COVER);
    return {
      p,
      n,
      cost: n * BASE
    };
  });
  return /*#__PURE__*/React.createElement("div", {
    className: "panel"
  }, /*#__PURE__*/React.createElement("h2", null, "Chance de acertar \u226514 pontos"), /*#__PURE__*/React.createElement("p", {
    className: "desc"
  }, "Cada jogo espalhado cobre ", COVER, " dos ", NUM(TOTAL), " resultados poss\xEDveis. Mantendo sobreposi\xE7\xE3o \u226412 entre os jogos (o que o modo ", /*#__PURE__*/React.createElement("b", null, "espalhar"), " faz), a chance soma sem desperd\xEDcio: ", /*#__PURE__*/React.createElement("b", null, "P = ", COVER, " \xD7 jogos / ", NUM(TOTAL)), "."), /*#__PURE__*/React.createElement("div", {
    className: "stat",
    style: {
      marginBottom: 14,
      padding: '14px 16px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "k"
  }, "Seu or\xE7amento atual \u2014 ", NUM(B), " jogos \xB7 ", BRL(custoConcurso), "/concurso"), /*#__PURE__*/React.createElement("div", {
    className: "v gld",
    style: {
      fontSize: 26
    }
  }, PCT4(pNow)), /*#__PURE__*/React.createElement("div", {
    className: "k",
    style: {
      textTransform: 'none',
      marginTop: 2
    }
  }, pNow > 0 ? '≈ 1 em ' + NUM(Math.round(1 / pNow)) + ' concursos' : '—')), /*#__PURE__*/React.createElement("table", null, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", {
    style: {
      textAlign: 'left'
    }
  }, "Chance de \u226514 num concurso"), /*#__PURE__*/React.createElement("th", null, "Jogos"), /*#__PURE__*/React.createElement("th", null, "Custo/concurso"))), /*#__PURE__*/React.createElement("tbody", null, rows.map((r, i) => {
    const hit = B >= r.n;
    return /*#__PURE__*/React.createElement("tr", {
      key: i,
      style: hit ? {
        background: 'rgba(168,85,247,.10)'
      } : null
    }, /*#__PURE__*/React.createElement("td", {
      style: {
        textAlign: 'left'
      }
    }, PCT4(r.p), hit ? ' ✓' : ''), /*#__PURE__*/React.createElement("td", {
      style: {
        fontWeight: 700
      }
    }, NUM(r.n)), /*#__PURE__*/React.createElement("td", null, BRL(r.cost)));
  }))), /*#__PURE__*/React.createElement("div", {
    className: "note warn",
    style: {
      marginTop: 10
    }
  }, "Pra ~50% de chance de um \xFAnico 14 voc\xEA precisa de ~10,8 mil jogos (~R$38 mil) ", /*#__PURE__*/React.createElement("b", null, "por concurso"), " \u2014 e o pr\xEAmio de 14 costuma ser R$1\u20132 mil. Espalhar d\xE1 a melhor chance por real gasto; n\xE3o muda o EV, que segue \u221257%."));
}
function App() {
  const [tab, setTab] = useState(0);
  const [draws, setDraws] = useState(() => window.SEED_DATA.map(([c, m]) => ({
    c,
    m
  })));
  const [periodMode, setPeriodMode] = useState('5y');
  const periodDraws = useMemo(() => {
    const s = [...draws].sort((a, b) => a.c - b.c);
    if (periodMode === 'all') return s;
    return s.slice(-Math.min(1560, s.length));
  }, [draws, periodMode]);
  const freq = useMemo(() => {
    const f = {};
    for (let n = 1; n <= 25; n++) f[n] = 0;
    for (const d of periodDraws) for (let n = 1; n <= 25; n++) if (d.m & 1 << n - 1) f[n]++;
    return f;
  }, [periodDraws]);
  const maxFreq = Math.max(...Object.values(freq));

  // config
  const [poolMethod, setPoolMethod] = useState('freq');
  const [poolSize, setPoolSize] = useState(25);
  const [poolMask, setPoolMask] = useState(0);
  const [fixedMask, setFixedMask] = useState(0);
  function forceFixed(nums, fxArr) {
    let arr = [...nums];
    for (const f of fxArr) {
      if (arr.includes(f)) continue;
      let worst = -1,
        wf = Infinity;
      for (const x of arr) {
        if (fxArr.includes(x)) continue;
        if ((freq[x] || 0) < wf) {
          wf = freq[x] || 0;
          worst = x;
        }
      }
      if (worst >= 0) arr = arr.filter(x => x !== worst);
      arr.push(f);
    }
    return arr.sort((a, b) => a - b);
  }
  function rebuildPool(method = poolMethod, size = poolSize) {
    let nums;
    if (method === 'freq') nums = poolByFreq(freq, size);else if (method === 'balanced') nums = poolBalanced(freq, size);else if (method === 'random') nums = poolRandom(size);else return;
    nums = forceFixed(nums, maskToNums(fixedMask));
    setPoolMask(numsToMask(nums));
  }
  useEffect(() => {
    if (poolMethod !== 'manual') rebuildPool();
  }, [poolMethod, poolSize, periodMode, fixedMask]);
  const poolNums = useMemo(() => maskToNums(poolMask), [poolMask]);
  function toggleFixed(n) {
    const bit = 1 << n - 1;
    if (fixedMask & bit) setFixedMask(fixedMask & ~bit);else {
      if (popcount(fixedMask) >= 5) return;
      setFixedMask(fixedMask | bit);
      if (!(poolMask & bit)) setPoolMask(poolMask | bit);
    }
  }
  const [inputMode, setInputMode] = useState('orcamento'); // jogos | orcamento
  const [nJogos, setNJogos] = useState(20);
  const [orcamento, setOrcamento] = useState(50);
  const B = inputMode === 'jogos' ? nJogos : Math.max(1, Math.floor(orcamento / BASE));
  const [targetId, setTargetId] = useState('auto');
  const [strategy, setStrategy] = useState('spread'); // spread (máx acertos) | wheel (garantia)
  const [p14, setP14] = useState(1500),
    [p15, setP15] = useState(1700000);
  const pm = {
    11: 7,
    12: 14,
    13: 35,
    14: p14,
    15: p15
  };
  const [result, setResult] = useState(null);
  const [matrix, setMatrix] = useState([]);
  const [busy, setBusy] = useState(false);
  function optimize() {
    if (poolNums.length < 15) {
      alert('O pool precisa de pelo menos 15 dezenas.');
      return;
    }
    setBusy(true);
    setTimeout(() => {
      const N = poolNums.length;
      let chosenTarget, res;
      if (strategy === 'spread') {
        const tk = genMaxSpread(poolNums, B, fixedMask);
        res = {
          tickets: tk,
          coverage: null,
          fullCovered: false,
          used: tk.length,
          B,
          heur: false,
          exact: false
        };
        chosenTarget = {
          spread: true,
          g: '—',
          t: N,
          prob: 0
        };
      } else if (targetId === 'auto') {
        let bestFull = null,
          bestAny = null;
        for (const tg of TARGETS) {
          if (tg.t > N) continue;
          const r = optimizeWheel(poolNums, B, tg.g, tg.t, fixedMask);
          const P = pTrig(N, tg.t);
          const score = tg.g * P;
          if (r.fullCovered && (!bestFull || score > bestFull.score)) bestFull = {
            tg,
            r,
            P,
            score
          };
          const ps = tg.g * P * (r.coverage || 0);
          if (!bestAny || ps > bestAny.ps) bestAny = {
            tg,
            r,
            P,
            ps
          };
        }
        const pick = bestFull || bestAny;
        chosenTarget = {
          ...pick.tg,
          prob: pick.P
        };
        res = pick.r;
      } else {
        const tg = TARGETS.find(x => x.id === targetId);
        res = optimizeWheel(poolNums, B, tg.g, tg.t, fixedMask);
        chosenTarget = {
          ...tg,
          prob: pTrig(N, tg.t)
        };
      }
      const mat = guaranteeMatrix(poolNums, res.tickets);
      const hr = backtest(res.tickets, draws, 15, pm);
      setResult({
        ...res,
        target: chosenTarget,
        fixedMask,
        F: popcount(fixedMask),
        strategy,
        hr
      });
      setMatrix(mat);
      setBusy(false);
      setTab(1);
    }, 40);
  }
  function calibrate() {
    setInputMode('orcamento');
    setOrcamento(50);
    setStrategy('spread');
    setPoolSize(25);
    setFixedMask(0);
    setBusy(true);
    setTimeout(() => {
      const pool25 = Array.from({
        length: 25
      }, (_, i) => i + 1);
      const G = Math.max(1, Math.floor(50 / BASE));
      const tk = genMaxSpread(pool25, G);
      const res = {
        tickets: tk,
        coverage: null,
        fullCovered: false,
        used: tk.length,
        B: G,
        heur: false,
        exact: false
      };
      setPoolMask(numsToMask(pool25));
      setResult({
        ...res,
        target: {
          spread: true,
          g: '—',
          t: 25,
          prob: 0
        },
        fixedMask: 0,
        F: 0,
        strategy: 'spread',
        hr: backtest(tk, draws, 15, pm)
      });
      setMatrix(guaranteeMatrix(pool25, tk));
      setBusy(false);
      setTab(1);
    }, 60);
  }

  // backtests
  const [bt, setBt] = useState(null);
  function runBacktest() {
    if (!result) {
      return;
    }
    setBusy(true);
    setTimeout(() => {
      const mine = backtest(result.tickets, periodDraws, 15, pm);
      // comparison: same B random tickets from full 25, and from pool
      const rndFull = sampleCombos(Array.from({
        length: 25
      }, (_, i) => i + 1), 15, result.tickets.length);
      const rnd = backtest(rndFull, periodDraws, 15, pm);
      setBt({
        mine,
        rnd
      });
      setBusy(false);
    }, 40);
  }
  useEffect(() => {
    setBt(null);
  }, [result]);
  const evSingle = useMemo(() => {
    let g = 0;
    for (let s = 11; s <= 15; s++) g += pScore(s) * pm[s];
    return g;
  }, [p14, p15]);
  const roi = evSingle / BASE - 1;
  const custoConcurso = B * BASE;
  const Ffx = popcount(fixedMask);
  const maxDistinct = (Cb[Math.max(0, poolNums.length - Ffx)] || [])[Math.max(0, 15 - Ffx)] || 0;

  // import / add / export
  const [importTxt, setImportTxt] = useState('');
  const [addNums, setAddNums] = useState('');
  const [addC, setAddC] = useState('');
  function doImport() {
    const lines = importTxt.split(/\n/).map(l => l.trim()).filter(Boolean);
    const map = new Map(draws.map(d => [d.c, d]));
    let a = 0,
      b = 0;
    for (const ln of lines) {
      const p = ln.split(/[;,\t ]+/).map(x => x.trim()).filter(Boolean);
      let cn = null,
        nums = [];
      if (p.length === 16) {
        cn = parseInt(p[0]);
        nums = p.slice(1).map(Number);
      } else if (p.length === 15) {
        nums = p.map(Number);
        cn = Math.max(...[...map.keys()], 0) + 1;
      } else {
        b++;
        continue;
      }
      nums = nums.map(Number);
      if (nums.length !== 15 || new Set(nums).size !== 15 || nums.some(n => n < 1 || n > 25 || isNaN(n))) {
        b++;
        continue;
      }
      map.set(cn, {
        c: cn,
        m: numsToMask(nums)
      });
      a++;
    }
    setDraws([...map.values()].sort((x, y) => x.c - y.c));
    setImportTxt('');
    alert(a + ' adicionado(s). ' + (b ? b + ' ignorada(s).' : ''));
  }
  function doAdd() {
    const nums = addNums.split(/[;,\t ]+/).map(x => parseInt(x.trim())).filter(x => !isNaN(x));
    if (nums.length !== 15 || new Set(nums).size !== 15 || nums.some(n => n < 1 || n > 25)) {
      alert('Informe 15 dezenas (1–25).');
      return;
    }
    const cn = addC ? parseInt(addC) : Math.max(...draws.map(d => d.c)) + 1;
    const map = new Map(draws.map(d => [d.c, d]));
    map.set(cn, {
      c: cn,
      m: numsToMask(nums)
    });
    setDraws([...map.values()].sort((x, y) => x.c - y.c));
    setAddNums('');
    setAddC('');
  }
  function exportTickets() {
    if (!result) return;
    const txt = result.tickets.map((t, i) => i + 1 + ',' + maskToNums(t).map(n => String(n).padStart(2, '0')).join(',')).join('\n');
    const blob = new Blob([txt], {
      type: 'text/csv'
    });
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u;
    a.download = 'jogos_otimizados.csv';
    a.click();
    URL.revokeObjectURL(u);
  }
  function copyAll() {
    if (!result) return;
    const txt = result.tickets.map((t, i) => String(i + 1).padStart(2, '0') + ': ' + maskToNums(t).map(n => String(n).padStart(2, '0')).join(' ')).join('\n');
    try {
      navigator.clipboard.writeText(txt);
      alert('Todas as ' + result.tickets.length + ' sequências copiadas!');
    } catch (e) {
      alert('Selecione o texto no quadro e copie manualmente.');
    }
  }
  const lastC = window.SEED_DATA[window.SEED_DATA.length - 1][0];
  const tabs = ['Otimizador', 'Jogos & Backtest', 'Base histórica', 'Modelos & verdade', 'Guia'];
  return /*#__PURE__*/React.createElement("div", {
    className: "wrap"
  }, /*#__PURE__*/React.createElement("div", {
    className: "eyebrow"
  }, "Otimizador Lotof\xE1cil \xB7 abbreviated wheel \xB7 ", NUM(draws.length), " concursos reais"), /*#__PURE__*/React.createElement("h1", null, "Voc\xEA diz o or\xE7amento.", /*#__PURE__*/React.createElement("br", null), "O sistema monta os melhores jogos."), /*#__PURE__*/React.createElement("p", {
    className: "sub"
  }, "Gera um ", /*#__PURE__*/React.createElement("b", null, "fechamento"), " (covering design) com a quantidade de jogos que voc\xEA definir, maximizando a cobertura para cair em 13/14/15. Otimizar cobertura ", /*#__PURE__*/React.createElement("b", null, "n\xE3o \xE9"), " ganhar: o EV continua ~", PCT(roi), ". Isto monta o ", /*#__PURE__*/React.createElement("b", null, "melhor conjunto poss\xEDvel dentro do seu or\xE7amento"), " \u2014 nada al\xE9m disso."), /*#__PURE__*/React.createElement("div", {
    className: "tabs noprint"
  }, tabs.map((t, i) => /*#__PURE__*/React.createElement("button", {
    key: i,
    className: "tab" + (tab === i ? " on" : ""),
    onClick: () => setTab(i)
  }, /*#__PURE__*/React.createElement("span", {
    className: "n"
  }, String(i + 1).padStart(2, '0')), t))), tab === 0 && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "grid2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "panel"
  }, /*#__PURE__*/React.createElement("h2", null, "1 \xB7 Pool de dezenas (N)"), /*#__PURE__*/React.createElement("p", {
    className: "desc"
  }, "De onde os jogos saem. O m\xE9todo n\xE3o muda a probabilidade \u2014 s\xF3 decide quais combina\xE7\xF5es cobrir."), /*#__PURE__*/React.createElement(Volante, {
    mask: poolMask,
    freq: poolMethod === 'manual' ? null : freq,
    maxFreq: maxFreq,
    periodLen: periodDraws.length,
    click: poolMethod === 'manual' ? nm => {
      if (popcount(nm) <= 25) setPoolMask(nm);
    } : null
  }), /*#__PURE__*/React.createElement("div", {
    className: "chips",
    style: {
      margin: '12px 0'
    }
  }, [['freq', 'Mais frequentes'], ['balanced', 'Equilibrado'], ['random', 'Aleatório'], ['manual', 'Manual']].map(([k, l]) => /*#__PURE__*/React.createElement("button", {
    key: k,
    className: "chip" + (poolMethod === k ? " on" : ""),
    onClick: () => setPoolMethod(k)
  }, l))), poolMethod !== 'manual' && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "fld"
  }, "Tamanho do pool: ", poolSize, " dezenas"), /*#__PURE__*/React.createElement("input", {
    type: "range",
    min: "15",
    max: "25",
    value: poolSize,
    onChange: e => setPoolSize(+e.target.value),
    style: {
      width: '100%'
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "note",
    style: {
      marginTop: 8,
      fontSize: 11.5
    }
  }, "Para ", /*#__PURE__*/React.createElement("b", null, "espalhamento (m\xE1x. acertos)"), " use ", /*#__PURE__*/React.createElement("b", null, "25"), ". Para ", /*#__PURE__*/React.createElement("b", null, "fechamento (garantia)"), " a faixa \xFAtil \xE9 ", /*#__PURE__*/React.createElement("b", null, "16\u201320"), " \u2014 acima disso o custo de cobrir tudo explode.")), /*#__PURE__*/React.createElement("label", {
    className: "fld",
    style: {
      marginTop: 12
    }
  }, "Dezenas fixas \u2014 entram em todos os jogos (0 a 5) \xB7 ", popcount(fixedMask), " travada(s)"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(13,1fr)',
      gap: 4
    }
  }, Array.from({
    length: 25
  }, (_, i) => {
    const n = i + 1;
    const on = !!(fixedMask & 1 << i);
    return /*#__PURE__*/React.createElement("button", {
      key: n,
      onClick: () => toggleFixed(n),
      className: "chip",
      style: {
        padding: '4px 0',
        textAlign: 'center',
        borderColor: on ? 'var(--gold)' : 'var(--border)',
        background: on ? 'var(--gold)' : 'var(--panel2)',
        color: on ? '#2a2206' : 'var(--muted)',
        fontWeight: on ? 700 : 400
      }
    }, String(n).padStart(2, '0'));
  })), popcount(fixedMask) > 0 && /*#__PURE__*/React.createElement("div", {
    className: "note warn",
    style: {
      marginTop: 8
    }
  }, popcount(fixedMask), " fixa(s) em todos os jogos (", 15 - popcount(fixedMask), " vari\xE1veis por jogo). Chance das ", popcount(fixedMask), " sa\xEDrem juntas: ~", PCT(Cb[25 - popcount(fixedMask)][15 - popcount(fixedMask)] / TOTAL), ". Se uma falhar, o teto de todos os jogos cai junto."), /*#__PURE__*/React.createElement("div", {
    className: "tag",
    style: {
      marginTop: 8
    }
  }, poolNums.length, " dezenas: ", poolNums.map(n => String(n).padStart(2, '0')).join(' '))), /*#__PURE__*/React.createElement("div", {
    className: "panel"
  }, /*#__PURE__*/React.createElement("h2", null, "2 \xB7 Or\xE7amento \u2192 quantos jogos"), /*#__PURE__*/React.createElement("div", {
    className: "seg",
    style: {
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: inputMode === 'jogos' ? 'on' : '',
    onClick: () => setInputMode('jogos')
  }, "Definir n\xBA de jogos"), /*#__PURE__*/React.createElement("button", {
    className: inputMode === 'orcamento' ? 'on' : '',
    onClick: () => setInputMode('orcamento')
  }, "Definir R$ por concurso")), inputMode === 'jogos' ? /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "fld"
  }, "Quantos jogos criar"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    min: "1",
    max: "200",
    value: nJogos,
    onChange: e => setNJogos(+e.target.value)
  })) : /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "fld"
  }, "Or\xE7amento por concurso (R$)"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    value: orcamento,
    onChange: e => setOrcamento(+e.target.value)
  })), /*#__PURE__*/React.createElement("div", {
    className: "grid3",
    style: {
      margin: '12px 0'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "k"
  }, "Jogos a gerar"), /*#__PURE__*/React.createElement("div", {
    className: "v"
  }, B)), /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "k"
  }, "Custo/concurso"), /*#__PURE__*/React.createElement("div", {
    className: "v sm"
  }, BRL(custoConcurso))), /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "k"
  }, "M\xE1x. distintos no pool"), /*#__PURE__*/React.createElement("div", {
    className: "v sm" + (maxDistinct < B ? ' neg' : '')
  }, NUM(maxDistinct)))), /*#__PURE__*/React.createElement("div", {
    className: "note",
    style: {
      marginBottom: 12
    }
  }, "A cartela inteira tem ", /*#__PURE__*/React.createElement("b", null, "C(25,15) = ", NUM(TOTAL)), " combina\xE7\xF5es poss\xEDveis de 15 dezenas. Voc\xEA joga ", /*#__PURE__*/React.createElement("b", null, B), " delas \u2014 e o app garante que sejam ", /*#__PURE__*/React.createElement("b", null, "todas diferentes"), " entre si."), maxDistinct < B && /*#__PURE__*/React.createElement("div", {
    className: "note warn",
    style: {
      marginBottom: 12
    }
  }, "Com ", poolNums.length, " dezenas", Ffx ? ` e ${Ffx} fixas` : '', ", s\xF3 d\xE1 pra montar ", /*#__PURE__*/React.createElement("b", null, NUM(maxDistinct)), " jogo(s) ", /*#__PURE__*/React.createElement("b", null, "distinto(s)"), " \u2014 menos que os ", B, " pedidos. Para gerar as ", B, " sequ\xEAncias diferentes, aumente o pool (\u2265 ", Math.max(16, poolNums.length + 1), " dezenas). Um pool de 15 = 1 \xFAnico jogo poss\xEDvel."), /*#__PURE__*/React.createElement("h2", {
    style: {
      fontSize: 14
    }
  }, "3 \xB7 Estrat\xE9gia"), /*#__PURE__*/React.createElement("div", {
    className: "seg",
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: strategy === 'spread' ? 'on' : '',
    onClick: () => setStrategy('spread')
  }, "M\xE1x. acertos (espalhar)"), /*#__PURE__*/React.createElement("button", {
    className: strategy === 'wheel' ? 'on' : '',
    onClick: () => setStrategy('wheel')
  }, "Garantia (fechamento)")), strategy === 'wheel' && /*#__PURE__*/React.createElement("select", {
    value: targetId,
    onChange: e => setTargetId(e.target.value),
    style: {
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("option", {
    value: "auto"
  }, "Auto \u2014 a melhor garantia que couber nos ", B, " jogos"), TARGETS.filter(t => t.t <= poolNums.length).map(t => /*#__PURE__*/React.createElement("option", {
    key: t.id,
    value: t.id
  }, t.label, " \xB7 dispara ~", PCT(pTrig(poolNums.length, t.t))))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn",
    disabled: busy,
    onClick: optimize
  }, busy ? 'Otimizando…' : 'Gerar os ' + B + ' jogos'), /*#__PURE__*/React.createElement("button", {
    className: "btn gold",
    disabled: busy,
    onClick: calibrate
  }, "Calibrar R$50 (m\xE1x. acertos)")), /*#__PURE__*/React.createElement("div", {
    className: "note",
    style: {
      marginTop: 12
    }
  }, /*#__PURE__*/React.createElement("b", null, "M\xE1x. acertos"), " (calibrado no backtest dos ", NUM(draws.length), " concursos): espalha os jogos com m\xEDnima sobreposi\xE7\xE3o \u2014 maximiza a probabilidade de cair em 13/14/15.", /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("b", null, "Garantia"), ": fechamento que assegura X pontos se Y dezenas sa\xEDrem \u2014 mais previs\xEDvel quando seu pool bate, mas ", /*#__PURE__*/React.createElement("i", null, "menor"), " taxa de acerto geral."))), /*#__PURE__*/React.createElement(AnalysisPanel, {
    freq: freq,
    draws: periodDraws,
    apply: m => {
      setFixedMask(m);
      setPoolMask(pm => pm | m);
    }
  }), /*#__PURE__*/React.createElement(Chance14, {
    B: B,
    custoConcurso: custoConcurso
  })), tab === 1 && /*#__PURE__*/React.createElement("div", null, !result ? /*#__PURE__*/React.createElement("div", {
    className: "panel"
  }, /*#__PURE__*/React.createElement("div", {
    className: "note"
  }, "V\xE1 em ", /*#__PURE__*/React.createElement("b", null, "Otimizador"), " e gere os jogos primeiro.")) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "grid3",
    style: {
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "k"
  }, result.strategy === 'spread' ? 'Estratégia' : 'Garantia obtida'), result.strategy === 'spread' ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "v acc",
    style: {
      fontSize: 18
    }
  }, "M\xE1x. acertos"), /*#__PURE__*/React.createElement("div", {
    className: "k",
    style: {
      marginTop: 4,
      textTransform: 'none'
    }
  }, "espalhado sobre ", poolNums.length, " dezenas (m\xEDn. sobreposi\xE7\xE3o)")) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "v " + (result.target.g >= 14 ? 'pos' : result.target.g >= 12 ? 'gld' : '')
  }, result.target.g, " pts"), /*#__PURE__*/React.createElement("div", {
    className: "k",
    style: {
      marginTop: 4,
      textTransform: 'none'
    }
  }, "se acertar ", result.target.t, " das ", poolNums.length, " \u2014 dispara ~", PCT(result.target.prob), " dos concursos", result.fullCovered ? ' · cobertura 100%' : ''))), /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "k"
  }, "Jogos gerados"), /*#__PURE__*/React.createElement("div", {
    className: "v"
  }, result.tickets.length, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 14,
      color: 'var(--muted)'
    }
  }, " / ", result.B)), /*#__PURE__*/React.createElement("div", {
    className: "k",
    style: {
      marginTop: 4,
      textTransform: 'none'
    }
  }, result.strategy === 'spread' ? new Set(result.tickets).size === result.tickets.length ? 'todos distintos ✓' : new Set(result.tickets).size + ' distintos' : result.used + ' bastam p/ a garantia')), /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "k"
  }, "Custo/concurso"), /*#__PURE__*/React.createElement("div", {
    className: "v sm"
  }, BRL(result.tickets.length * BASE)))), result.hr && /*#__PURE__*/React.createElement("div", {
    className: "grid3",
    style: {
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "k"
  }, "Concursos com \u226512 pts"), /*#__PURE__*/React.createElement("div", {
    className: "v sm acc"
  }, PCT(result.hr.rate12)), /*#__PURE__*/React.createElement("div", {
    className: "k",
    style: {
      marginTop: 3,
      textTransform: 'none'
    }
  }, "esperado no hist\xF3rico")), /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "k"
  }, "Concursos com \u226513 pts"), /*#__PURE__*/React.createElement("div", {
    className: "v sm gld"
  }, PCT(result.hr.rate13)), /*#__PURE__*/React.createElement("div", {
    className: "k",
    style: {
      marginTop: 3,
      textTransform: 'none'
    }
  }, "\u2248 1 a cada ", result.hr.rate13 > 0 ? Math.round(1 / result.hr.rate13) : '∞')), /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "k"
  }, "Concursos com \u226514 pts"), /*#__PURE__*/React.createElement("div", {
    className: "v sm"
  }, PCT(result.hr.rate14)), /*#__PURE__*/React.createElement("div", {
    className: "k",
    style: {
      marginTop: 3,
      textTransform: 'none'
    }
  }, "\u2248 1 a cada ", result.hr.rate14 > 0 ? NUM(Math.round(1 / result.hr.rate14)) : '—'))), result.F > 0 && /*#__PURE__*/React.createElement("div", {
    className: "note warn",
    style: {
      marginBottom: 16
    }
  }, "Com fixas, a taxa acima vale s\xF3 para ESTE hist\xF3rico. Se voc\xEA escolheu as fixas pela frequ\xEAncia passada, parte do ganho \xE9 vi\xE9s de sele\xE7\xE3o (overfitting) e regride fora da amostra \u2014 e o \u226511 cai porque h\xE1 menos espalhamento. O espalhamento ", /*#__PURE__*/React.createElement("b", null, "puro"), " (sem fixas) \xE9 o mais robusto pra maximizar acertos."), result.hr && /*#__PURE__*/React.createElement("div", {
    className: "panel"
  }, /*#__PURE__*/React.createElement("h2", null, "Ter\xEDamos vencido em concursos anteriores?"), /*#__PURE__*/React.createElement("p", {
    className: "desc"
  }, "Estes ", result.tickets.length, " jogos rodados contra os ", NUM(result.hr.n), " concursos da base. Vit\xF3ria relevante = ", /*#__PURE__*/React.createElement("b", null, "\u226513 pontos"), " (13 = R$35, 14 e 15 = pr\xEAmios maiores)."), /*#__PURE__*/React.createElement("div", {
    className: "grid3",
    style: {
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "k"
  }, "Concursos com 13 pts"), /*#__PURE__*/React.createElement("div", {
    className: "v gld"
  }, result.hr.wins.filter(w => w.pts === 13).length)), /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "k"
  }, "Com 14 pts"), /*#__PURE__*/React.createElement("div", {
    className: "v pos"
  }, result.hr.wins.filter(w => w.pts === 14).length)), /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "k"
  }, "Com 15 pts"), /*#__PURE__*/React.createElement("div", {
    className: "v pos"
  }, result.hr.wins.filter(w => w.pts === 15).length))), result.hr.wins.length === 0 ? /*#__PURE__*/React.createElement("div", {
    className: "note"
  }, "Nenhum \u226513 nesta base com este conjunto \u2014 \xE9 o esperado: cada jogo acerta \u226513 ~1 vez a cada ~670 concursos, e mesmo com ", result.tickets.length, " jogos a base tem ", NUM(result.hr.n), ".") : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("table", null, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, "Concurso"), /*#__PURE__*/React.createElement("th", null, "Melhor pontua\xE7\xE3o"))), /*#__PURE__*/React.createElement("tbody", null, result.hr.wins.slice(0, 15).map((w, i) => /*#__PURE__*/React.createElement("tr", {
    key: i
  }, /*#__PURE__*/React.createElement("td", null, w.c), /*#__PURE__*/React.createElement("td", {
    className: w.pts >= 14 ? 'pos' : 'gld',
    style: {
      fontWeight: 700
    }
  }, w.pts, " pts"))))), result.hr.wins.length > 15 && /*#__PURE__*/React.createElement("div", {
    className: "note",
    style: {
      marginTop: 8
    }
  }, "\u2026 e mais ", result.hr.wins.length - 15, " concurso(s) com \u226513.")), /*#__PURE__*/React.createElement("div", {
    className: "note warn",
    style: {
      marginTop: 10
    }
  }, "Ter \u201Cvencido\u201D no passado ", /*#__PURE__*/React.createElement("b", null, "n\xE3o"), " prev\xEA o futuro \u2014 cada sorteio \xE9 independente. Isto mede o desempenho hist\xF3rico do conjunto, n\xE3o promessa de pr\xEAmio.")), result.tickets.length < result.B && /*#__PURE__*/React.createElement("div", {
    className: "note warn",
    style: {
      marginBottom: 12
    }
  }, "S\xF3 existem ", /*#__PURE__*/React.createElement("b", null, result.tickets.length), " jogos distintos poss\xEDveis com este pool/fixas \u2014 voc\xEA pediu ", result.B, ". Aumente o tamanho do pool (ou reduza as fixas) para gerar mais sequ\xEAncias."), result.coverage != null && !result.fullCovered && /*#__PURE__*/React.createElement("div", {
    className: "note warn",
    style: {
      marginBottom: 12
    }
  }, "Cobertura parcial de ", PCT(result.coverage), " no alvo ", result.target.g, "-se-", result.target.t, ". Para garantia total, aumente os jogos ou reduza o pool. Garantia m\xEDnima real abaixo."), result.heur && /*#__PURE__*/React.createElement("div", {
    className: "note warn",
    style: {
      marginBottom: 12
    }
  }, "Pool grande \u2014 usei heur\xEDstica de espalhamento. Garantia m\xEDnima verificada abaixo."), /*#__PURE__*/React.createElement("div", {
    className: "grid2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "panel"
  }, /*#__PURE__*/React.createElement("div", {
    className: "row noprint",
    style: {
      justifyContent: 'space-between',
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("h2", {
    style: {
      margin: 0
    }
  }, "Os ", result.tickets.length, " jogos", result.F > 0 ? ` · ${result.F} fixa(s)` : ''), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn ghost",
    onClick: () => window.print()
  }, "Imprimir"), /*#__PURE__*/React.createElement("button", {
    className: "btn ghost",
    onClick: exportTickets
  }, "Exportar CSV"))), result.F > 0 && /*#__PURE__*/React.createElement("div", {
    className: "note",
    style: {
      marginBottom: 8
    }
  }, "Em ", /*#__PURE__*/React.createElement("b", {
    className: "gld"
  }, "dourado"), ", as ", result.F, " fixas (em todos os jogos). Pronto pra transferir pra cartela."), /*#__PURE__*/React.createElement("div", null, result.tickets.map((t, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    className: "jogo"
  }, /*#__PURE__*/React.createElement("span", {
    className: "idx"
  }, String(i + 1).padStart(2, '0')), maskToNums(t).map(n => {
    const fx = result.fixedMask && result.fixedMask & 1 << n - 1;
    return /*#__PURE__*/React.createElement("span", {
      key: n,
      className: "dz" + (fx ? " fix" : "")
    }, String(n).padStart(2, '0'));
  })))), /*#__PURE__*/React.createElement("hr", {
    className: "hr"
  }), /*#__PURE__*/React.createElement("div", {
    className: "row noprint",
    style: {
      justifyContent: 'space-between',
      marginBottom: 6
    }
  }, /*#__PURE__*/React.createElement("label", {
    className: "fld",
    style: {
      margin: 0
    }
  }, "Todas as ", result.tickets.length, " sequ\xEAncias (texto)"), /*#__PURE__*/React.createElement("button", {
    className: "btn ghost",
    onClick: copyAll
  }, "Copiar todas")), /*#__PURE__*/React.createElement("textarea", {
    readOnly: true,
    rows: "6",
    value: result.tickets.map((t, i) => String(i + 1).padStart(2, '0') + ': ' + maskToNums(t).map(n => String(n).padStart(2, '0')).join(' ')).join('\n')
  })), /*#__PURE__*/React.createElement("div", {
    className: "panel"
  }, /*#__PURE__*/React.createElement("h2", null, "Matriz de garantia verificada"), /*#__PURE__*/React.createElement("p", {
    className: "desc"
  }, "Pontua\xE7\xE3o m\xEDnima garantida conforme quantas das suas ", poolNums.length, " dezenas saem."), /*#__PURE__*/React.createElement("table", null, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, "Acertou j das ", poolNums.length), /*#__PURE__*/React.createElement("th", null, "Garante \u2265"), /*#__PURE__*/React.createElement("th", null, "P(ocorrer)"), /*#__PURE__*/React.createElement("th", null, "Melhor caso"))), /*#__PURE__*/React.createElement("tbody", null, matrix.slice().reverse().filter(r => r.prob > 1e-7 || r.j >= poolNums.length - 3).map(r => /*#__PURE__*/React.createElement("tr", {
    key: r.j
  }, /*#__PURE__*/React.createElement("td", null, r.j), /*#__PURE__*/React.createElement("td", {
    style: {
      fontWeight: 700
    },
    className: r.minScore >= 14 ? 'pos' : r.minScore >= 12 ? 'gld' : ''
  }, r.minScore, " pts", r.sampled ? '*' : ''), /*#__PURE__*/React.createElement("td", {
    style: {
      color: 'var(--muted)'
    }
  }, r.prob < .001 ? '<0,1%' : PCT(r.prob)), /*#__PURE__*/React.createElement("td", {
    style: {
      color: 'var(--muted)'
    }
  }, r.best, " pts"))))), /*#__PURE__*/React.createElement("hr", {
    className: "hr"
  }), /*#__PURE__*/React.createElement("button", {
    className: "btn noprint",
    disabled: busy,
    onClick: runBacktest
  }, busy ? 'Rodando…' : 'Rodar backtest no histórico (' + NUM(periodDraws.length) + ' concursos)'))), bt && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "panel"
  }, /*#__PURE__*/React.createElement("h2", null, "Backtest: seu fechamento vs. ", result.tickets.length, " jogos aleat\xF3rios"), /*#__PURE__*/React.createElement("p", {
    className: "desc"
  }, "Mesma quantidade de jogos, no mesmo hist\xF3rico. Mostra que otimizar melhora a ", /*#__PURE__*/React.createElement("b", null, "consist\xEAncia das faixas baixas"), " \u2014 mas o resultado financeiro continua negativo nos dois."), /*#__PURE__*/React.createElement("table", null, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null), /*#__PURE__*/React.createElement("th", null, "Otimizado"), /*#__PURE__*/React.createElement("th", null, "Aleat\xF3rio"))), /*#__PURE__*/React.createElement("tbody", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", null, "Gasto total"), /*#__PURE__*/React.createElement("td", {
    className: "neg"
  }, BRL(bt.mine.cost)), /*#__PURE__*/React.createElement("td", {
    className: "neg"
  }, BRL(bt.rnd.cost))), /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", null, "Retorno total"), /*#__PURE__*/React.createElement("td", {
    className: "pos"
  }, BRL(bt.mine.ret)), /*#__PURE__*/React.createElement("td", {
    className: "pos"
  }, BRL(bt.rnd.ret))), /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", null, "Resultado l\xEDquido"), /*#__PURE__*/React.createElement("td", {
    className: bt.mine.ret - bt.mine.cost >= 0 ? 'pos' : 'neg'
  }, BRL(bt.mine.ret - bt.mine.cost)), /*#__PURE__*/React.createElement("td", {
    className: bt.rnd.ret - bt.rnd.cost >= 0 ? 'pos' : 'neg'
  }, BRL(bt.rnd.ret - bt.rnd.cost))), /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", null, "ROI"), /*#__PURE__*/React.createElement("td", {
    className: "neg"
  }, PCT(bt.mine.ret / bt.mine.cost - 1)), /*#__PURE__*/React.createElement("td", {
    className: "neg"
  }, PCT(bt.rnd.ret / bt.rnd.cost - 1))), /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", null, "% concursos com \u226511 pts"), /*#__PURE__*/React.createElement("td", {
    className: "acc"
  }, PCT(bt.mine.rateAny)), /*#__PURE__*/React.createElement("td", null, PCT(bt.rnd.rateAny))), /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", null, "% concursos com \u226512 pts"), /*#__PURE__*/React.createElement("td", {
    className: "acc"
  }, PCT(bt.mine.rate12)), /*#__PURE__*/React.createElement("td", null, PCT(bt.rnd.rate12))), /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", null, "% concursos com \u226513 pts"), /*#__PURE__*/React.createElement("td", {
    className: "acc"
  }, PCT(bt.mine.rate13)), /*#__PURE__*/React.createElement("td", null, PCT(bt.rnd.rate13)))))), /*#__PURE__*/React.createElement("div", {
    className: "panel"
  }, /*#__PURE__*/React.createElement("h2", null, "Custo \xD7 retorno acumulado (otimizado)"), /*#__PURE__*/React.createElement(Chart, {
    series: bt.mine.series
  }), /*#__PURE__*/React.createElement("div", {
    className: "note"
  }, "Faixas no per\xEDodo: ", [15, 14, 13, 12, 11].map(q => `${bt.mine.tier[q]}×${q}`).join(' · '), ". A linha de custo cresce sempre mais r\xE1pido \u2014 \xE9 assim que a matem\xE1tica funciona."))))), tab === 2 && /*#__PURE__*/React.createElement("div", {
    className: "grid2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "panel"
  }, /*#__PURE__*/React.createElement("h2", null, "Frequ\xEAncia (per\xEDodo: ", periodMode === '5y' ? '~5 anos' : 'tudo', ")"), /*#__PURE__*/React.createElement("div", {
    className: "seg noprint",
    style: {
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: periodMode === '5y' ? 'on' : '',
    onClick: () => setPeriodMode('5y')
  }, "~5 anos"), /*#__PURE__*/React.createElement("button", {
    className: periodMode === 'all' ? 'on' : '',
    onClick: () => setPeriodMode('all')
  }, "Tudo (", NUM(draws.length), ")")), /*#__PURE__*/React.createElement(Volante, {
    mask: poolMask,
    freq: freq,
    maxFreq: maxFreq,
    periodLen: periodDraws.length
  }), /*#__PURE__*/React.createElement("div", {
    className: "note",
    style: {
      marginTop: 12
    }
  }, "Esperado: ", PCT(.6), ". Mais sorteada: ", /*#__PURE__*/React.createElement("b", {
    className: "gld"
  }, PCT(maxFreq / periodDraws.length)), " \xB7 menos: ", /*#__PURE__*/React.createElement("b", null, PCT(Math.min(...Object.values(freq)) / periodDraws.length)), ". Diferen\xE7a = ru\xEDdo.")), /*#__PURE__*/React.createElement("div", {
    className: "panel"
  }, /*#__PURE__*/React.createElement("h2", null, "Adicionar / atualizar sorteios"), /*#__PURE__*/React.createElement("p", {
    className: "desc"
  }, "Base completa e validada at\xE9 o concurso ", lastC, " (18/06/2026). Para os pr\xF3ximos, cole abaixo o resultado do app Loterias Caixa."), /*#__PURE__*/React.createElement("div", {
    className: "row",
    style: {
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: '0 0 84px'
    }
  }, /*#__PURE__*/React.createElement("label", {
    className: "fld"
  }, "Concurso"), /*#__PURE__*/React.createElement("input", {
    type: "text",
    value: addC,
    onChange: e => setAddC(e.target.value),
    placeholder: "auto"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 2
    }
  }, /*#__PURE__*/React.createElement("label", {
    className: "fld"
  }, "15 dezenas"), /*#__PURE__*/React.createElement("input", {
    type: "text",
    value: addNums,
    onChange: e => setAddNums(e.target.value),
    placeholder: "1 2 3 5 8 ..."
  })), /*#__PURE__*/React.createElement("button", {
    className: "btn",
    onClick: doAdd
  }, "Add")), /*#__PURE__*/React.createElement("label", {
    className: "fld"
  }, "Importar em lote (n\xBA + 15 dezenas, ou s\xF3 15 dezenas, por linha)"), /*#__PURE__*/React.createElement("textarea", {
    rows: "3",
    value: importTxt,
    onChange: e => setImportTxt(e.target.value),
    placeholder: "3247, 1, 3, 4, 7, 9, 11, 12, 14, 16, 18, 20, 21, 23, 24, 25"
  }), /*#__PURE__*/React.createElement("div", {
    className: "row",
    style: {
      marginTop: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn ghost",
    onClick: doImport
  }, "Importar lote"), /*#__PURE__*/React.createElement("button", {
    className: "btn ghost",
    onClick: () => {
      const txt = draws.map(d => [d.c, ...maskToNums(d.m)].join(',')).join('\n');
      const b = new Blob([txt], {
        type: 'text/csv'
      });
      const u = URL.createObjectURL(b);
      const a = document.createElement('a');
      a.href = u;
      a.download = 'base_lotofacil.csv';
      a.click();
      URL.revokeObjectURL(u);
    }
  }, "Exportar base")), /*#__PURE__*/React.createElement("hr", {
    className: "hr"
  }), /*#__PURE__*/React.createElement("div", {
    className: "grid3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "k"
  }, "Concursos"), /*#__PURE__*/React.createElement("div", {
    className: "v"
  }, NUM(draws.length))), /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "k"
  }, "Na janela"), /*#__PURE__*/React.createElement("div", {
    className: "v sm"
  }, NUM(periodDraws.length))), /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "k"
  }, "EV / bilhete"), /*#__PURE__*/React.createElement("div", {
    className: "v sm neg"
  }, PCT(roi)))), /*#__PURE__*/React.createElement("div", {
    className: "row",
    style: {
      marginTop: 10
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "fld"
  }, "Pr\xEAmio m\xE9dio 14 pts"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    value: p14,
    onChange: e => setP14(+e.target.value)
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "fld"
  }, "Pr\xEAmio m\xE9dio 15 pts"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    value: p15,
    onChange: e => setP15(+e.target.value)
  }))))), tab === 3 && /*#__PURE__*/React.createElement("div", {
    className: "panel"
  }, /*#__PURE__*/React.createElement("h2", null, "Os modelos reais (e o que eles fazem de fato)"), /*#__PURE__*/React.createElement("p", {
    className: "desc",
    style: {
      maxWidth: '72ch',
      fontSize: 13.5,
      lineHeight: 1.6
    }
  }, "Todos os sistemas s\xE9rios de loteria caem em tr\xEAs fam\xEDlias, e a literatura combinat\xF3ria (Bluskov, Gail Howard) \xE9 un\xE2nime: eles redistribuem cobertura, n\xE3o mudam o valor esperado."), /*#__PURE__*/React.createElement("table", {
    style: {
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, "Modelo"), /*#__PURE__*/React.createElement("th", {
    style: {
      textAlign: 'left'
    }
  }, "O que faz"), /*#__PURE__*/React.createElement("th", {
    style: {
      textAlign: 'left'
    }
  }, "Para quem"))), /*#__PURE__*/React.createElement("tbody", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("b", null, "Desdobramento completo")), /*#__PURE__*/React.createElement("td", {
    style: {
      textAlign: 'left',
      color: 'var(--muted)'
    }
  }, "Todas as combina\xE7\xF5es do pool. Garante o topo se todas as N sa\xEDrem. Caro (18 dez = 816 jogos)."), /*#__PURE__*/React.createElement("td", {
    style: {
      textAlign: 'left',
      color: 'var(--muted)'
    }
  }, "Bol\xF5es/sindicatos")), /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("b", null, "Fechamento (abbreviated)")), /*#__PURE__*/React.createElement("td", {
    style: {
      textAlign: 'left',
      color: 'var(--muted)'
    }
  }, "Subconjunto m\xEDnimo que garante \u201Cg pontos se t das N sa\xEDrem\u201D. Equil\xEDbrio custo\xD7garantia."), /*#__PURE__*/React.createElement("td", {
    style: {
      textAlign: 'left',
      color: 'var(--muted)'
    }
  }, "Jogador solo \u2014 \xE9 o que este app gera")), /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("b", null, "Dezenas fixas (key)")), /*#__PURE__*/React.createElement("td", {
    style: {
      textAlign: 'left',
      color: 'var(--muted)'
    }
  }, "Algumas dezenas em todos os jogos; reduz n\xBA de jogos, mas exige acertar as fixas."), /*#__PURE__*/React.createElement("td", {
    style: {
      textAlign: 'left',
      color: 'var(--muted)'
    }
  }, "Quem tem \u201Cn\xFAmeros de confian\xE7a\u201D")))), /*#__PURE__*/React.createElement("div", {
    className: "note",
    style: {
      marginBottom: 12
    }
  }, "Exemplos de fechamentos p\xFAblicos: ", /*#__PURE__*/React.createElement("b", null, "20-15-11-14"), " (4 jogos, garante 11 se acertar 14 das 20) \xB7 ", /*#__PURE__*/React.createElement("b", null, "18-15-12"), " (~13 jogos, garante 12 se as 15 sa\xEDrem nas 18) \xB7 ", /*#__PURE__*/React.createElement("b", null, "18-15-14"), " (28 jogos, garante 14 \u2014 vs. 816 do completo). Os de 11 pontos s\xF3 recuperam parte do investimento (R$7 fixo)."), /*#__PURE__*/React.createElement("h2", {
    style: {
      fontSize: 15
    }
  }, "\u201COs maiores vencedores com apps\u201D \u2014 o que \xE9 real"), /*#__PURE__*/React.createElement("ul", {
    className: "mono",
    style: {
      fontSize: 12.5,
      lineHeight: 1.8,
      color: 'var(--muted)'
    }
  }, /*#__PURE__*/React.createElement("li", null, "\xB7 ", /*#__PURE__*/React.createElement("b", {
    style: {
      color: 'var(--text)'
    }
  }, "Sindicatos/bol\xF5es"), " juntam dinheiro e compram fechamentos enormes \u2014 mais cobertura por rateio, mesmo EV."), /*#__PURE__*/React.createElement("li", null, "\xB7 ", /*#__PURE__*/React.createElement("b", {
    style: {
      color: 'var(--text)'
    }
  }, "Stefan Mandel"), " (\xFAnico \u201Csistema vencedor\u201D hist\xF3rico) comprava ", /*#__PURE__*/React.createElement("i", null, "todas"), " as combina\xE7\xF5es quando o pr\xEAmio passava o custo total. Invi\xE1vel na Lotof\xE1cil: 3,27M jogos = R$11,4M, acima de quase todo pr\xEAmio."), /*#__PURE__*/React.createElement("li", null, "\xB7 ", /*#__PURE__*/React.createElement("b", {
    style: {
      color: 'var(--text)'
    }
  }, "Apps"), " vendem gerador de fechamento + estat\xEDstica. Depoimentos de \u201Cganhador\u201D s\xE3o marketing e vi\xE9s de sobreviv\xEAncia."), /*#__PURE__*/React.createElement("li", null, "\xB7 Consenso das fontes t\xE9cnicas: \u201Cwheeling melhora cobertura e estrutura, n\xE3o certeza. \xC9 sorte. Nada que voc\xEA fa\xE7a muda o sorteio.\u201D")), /*#__PURE__*/React.createElement("div", {
    className: "note warn"
  }, "Veredito honesto: este otimizador faz exatamente o que os melhores sistemas fazem \u2014 monta o conjunto matematicamente mais eficiente de jogos para o seu or\xE7amento. Ele n\xE3o \u201Cganha\u201D. Fixe um teto mensal de entretenimento.")), tab === 4 && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "panel"
  }, /*#__PURE__*/React.createElement("h2", null, "Guia r\xE1pido \u2014 os conceitos"), /*#__PURE__*/React.createElement("p", {
    className: "desc"
  }, "Tudo o que o app faz, em linguagem direta."), /*#__PURE__*/React.createElement("table", null, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, "Termo"), /*#__PURE__*/React.createElement("th", {
    style: {
      textAlign: 'left'
    }
  }, "O que \xE9"))), /*#__PURE__*/React.createElement("tbody", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("b", null, "Cartela")), /*#__PURE__*/React.createElement("td", {
    style: {
      textAlign: 'left',
      color: 'var(--muted)'
    }
  }, "As 25 dezenas (01\u201325). Cada jogo marca 15; o sorteio tamb\xE9m tira 15.")), /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("b", null, "Pool")), /*#__PURE__*/React.createElement("td", {
    style: {
      textAlign: 'left',
      color: 'var(--muted)'
    }
  }, "O conjunto de dezenas de onde seus jogos saem. Pool de 18 = cada jogo \xE9 15 dessas 18. Pool maior = mais espalhamento; menor = mais concentra\xE7\xE3o.")), /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("b", null, "Espalhamento")), /*#__PURE__*/React.createElement("td", {
    style: {
      textAlign: 'left',
      color: 'var(--muted)'
    }
  }, "V\xE1rios jogos cobrindo combina\xE7\xF5es DIFERENTES, com m\xEDnima sobreposi\xE7\xE3o. Cada jogo vira uma tentativa quase independente \u2192 maximiza a CHANCE de cair em 13/14/15.")), /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("b", null, "Fechamento")), /*#__PURE__*/React.createElement("td", {
    style: {
      textAlign: 'left',
      color: 'var(--muted)'
    }
  }, "(desdobramento / wheel) Jogos montados pra GARANTIR uma pontua\xE7\xE3o m\xEDnima SE um certo n\xFAmero das suas dezenas sair. Troca cobertura por certeza condicional.")), /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("b", null, "Garantia")), /*#__PURE__*/React.createElement("td", {
    style: {
      textAlign: 'left',
      color: 'var(--muted)'
    }
  }, "\u201C11 se 12 das 18\u201D = se 12 das suas 18 dezenas sa\xEDrem, ao menos um jogo crava 11 pontos.")), /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("b", null, "Dezenas fixas")), /*#__PURE__*/React.createElement("td", {
    style: {
      textAlign: 'left',
      color: 'var(--muted)'
    }
  }, "Dezenas em TODOS os jogos. Economizam, mas concentram o risco nelas (5 fixas saem juntas s\xF3 ~5,6% das vezes)."))))), /*#__PURE__*/React.createElement("div", {
    className: "grid2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "panel"
  }, /*#__PURE__*/React.createElement("h2", null, "Quanto escolher no pool?"), /*#__PURE__*/React.createElement("table", null, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, "Pool"), /*#__PURE__*/React.createElement("th", null, "Jogos poss\xEDveis"), /*#__PURE__*/React.createElement("th", {
    style: {
      textAlign: 'left'
    }
  }, "Quando usar"))), /*#__PURE__*/React.createElement("tbody", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", null, "15"), /*#__PURE__*/React.createElement("td", null, "1"), /*#__PURE__*/React.createElement("td", {
    style: {
      textAlign: 'left',
      color: 'var(--muted)'
    }
  }, "1 jogo s\xF3, sem varia\xE7\xE3o")), /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", null, "16\u201318"), /*#__PURE__*/React.createElement("td", null, "16\u2013816"), /*#__PURE__*/React.createElement("td", {
    style: {
      textAlign: 'left',
      color: 'var(--muted)'
    }
  }, "fechamento com garantia real")), /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", null, "19\u201320"), /*#__PURE__*/React.createElement("td", null, "milhares"), /*#__PURE__*/React.createElement("td", {
    style: {
      textAlign: 'left',
      color: 'var(--muted)'
    }
  }, "espalhamento equilibrado")), /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", null, "25"), /*#__PURE__*/React.createElement("td", null, "3,27 mi"), /*#__PURE__*/React.createElement("td", {
    style: {
      textAlign: 'left',
      color: 'var(--muted)'
    }
  }, "espalhamento puro (m\xE1x. acertos)"))))), /*#__PURE__*/React.createElement("div", {
    className: "panel"
  }, /*#__PURE__*/React.createElement("h2", null, "Espalhamento \xD7 Fechamento"), /*#__PURE__*/React.createElement("div", {
    className: "note",
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("b", null, "Espalhamento"), " maximiza a ", /*#__PURE__*/React.createElement("b", null, "chance de ganhar algo"), " \u2014 mais tentativas independentes. Foi a config vencedora no backtest dos 3.246 concursos para a taxa de \u226513."), /*#__PURE__*/React.createElement("div", {
    className: "note warn"
  }, /*#__PURE__*/React.createElement("b", null, "Fechamento"), " maximiza a ", /*#__PURE__*/React.createElement("b", null, "garantia"), " quando seu palpite bate (pr\xEAmios empilhados), mas tem taxa de acerto geral menor. Bom pra previsibilidade, n\xE3o pra cravar 13/14."))), /*#__PURE__*/React.createElement("div", {
    className: "panel"
  }, /*#__PURE__*/React.createElement("h2", null, "Estrat\xE9gia recomendada"), /*#__PURE__*/React.createElement("table", {
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, "Seu objetivo"), /*#__PURE__*/React.createElement("th", {
    style: {
      textAlign: 'left'
    }
  }, "Estrat\xE9gia"), /*#__PURE__*/React.createElement("th", {
    style: {
      textAlign: 'left'
    }
  }, "Config no app"))), /*#__PURE__*/React.createElement("tbody", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", null, "M\xE1x. chance de acerto"), /*#__PURE__*/React.createElement("td", {
    style: {
      textAlign: 'left'
    },
    className: "acc"
  }, "Espalhamento"), /*#__PURE__*/React.createElement("td", {
    style: {
      textAlign: 'left',
      color: 'var(--muted)'
    }
  }, "Pool 25 \xB7 \u201CM\xE1x. acertos\u201D \xB7 bot\xE3o Calibrar R$50")), /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", null, "Garantia / previs\xEDvel"), /*#__PURE__*/React.createElement("td", {
    style: {
      textAlign: 'left'
    },
    className: "gld"
  }, "Fechamento"), /*#__PURE__*/React.createElement("td", {
    style: {
      textAlign: 'left',
      color: 'var(--muted)'
    }
  }, "Pool 18 \xB7 \u201CGarantia\u201D \xB7 Auto (\u2248 11-se-12)")), /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", null, "Tenho palpites fortes"), /*#__PURE__*/React.createElement("td", {
    style: {
      textAlign: 'left'
    }
  }, "Fechamento + fixas"), /*#__PURE__*/React.createElement("td", {
    style: {
      textAlign: 'left',
      color: 'var(--muted)'
    }
  }, "Pool 18 \xB7 1\u20133 fixas (evite 5)")))), /*#__PURE__*/React.createElement("div", {
    className: "note"
  }, "Quantos jogos / or\xE7amento? Fixe um ", /*#__PURE__*/React.createElement("b", null, "teto mensal"), " que voc\xEA aceita perder. Dentro dele, mais jogos = mais cobertura (linear). ", /*#__PURE__*/React.createElement("b", null, "R$50 \u2192 14 jogos"), " \xE9 um bom ponto. O or\xE7amento n\xE3o \u201Cvence\u201D \u2014 s\xF3 dimensiona a cobertura.")), /*#__PURE__*/React.createElement("div", {
    className: "panel"
  }, /*#__PURE__*/React.createElement("h2", null, "A verdade que nenhuma estrat\xE9gia muda"), /*#__PURE__*/React.createElement("ul", {
    className: "mono",
    style: {
      fontSize: 12.5,
      lineHeight: 1.9,
      color: 'var(--muted)'
    }
  }, /*#__PURE__*/React.createElement("li", null, "\xB7 Cada sorteio \xE9 ", /*#__PURE__*/React.createElement("b", {
    style: {
      color: 'var(--text)'
    }
  }, "independente"), ". Nenhuma escolha de n\xFAmeros muda a probabilidade \u2014 frequ\xEAncia e atraso n\xE3o preveem nada."), /*#__PURE__*/React.createElement("li", null, "\xB7 EV \u2248 ", /*#__PURE__*/React.createElement("b", {
    style: {
      color: 'var(--cost)'
    }
  }, "\u221257%"), ": no longo prazo cada R$ volta ~R$0,43. Nenhuma estrat\xE9gia inverte isso."), /*#__PURE__*/React.createElement("li", null, "\xB7 \u201CMaximizar acertos\u201D \u2260 \u201Cganhar dinheiro\u201D: acertar 11 (~86% no espalhamento) paga s\xF3 R$7."), /*#__PURE__*/React.createElement("li", null, "\xB7 O melhor uso disto: jogar com ", /*#__PURE__*/React.createElement("b", {
    style: {
      color: 'var(--text)'
    }
  }, "teto"), ", como entretenimento \u2014 decidindo com n\xFAmero na m\xE3o.")))), /*#__PURE__*/React.createElement("div", {
    className: "foot"
  }, "Otimizador Lotof\xE1cil \xB7 dados reais at\xE9 concurso ", lastC, " \xB7 fechamento = covering design (Bluskov/Howard)", /*#__PURE__*/React.createElement("br", null), "Loteria tem expectativa negativa. Jogue por entretenimento, com limite. Ajuda: Jogadores An\xF4nimos."));
}
function Chart({
  series
}) {
  if (!series || !series.length) return null;
  const W = 900,
    H = 240,
    pad = 44;
  const maxY = Math.max(series[series.length - 1].cost, series[series.length - 1].ret, 1);
  const x = i => pad + i / (series.length - 1) * (W - pad * 1.3);
  const y = v => H - pad - v / maxY * (H - pad * 1.6);
  const path = (k, c) => {
    let d = '';
    series.forEach((s, i) => {
      d += (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(s[k]).toFixed(1) + ' ';
    });
    return /*#__PURE__*/React.createElement("path", {
      d: d,
      fill: "none",
      stroke: c,
      strokeWidth: "2"
    });
  };
  return /*#__PURE__*/React.createElement("svg", {
    viewBox: `0 0 ${W} ${H}`,
    style: {
      width: '100%',
      height: 'auto'
    }
  }, [0, .25, .5, .75, 1].map((t, i) => {
    const v = t * maxY;
    return /*#__PURE__*/React.createElement("g", {
      key: i
    }, /*#__PURE__*/React.createElement("line", {
      x1: pad,
      x2: W - 10,
      y1: y(v),
      y2: y(v),
      stroke: "#322F47"
    }), /*#__PURE__*/React.createElement("text", {
      x: 6,
      y: y(v) + 4,
      fill: "#6B6781",
      fontSize: "10"
    }, (v / 1000).toFixed(0) + 'k'));
  }), path('cost', '#FB7185'), path('ret', '#34D399'), /*#__PURE__*/React.createElement("text", {
    x: W - 12,
    y: y(series[series.length - 1].cost) - 6,
    fill: "#FB7185",
    fontSize: "10",
    textAnchor: "end"
  }, "custo"), /*#__PURE__*/React.createElement("text", {
    x: W - 12,
    y: y(series[series.length - 1].ret) + 14,
    fill: "#34D399",
    fontSize: "10",
    textAnchor: "end"
  }, "retorno"));
}
ReactDOM.createRoot(document.getElementById('root')).render( /*#__PURE__*/React.createElement(App, null));
