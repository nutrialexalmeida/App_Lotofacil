// Leitura de um arquivo de resultados da Lotofácil (txt, csv, tsv ou tabela em markdown).
//
// Sem cabeçalho de rateio: cada linha aproveitada tem exatamente 16 números — o concurso
// seguido das 15 dezenas (o formato que o importador sempre aceitou).
//
// Com cabeçalho de rateio: se uma linha de cabeçalho tiver colunas como "Rateio 15 acertos" e
// "Rateio 14 acertos" (o formato da planilha da Caixa), as linhas seguintes são lidas pelas
// colunas: "Concurso", as 15 dezenas ("Bola1".."Bola15", "Dezena 1"..., ou, sem esses nomes,
// as colunas restantes que tiverem números de 1 a 25) e os dois rateios. Nada é inventado: sem
// cabeçalho de rateio, nenhum prêmio é lido.

const SEPARADORES = ['|', '\t', ';', ','];

const normalizar = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

function separador(cabecalho) {
  return SEPARADORES.find((s) => cabecalho.split(s).length >= 4) ?? null;
}

/** Divide a linha pelo separador, respeitando campos entre aspas ("1.234,56" num CSV com vírgulas). */
function celulas(linha, sep) {
  const partes = [];
  let atual = '';
  let aspas = false;
  for (const ch of linha) {
    if (ch === '"') aspas = !aspas;
    else if (ch === sep && !aspas) {
      partes.push(atual);
      atual = '';
    } else atual += ch;
  }
  partes.push(atual);
  const limpas = partes.map((p) => p.trim());
  if (sep === '|') return limpas.slice(linha.trim().startsWith('|') ? 1 : 0, linha.trim().endsWith('|') ? -1 : undefined);
  return limpas;
}

/** Valor em reais escrito como "R$ 1.234.567,89", "1234567.89", "1.234,5" ou "0". */
export function lerValor(texto) {
  let t = String(texto ?? '').replace(/R\$|\s/g, '');
  if (!t || !/^[\d.,]+$/.test(t)) return null;
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  const v = Number(t);
  return Number.isFinite(v) ? v : null;
}

/** Devolve { linhas: [{ concurso, dezenas, rateio? }], comRateio }. `rateio` = [prêmio 15, prêmio 14]. */
export function lerArquivoDeResultados(texto) {
  const todas = texto.split(/\r?\n/);
  let cab = -1;
  let sep = null;
  let col = null;
  for (let i = 0; i < todas.length && cab < 0; i++) {
    const n = normalizar(todas[i]);
    if (!/rateio\s*15/.test(n) || !/rateio\s*14/.test(n)) continue;
    sep = separador(todas[i]);
    if (!sep) continue;
    const nomes = celulas(todas[i], sep).map(normalizar);
    const achar = (re) => nomes.findIndex((x) => re.test(x));
    const concurso = achar(/^concurso$/);
    const r15 = achar(/rateio\s*15/);
    const r14 = achar(/rateio\s*14/);
    const bolas = nomes.map((x, k) => (/^(bola|dezena)s?\s*\d+$/.test(x) ? k : -1)).filter((k) => k >= 0);
    if (concurso < 0) continue;
    col = { concurso, r15, r14, bolas, total: nomes.length };
    cab = i;
  }

  const linhas = [];
  if (cab < 0) {
    for (const linha of todas) {
      const nums = (linha.match(/\d+/g) || []).map(Number);
      if (nums.length !== 16) continue; // cabeçalhos, separadores e texto livre
      linhas.push({ concurso: nums[0], dezenas: nums.slice(1) });
    }
    return { linhas, comRateio: false };
  }

  for (const linha of todas.slice(cab + 1)) {
    if (!linha.trim()) continue;
    const c = celulas(linha, sep);
    if (c.length < col.total - 1) continue; // separadores de tabela, rodapés
    const concurso = Number(c[col.concurso]);
    if (!Number.isInteger(concurso) || concurso <= 0) continue;
    let dezenas;
    if (col.bolas.length === 15) dezenas = col.bolas.map((k) => Number(c[k]));
    else {
      const ignorar = new Set([col.concurso, col.r15, col.r14]);
      dezenas = c.filter((v, k) => !ignorar.has(k) && /^\d{1,2}$/.test(v)).map(Number).filter((n) => n >= 1 && n <= 25);
    }
    if (dezenas.length !== 15) continue;
    const p15 = lerValor(c[col.r15]);
    const p14 = lerValor(c[col.r14]);
    linhas.push({ concurso, dezenas, ...(p15 != null && p14 != null ? { rateio: [p15, p14] } : {}) });
  }
  return { linhas, comRateio: true };
}
