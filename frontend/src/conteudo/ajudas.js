// Textos dos pop-ups de ajuda. Cada tópico: título, resumo de uma frase e blocos curtos
// respondendo "o que é", "como funciona", "o que você precisa informar" e "o que esperar".

export const AJUDAS = {
  lotofacil: {
    passos: 'lotofacil', // oferece "Mostrar o passo a passo na tela" (PrimeirosPassos)
    titulo: 'Como montar jogos da Lotofácil',
    resumo: 'Você informa quanto quer gastar e o sistema devolve os jogos de 15 dezenas mais bem distribuídos para esse valor.',
    blocos: [
      {
        titulo: 'Passo a passo',
        itens: [
          'Diga quanto quer gastar (já vem R$ 35, que pagam 10 jogos). Não precisa escolher nenhuma dezena.',
          'Escolha como quer jogar, ou deixe em Espalhar.',
          'Toque no botão Gerar. Os jogos aparecem na tela Jogos, prontos para copiar, baixar ou imprimir.',
        ],
      },
      {
        titulo: 'Os três jeitos de jogar',
        itens: [
          'Espalhar: jogos o mais diferentes possível entre si. É a opção padrão e a que dá mais chance de algum jogo premiar.',
          'Fechamento: jogos montados para garantir um mínimo de pontos, desde que as dezenas sorteadas caiam no grupo que você escolheu.',
          'Pontuar sempre: um conjunto fixo de jogos que faz pelo menos 11 pontos em qualquer sorteio. Custa mais do que o prêmio garantido.',
        ],
      },
      { titulo: 'Termos técnicos', texto: 'Em outros sites, o grupo de dezenas é chamado de "pool", o teste no histórico de "backtest" e o jeito Espalhar de "espalhamento" ou "cobertura".' },
      { titulo: 'O que esperar', texto: 'Nenhuma estratégia muda a probabilidade do sorteio. O sistema só organiza melhor o dinheiro que você decidiu apostar.' },
    ],
  },
  pool: {
    titulo: 'Grupo de dezenas',
    resumo: 'É o grupo de dezenas de onde todos os jogos são montados. Dezena fora do grupo não aparece em jogo nenhum. Em outros sites ele é chamado de "pool".',
    blocos: [
      { titulo: 'Quantas dezenas selecionar', texto: 'De 15 a 25. Com 25 (todas) os jogos ficam o mais espalhados possível. Com menos, os jogos se concentram: se o sorteio cair dentro do grupo você pontua mais, se cair fora pontua menos.' },
      {
        titulo: 'Formas de escolher',
        itens: [
          'Mais sorteadas: as que mais saíram no período.',
          'Equilibrado: mistura ímpares e pares na proporção usual.',
          'Ao acaso: sorteio neutro.',
          'Eu escolho: você toca nas dezenas que quer.',
        ],
      },
      { titulo: 'Atenção', texto: 'Um grupo de 15 dezenas só permite 1 jogo. Para gerar vários jogos diferentes, use 16 ou mais.' },
    ],
  },
  fixas: {
    titulo: 'Dezenas fixas',
    resumo: 'São dezenas que aparecem em todos os jogos gerados.',
    blocos: [
      { titulo: 'Quantas escolher', texto: 'De 0 a 5. É opcional.' },
      { titulo: 'Como funciona', texto: 'Cada fixa ocupa uma das 15 posições de todos os jogos; o restante é distribuído entre as outras dezenas do grupo.' },
      { titulo: 'O que esperar', texto: 'Se as fixas saírem, todos os jogos partem com esses acertos. Se não saírem, todos perdem juntos. Não aumenta a chance: concentra o risco.' },
    ],
  },
  orcamento: {
    titulo: 'Orçamento e quantidade de jogos',
    resumo: 'Define quantos jogos serão gerados.',
    blocos: [
      { titulo: 'Duas formas de informar', itens: ['Por orçamento: você digita o valor e o sistema calcula quantos jogos de R$ 3,50 cabem.', 'Por quantidade: você digita o número de jogos direto.'] },
      { titulo: 'O valor é por concurso', texto: 'Se repetir os mesmos jogos em vários concursos, o gasto se multiplica.' },
    ],
  },
  espalhar: {
    titulo: 'Espalhar: mais chance de premiar',
    resumo: 'Monta jogos que se repetem o mínimo possível entre si, para cobrir o maior número de resultados diferentes.',
    blocos: [
      { titulo: 'Como funciona', texto: 'Dois jogos muito parecidos premiam nos mesmos sorteios, o que é pagar duas vezes pela mesma chance. O sistema mede esse desperdício e escolhe os jogos que menos se sobrepõem.' },
      { titulo: 'O que você precisa informar', texto: 'Só o orçamento. Funciona melhor com as 25 dezenas no grupo.' },
      { titulo: 'O que esperar', texto: 'A maior chance de pelo menos um jogo fazer 11, 12, 13 ou 14 pontos com o valor apostado. É a opção recomendada para a maioria dos casos.' },
      { titulo: 'Termo técnico', texto: 'Em textos sobre loteria, isso se chama "espalhamento" ou "cobertura".' },
    ],
  },
  fechamento: {
    titulo: 'Fechamento: garantia dentro de um grupo',
    resumo: 'Monta jogos que garantem um mínimo de pontos, com uma condição: as dezenas sorteadas precisam cair dentro do grupo que você escolheu.',
    blocos: [
      { titulo: 'Exemplo', texto: '"13 se acertar 15 das 18": você escolhe 18 dezenas. Se as 15 sorteadas estiverem entre elas, pelo menos um dos seus jogos faz 13 pontos ou mais.' },
      { titulo: 'Quantas dezenas selecionar', texto: 'De 16 a 22 costuma funcionar bem. Quanto maior o grupo, mais jogos são necessários para fechar a garantia; com 25 dezenas, a garantia quase nunca fecha em orçamentos comuns.' },
      { titulo: 'Qual garantia escolher', texto: 'Deixe em "Automática" (em Opções avançadas): o sistema testa as garantias possíveis e fica com a melhor que o seu número de jogos consegue fechar.' },
      { titulo: 'O que esperar', texto: 'A garantia só vale quando a condição acontece, e a tela Jogos mostra a chance disso. Fora da condição, o fechamento costuma premiar menos que os jogos espalhados.' },
    ],
  },
  historico: {
    titulo: 'Como teriam ido no passado',
    resumo: 'Mostra como esses mesmos jogos teriam se saído se fossem repetidos em todos os concursos já realizados.',
    blocos: [
      { titulo: 'Como ler', texto: 'A porcentagem é a parcela dos concursos em que pelo menos um dos seus jogos atingiu aquela pontuação.' },
      { titulo: 'O que esperar', texto: 'É uma leitura do passado. Não indica o que vai acontecer no próximo sorteio.' },
    ],
  },
  matriz: {
    titulo: 'Matriz de garantia',
    resumo: 'É a prova do fechamento: para cada situação possível, a pior pontuação que o seu conjunto de jogos pode fazer.',
    blocos: [
      { titulo: 'Como ler', texto: 'Cada linha é "saíram tantas dezenas do seu grupo". "Garante" é o mínimo de pontos do seu melhor jogo nessa situação, e "Chance de acontecer" é a frequência com que essa situação aparece nos sorteios.' },
      { titulo: 'O asterisco', texto: 'Indica que a linha foi conferida por amostragem, porque há combinações demais para testar todas.' },
    ],
  },
  backtest: {
    titulo: 'Teste no histórico',
    resumo: 'Simula apostar os seus jogos em todos os concursos do período e compara com a mesma quantidade de jogos sorteados ao acaso. Em inglês, "backtest".',
    blocos: [
      { titulo: 'Como ler', texto: 'Gasto, retorno e resultado somam todos os concursos. "De cada R$ 1 apostado, voltaram R$ 0,45" quer dizer que, a cada real, 45 centavos voltaram em prêmios.' },
      { titulo: 'Prêmios reais e estimados', texto: 'Quando a base tem o valor pago em cada concurso, o teste usa o prêmio real. Nos concursos sem esse dado, usa os valores médios de 14 e 15 pontos que estão em Opções avançadas.' },
      { titulo: 'O que esperar', texto: 'Os dois lados tendem a perder perto de metade do valor apostado: a loteria devolve em prêmios bem menos do que arrecada. A diferença entre os seus jogos e os aleatórios costuma ser pequena.' },
    ],
  },
  maisSorteadas: {
    titulo: 'As 15 dezenas que mais saíram',
    resumo: 'O sistema conta quantas vezes cada dezena saiu no período e mostra as 15 primeiras, em ordem crescente.',
    blocos: [
      { titulo: 'Para que serve', texto: 'Você pode copiar essas 15 dezenas como um jogo pronto ou usá-las como grupo base para gerar outros jogos.' },
      { titulo: 'O que esperar', texto: 'Toda dezena sai em cerca de 60% dos concursos. A diferença entre a que mais saiu e a que menos saiu é pequena e não prevê o próximo sorteio.' },
    ],
  },
  repetidas: {
    titulo: 'Combinações que se repetiram',
    resumo: 'Grupos de 13, 14 ou 15 dezenas que saíram juntos em mais de um concurso.',
    blocos: [
      { titulo: 'Como é calculado', texto: 'Cada sorteio contém 1 grupo de 15 dezenas, 15 grupos de 14 e 105 grupos de 13. O sistema conta em quantos concursos cada grupo apareceu e lista os que apareceram duas vezes ou mais.' },
      { titulo: 'Como ler', texto: '"3× juntas" significa que aquelas dezenas saíram todas no mesmo sorteio em 3 concursos, listados ao lado.' },
      { titulo: 'O que esperar', texto: 'Com milhares de concursos, repetições de 13 e 14 dezenas acontecem por acaso. Elas não tornam o grupo mais provável no futuro.' },
    ],
  },
  sugestoesFixas: {
    titulo: 'Sugestões de fixas',
    resumo: 'Quatro formas de escolher as fixas a partir do histórico, cada uma com a taxa em que saíram juntas no passado.',
    blocos: [
      { titulo: 'Como usar', texto: 'Escolha quantas fixas quer (1 a 5) e toque em "Travar esta". As dezenas viram fixas e você volta para a tela de montagem.' },
      { titulo: 'O que esperar', texto: 'A opção "Aleatória" existe como comparação. Se as outras não forem melhores que ela em sorteios futuros, a análise não trouxe vantagem.' },
    ],
  },
  base: {
    titulo: 'Base de concursos',
    resumo: 'É o histórico de resultados usado nas estatísticas e nas simulações.',
    blocos: [
      { titulo: 'Adicionar um sorteio', texto: 'Digite as 15 dezenas do resultado e toque em Adicionar. O número do concurso é preenchido sozinho se você deixar em branco.' },
      { titulo: 'Importante', texto: 'O que você adicionar aqui vale só enquanto a página estiver aberta. A base permanente é atualizada no servidor.' },
    ],
  },
  megasena: {
    passos: 'megasena',
    titulo: 'Como funciona o bolão da Mega-Sena',
    resumo: 'O grupo informa as dezenas de cada pessoa e o valor de cada um; o sistema transforma o valor total em jogos diferentes.',
    blocos: [
      {
        titulo: 'Passo a passo',
        itens: [
          'Informe quantas pessoas participam e quanto cada uma contribui.',
          'Preencha as 6 dezenas de cada pessoa (de 1 a 60), digitando, marcando na cartela ou colando uma lista. Para só experimentar, toque em "Preencher exemplo".',
          'Toque em Gerar. Os jogos aparecem na tela Jogos.',
        ],
      },
      { titulo: 'O que o sistema faz', texto: 'Calcula quantos jogos de 6 dezenas o valor paga e monta todos eles sem repetir nenhum, usando só as dezenas que alguém escolheu.' },
      { titulo: 'Dezenas repetidas', texto: 'Quanto mais pessoas escolheram uma dezena, em mais jogos ela aparece. No peso "Forte", as mais votadas entram em todos ou quase todos os jogos.' },
    ],
  },
  bolaoValor: {
    titulo: 'Participantes e valor',
    resumo: 'O orçamento do bolão é o número de participantes vezes o valor de cada um.',
    blocos: [
      { titulo: 'Quantos jogos dá', texto: 'O total é dividido pelo preço do jogo simples de 6 dezenas. R$ 300 com jogo a R$ 6 pagam 50 jogos.' },
      { titulo: 'Sobra', texto: 'O que não completa um jogo aparece como sobra, para o grupo decidir o que fazer.' },
      { titulo: 'Preço do jogo', texto: 'Vem preenchido com o preço do jogo simples. Se a Caixa reajustar, corrija o campo antes de gerar.' },
    ],
  },
  bolaoDezenas: {
    titulo: 'Dezenas de cada pessoa',
    resumo: 'Cada participante informa exatamente 6 dezenas diferentes, de 1 a 60.',
    blocos: [
      { titulo: 'Três formas de preencher', itens: ['Digitar os números separados por espaço.', 'Tocar em "Marcar" e escolher na cartela.', 'Colar uma lista pronta, com uma pessoa por linha.'] },
      { titulo: 'Sortear', texto: 'Preenche 6 dezenas ao acaso para quem não quer escolher.' },
      { titulo: 'Borda verde', texto: 'Indica que as 6 dezenas daquela pessoa estão completas e válidas.' },
    ],
  },
  bolaoPeso: {
    titulo: 'Peso das dezenas repetidas',
    resumo: 'Controla o quanto uma dezena escolhida por várias pessoas domina os jogos.',
    blocos: [
      { titulo: 'Os três níveis', itens: ['Leve: presença proporcional ao número de pessoas que escolheram.', 'Média: as repetidas pesam bem mais que as demais.', 'Forte: as mais votadas entram em todos ou quase todos os jogos.'] },
      { titulo: 'Limite', texto: 'No máximo 4 dezenas ficam em 100% dos jogos. Com mais que isso, os jogos seriam quase iguais.' },
      { titulo: 'Jogo original', texto: 'Marque a opção para que as 6 dezenas de cada pessoa também entrem como um jogo, exatamente como ela escolheu.' },
      { titulo: 'O que esperar', texto: 'A chance de sena depende só da quantidade de jogos. Concentrar nas repetidas deixa os jogos parecidos e reduz a chance de quina e quadra.' },
    ],
  },
  bolaoChances: {
    titulo: 'Chance do bolão',
    resumo: 'A chance de pelo menos um jogo do bolão fazer sena, quina ou quadra em um concurso.',
    blocos: [
      { titulo: 'Como é calculada', texto: 'O sistema marca, entre os 50.063.860 resultados possíveis, todos os que premiariam algum jogo do bolão, e conta. Não é estimativa.' },
      { titulo: 'Como ler', texto: '"1 em 85" significa que, em média, o bolão faria aquela pontuação uma vez a cada 85 concursos.' },
    ],
  },

  premios: {
    titulo: 'Prêmios de 14 e 15 pontos',
    resumo: 'Valores usados para calcular quanto teria voltado no teste no histórico.',
    blocos: [
      { titulo: 'Por que informar', texto: 'Os prêmios de 11, 12 e 13 pontos são fixos (R$ 7, R$ 14 e R$ 35). Os de 14 e 15 variam a cada concurso, então o teste usa um valor médio quando não tem o valor real.' },
      { titulo: 'O que colocar', texto: 'Deixe como está se não souber. Os valores padrão são médias recentes.' },
    ],
  },
  pontuarSempre: {
    titulo: 'Pontuar sempre',
    resumo: 'Um conjunto fixo de jogos montado para que, em qualquer sorteio, pelo menos um deles faça 11 pontos.',
    blocos: [
      { titulo: 'Como funciona', texto: 'O conjunto foi conferido contra todos os 3.268.760 resultados possíveis da Lotofácil: não existe sorteio em que nenhum jogo faça 11 pontos ou mais.' },
      { titulo: 'O que você informa', texto: 'Nada obrigatório. O número de jogos e o custo são fixos. Se quiser, marque dezenas preferidas: elas aparecem mais vezes, e a garantia continua a mesma.' },
      { titulo: 'O que esperar', texto: 'Você sempre ganha pelo menos R$ 7, mas o conjunto custa bem mais que isso. É um jeito de nunca sair de mãos vazias, não de lucrar.' },
      { titulo: 'Termo técnico', texto: 'Na matemática, isso é um "código de cobertura" que garante 11 acertos.' },
    ],
  },
  objetivo: {
    titulo: 'Premiar mais vezes ou buscar prêmios maiores',
    resumo: 'Muda o critério usado para escolher entre jogos que têm a mesma chance de ganhar.',
    blocos: [
      {
        titulo: 'As duas opções',
        itens: [
          'Premiar mais vezes: prioriza jogos diferentes entre si, para que algum faça 11 pontos ou mais no maior número de concursos.',
          'Buscar prêmios maiores: prioriza jogos que pouca gente faz. A chance de ganhar é a mesma, mas, se sair 14 ou 15, você divide o prêmio com menos pessoas.',
        ],
      },
      { titulo: 'O que esperar', texto: 'Nenhuma das duas muda a chance de cada jogo. Elas só mudam o tipo de resultado que você prefere.' },
    ],
  },
  disputados: {
    titulo: 'Jogos muito disputados',
    resumo: 'Alguns jogos são feitos por muita gente: datas de aniversário, sequências, desenhos na cartela. Se um deles ganhar, o prêmio é dividido entre muitos.',
    blocos: [
      { titulo: 'A etiqueta', itens: ['Pouco disputado: poucos apostadores costumam fazer um jogo assim.', 'Comum: perto da média.', 'Muito disputado: parecido com os jogos mais feitos.'] },
      { titulo: 'Evitar jogos que muita gente faz', texto: 'Com a chave ligada, o sistema troca jogos muito parecidos com os populares por outros com a mesma chance. A chance de ganhar não muda; muda com quantas pessoas você dividiria o prêmio.' },
      { titulo: 'De onde vem a nota', texto: 'É uma estimativa de 0 a 100 baseada em padrões conhecidos dos apostadores, não em dados de apostas da Caixa.' },
    ],
  },
  retornoMedio: {
    titulo: 'Retorno médio',
    resumo: 'Quanto volta em prêmios, em média, de cada real apostado, se você jogasse estes jogos por muitos e muitos concursos.',
    blocos: [
      { titulo: 'Como ler', texto: '"R$ 0,45 a cada R$ 1" significa que, no longo prazo, de cada real apostado voltariam 45 centavos. Os outros 55 ficam com a loteria (impostos, repasses e custos).' },
      { titulo: 'O que esperar', texto: 'Fica abaixo de R$ 1 para qualquer combinação de jogos. Nenhuma estratégia faz a loteria dar lucro em média.' },
    ],
  },
  evidencias: {
    titulo: 'Dá para prever o resultado?',
    resumo: 'Testamos, no histórico inteiro, regras populares de escolha de dezenas, sempre usando só os concursos anteriores a cada sorteio.',
    blocos: [
      { titulo: 'Como é o teste', texto: 'Para cada concurso, cada regra monta um jogo olhando apenas o passado e conta quantos pontos teria feito. Por puro acaso, um jogo faz em média 9 pontos.' },
      { titulo: 'Como ler', texto: 'Se uma regra prevê alguma coisa, a média dela fica claramente acima de 9. "Igual ao acaso" quer dizer que a diferença é do tamanho que o acaso produz sozinho.' },
      { titulo: 'As dezenas saem por igual?', texto: 'Também comparamos quantas vezes cada dezena saiu com o esperado de um sorteio honesto (teste qui-quadrado). Diferenças pequenas entre as dezenas são normais.' },
      { titulo: 'Termos técnicos', texto: 'O "z" mede a distância da média da regra até 9 em unidades de acaso. Só valores acima de cerca de 2,7 seriam um sinal real depois de testar várias regras ao mesmo tempo.' },
    ],
  },
  acumulado: {
    titulo: 'Vale mais a pena hoje?',
    resumo: 'Quando o prêmio acumula, cada jogo passa a valer mais em média. Esta conta mostra quanto volta, em média, de cada real.',
    blocos: [
      { titulo: 'O que você informa', texto: 'O prêmio estimado do próximo concurso, que a Caixa divulga no site e nas lotéricas.' },
      { titulo: 'Como ler', texto: '"R$ 0,60 a cada R$ 1" quer dizer que, em média, voltam 60 centavos de cada real apostado. O ponto de equilíbrio é o prêmio a partir do qual voltaria R$ 1.' },
      { titulo: 'O que esperar', texto: 'É uma estimativa: com prêmio alto, mais gente joga e o prêmio pode ser dividido. Mesmo acima do ponto de equilíbrio, a chance de sena continua 1 em 50 milhões por jogo.' },
    ],
  },
  bolaoDisputa: {
    titulo: 'Jogos muito disputados',
    resumo: 'Na Mega-Sena, muita gente joga datas (dezenas até 31) e sequências. Se um desses jogos ganhar, o prêmio é dividido entre muitos.',
    blocos: [
      { titulo: 'A etiqueta', itens: ['Pouco disputado: poucos apostadores costumam fazer um jogo assim.', 'Comum: perto da média.', 'Muito disputado: parecido com os jogos mais feitos.'] },
      { titulo: 'O que esperar', texto: 'A chance de ganhar é a mesma. A etiqueta só indica se, ganhando, o prêmio tende a ser dividido com mais ou menos gente.' },
    ],
  },
};
