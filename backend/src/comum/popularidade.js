// Popularidade: nota de 0 a 100 de quão disputado um jogo TENDE a ser, isto é, com quanta
// gente o prêmio provavelmente seria dividido se ele ganhasse.
//
// IMPORTANTE: não existem dados públicos de quais combinações as pessoas apostam. A nota é
// uma heurística montada a partir de padrões que estudos de outras loterias e a experiência
// com bolões apontam como muito escolhidos (datas, desenhos no volante, sequências). Ela não
// muda a chance de ganhar — todo jogo tem a mesma chance — só a divisão do prêmio. Os pesos
// abaixo são escolhas razoáveis, não medidas; trate a nota como indicação, não como número exato.
//
// Cada critério vira uma pontuação de 0 a 1 que só sobe quando o jogo foge do que um jogo
// sorteado ao acaso costuma ter. A nota é a soma ponderada (pesos somam 100), arredondada.
//
// Mega-Sena (6 dezenas de 1 a 60; volante de 6 linhas × 10 colunas: 1–10, 11–20, ...):
//   datas (40)        proporção de dezenas <= 31 acima do esperado ao acaso (31/60);
//   meses (10)        proporção de dezenas <= 12 acima do esperado (12/60);
//   consecutivos (12) pares de dezenas vizinhas (3 ou mais pares = pontuação máxima);
//   progressão (12)   maior progressão aritmética contida no jogo (3 termos já contam; 6 = máximo);
//   volante (10)      maior quantidade de dezenas na mesma linha, coluna ou diagonal do volante;
//   múltiplos (8)     proporção de múltiplos de 5 (10, 20... contam em dobro) acima do esperado;
//   soma baixa (8)    soma das dezenas abaixo de 150 (média ao acaso: 183), consequência de datas.
//   Desenho óbvio: 6 dezenas em progressão, na mesma linha/coluna/diagonal ou todas seguidas
//   valem no mínimo 80, mesmo sem datas (ex.: 10-20-30-40-50-60); 4 ou 5 valem proporcionalmente.
//
// Lotofácil (15 dezenas de 1 a 25; volante 5 × 5: 1–5, 6–10, ...):
//   linhas/colunas (30)  linhas ou colunas completas do volante (ao acaso: ~0,57 por jogo);
//   sequência (25)       maior bloco de dezenas consecutivas acima de 5 (10 ou mais = máximo);
//   simetria (25)        quanto o desenho no volante é espelhado (vertical, horizontal,
//                        diagonal ou giro de 180°); ao acaso, ~52% das casas batem com o espelho;
//   "1 a 15" (20)        quantas das dezenas de 1 a 15 o jogo tem, acima de 11.

const limitar = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

function maiorProgressao(ordenadas) {
  const s = new Set(ordenadas);
  let maior = Math.min(ordenadas.length, 2);
  for (let i = 0; i < ordenadas.length; i++)
    for (let j = i + 1; j < ordenadas.length; j++) {
      const passo = ordenadas[j] - ordenadas[i];
      let n = 2;
      for (let v = ordenadas[j] + passo; s.has(v); v += passo) n++;
      if (n > maior) maior = n;
    }
  return maior;
}

function notaMega(dz) {
  const d = [...dz].sort((a, b) => a - b);
  const n = d.length;
  const datas = limitar((d.filter((x) => x <= 31).length / n - 31 / 60) / (1 - 31 / 60));
  const meses = limitar((d.filter((x) => x <= 12).length / n - 12 / 60) / (1 - 12 / 60));
  let pares = 0;
  for (let i = 1; i < n; i++) if (d[i] === d[i - 1] + 1) pares++;
  const consecutivos = limitar(pares / 3);
  const progressao = limitar((maiorProgressao(d) - 2) / 4);
  const linha = new Map();
  const coluna = new Map();
  const diag1 = new Map();
  const diag2 = new Map();
  const somar = (mapa, k) => mapa.set(k, (mapa.get(k) || 0) + 1);
  for (const x of d) {
    const l = Math.floor((x - 1) / 10);
    const c = (x - 1) % 10;
    somar(linha, l);
    somar(coluna, c);
    somar(diag1, l - c);
    somar(diag2, l + c);
  }
  const alinhadas = Math.max(...[linha, coluna, diag1, diag2].flatMap((m) => [...m.values()]));
  const volante = limitar((alinhadas - 2) / 4);
  let mult = 0;
  for (const x of d) if (x % 5 === 0) mult += x % 10 === 0 ? 2 : 1;
  const multiplos = limitar((mult / n - 0.3) / 0.7); // ao acaso: 6/60 + 2·6/60 = 0,3 por dezena
  const soma = d.reduce((a, b) => a + b, 0);
  const somaBaixa = limitar((150 - soma) / (150 - 21));
  const soma100 = 40 * datas + 10 * meses + 12 * consecutivos + 12 * progressao + 10 * volante + 8 * multiplos + 8 * somaBaixa;
  // Desenho óbvio (6 em progressão, 6 na mesma linha/coluna/diagonal, 6 seguidas) já basta
  // para o jogo ser muito disputado, mesmo sem datas: vale no mínimo 80 nesses casos.
  const forte = Math.max(limitar((maiorProgressao(d) - 3) / 3), limitar((alinhadas - 3) / 3), limitar((pares - 2) / 3));
  return Math.max(soma100, 80 * forte);
}

function notaLotofacil(dz) {
  const marcado = new Array(25).fill(false);
  for (const x of dz) marcado[x - 1] = true;
  const casa = (l, c) => marcado[l * 5 + c];
  let completas = 0;
  for (let i = 0; i < 5; i++) {
    let linha = true;
    let coluna = true;
    for (let j = 0; j < 5; j++) {
      if (!casa(i, j)) linha = false;
      if (!casa(j, i)) coluna = false;
    }
    completas += linha + coluna;
  }
  const linhas = limitar(completas / 3);
  let bloco = 0;
  let atual = 0;
  for (let x = 0; x < 25; x++) {
    atual = marcado[x] ? atual + 1 : 0;
    if (atual > bloco) bloco = atual;
  }
  const sequencia = limitar((bloco - 5) / 5);
  const espelhos = [
    (l, c) => casa(l, 4 - c),
    (l, c) => casa(4 - l, c),
    (l, c) => casa(c, l),
    (l, c) => casa(4 - c, 4 - l),
    (l, c) => casa(4 - l, 4 - c),
  ];
  let melhor = 0;
  for (const espelho of espelhos) {
    let iguais = 0;
    for (let l = 0; l < 5; l++) for (let c = 0; c < 5; c++) if (casa(l, c) === espelho(l, c)) iguais++;
    if (iguais > melhor) melhor = iguais;
  }
  const simetria = limitar((melhor / 25 - 0.72) / 0.28); // 18 de 25 casas ou menos = 0
  const baixas = dz.filter((x) => x <= 15).length;
  const umA15 = limitar((baixas - 11) / 4);
  return 30 * linhas + 25 * sequencia + 25 * simetria + 20 * umA15;
}

/** Nota de 0 a 100: quanto maior, mais gente tende a ter escolhido o mesmo jogo. */
export function notaPopularidade(dezenas, loteria) {
  const bruta = loteria === 'megasena' ? notaMega(dezenas) : notaLotofacil(dezenas);
  return Math.round(Math.min(100, Math.max(0, bruta)));
}

export function rotulo(nota) {
  if (nota < 34) return 'pouco disputado';
  if (nota <= 66) return 'comum';
  return 'muito disputado';
}

export const media = (notas) => (notas.length ? Math.round((notas.reduce((a, b) => a + b, 0) / notas.length) * 10) / 10 : 0);
