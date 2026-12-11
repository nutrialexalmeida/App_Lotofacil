// Textos dos pop-ups de ajuda. Cada tópico: título, resumo de uma frase e blocos curtos.
// Os tópicos dos cartões (tipos e subtipos de jogo) seguem sempre a mesma ordem: o que é,
// quando usar, como fazer (passo a passo numerado), quantas dezenas escolher e um exemplo.
// Termos técnicos (pool, backtest, espalhamento) aparecem só aqui, nunca nos rótulos da tela.

import { FECHAMENTOS, fraseFechamento, lerAlvo, nomeFechamento } from '../lib/fechamentos.js';

const BRL = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export const AJUDAS = {
  lotofacil: {
    primeiros: 'lotofacil', // oferece "Mostrar o passo a passo na tela" (PrimeirosPassos)
    titulo: 'Como montar jogos da Lotofácil',
    resumo: 'Você escolhe um jeito de jogar, diz quanto quer gastar e recebe os jogos de 15 dezenas prontos para copiar.',
    blocos: [
      {
        titulo: 'Passo a passo',
        passos: [
          'Escolha como quer jogar: Espalhar, Fechamento ou Pontuar sempre.',
          'Escolha uma das opções dentro dele. Cada cartão diz em uma frase o que faz.',
          'Confira o valor (já vem preenchido) e toque no botão de gerar. Os jogos aparecem em "Meus jogos".',
        ],
      },
      {
        titulo: 'Os três jeitos de jogar',
        itens: [
          'Espalhar: jogos o mais diferentes possível entre si. É o que dá mais chance de algum jogo premiar.',
          'Fechamento: você escolhe um grupo de dezenas e tem garantia de pontos se as sorteadas caírem nele.',
          'Pontuar sempre: um conjunto fixo de jogos que faz pelo menos 11 pontos em qualquer sorteio. Custa mais do que o prêmio garantido.',
        ],
      },
      { titulo: 'Termos técnicos', texto: 'Em outros sites, o grupo de dezenas é chamado de "pool", o teste no histórico de "backtest" e o jeito Espalhar de "espalhamento" ou "cobertura".' },
      { titulo: 'O que esperar', texto: 'Nenhuma estratégia muda a probabilidade do sorteio. O sistema só organiza melhor o dinheiro que você decidiu apostar.' },
    ],
  },

  espalhar: {
    titulo: 'Espalhar',
    resumo: 'Muitos jogos bem diferentes entre si, para premiar mais vezes com o mesmo dinheiro.',
    blocos: [
      { titulo: 'O que é', texto: 'Dois jogos muito parecidos premiam nos mesmos sorteios: é pagar duas vezes pela mesma chance. O sistema escolhe jogos que se repetem o mínimo possível.' },
      { titulo: 'Quando usar', texto: 'Na maioria dos casos. É o jeito com mais chance de algum jogo fazer 11, 12, 13 ou 14 pontos para um valor qualquer.' },
      { titulo: 'Como fazer', passos: ['Escolha "Premiar mais vezes", "Buscar prêmios maiores" ou "Jogo rápido".', 'Diga quanto quer gastar.', 'Toque em Gerar.'] },
      { titulo: 'Quantas dezenas escolher', texto: 'Nenhuma. O sistema usa as 25 dezenas. Se quiser, dá para mudar o grupo e marcar fixas em "Opções avançadas".' },
      { titulo: 'Exemplo', texto: 'Com R$ 35 saem 10 jogos. Em cerca de 3 de cada 4 concursos, pelo menos um deles faz 11 pontos ou mais.' },
      { titulo: 'Termo técnico', texto: 'Em textos sobre loteria, isso se chama "espalhamento" ou "cobertura".' },
    ],
  },
  espalharPremiar: {
    titulo: 'Premiar mais vezes',
    resumo: 'Jogos espalhados com foco em ter algum prêmio no maior número de concursos.',
    blocos: [
      { titulo: 'O que é', texto: 'O sistema escolhe os jogos que menos se repetem entre si, para cobrir o maior número de resultados diferentes.' },
      { titulo: 'Quando usar', texto: 'Quando você prefere ganhar prêmios pequenos com frequência (11 e 12 pontos) a esperar um prêmio grande.' },
      { titulo: 'Como fazer', passos: ['Digite o valor ou toque num dos valores prontos.', 'Deixe ligada a chave "Evitar jogos que muita gente faz" (opcional).', 'Toque em Gerar.'] },
      { titulo: 'Quantas dezenas escolher', texto: 'Nenhuma. São usadas as 25.' },
      { titulo: 'Exemplo', texto: 'R$ 70 pagam 20 jogos. A tela de resultado mostra a chance de premiar em um concurso e quanto volta, em média, de cada real.' },
    ],
  },
  espalharValor: {
    titulo: 'Buscar prêmios maiores',
    resumo: 'Jogos espalhados e pouco comuns: se ganhar, divide o prêmio com menos gente.',
    blocos: [
      { titulo: 'O que é', texto: 'A chance de cada jogo é a mesma de qualquer outro. A diferença é que o sistema evita os jogos que muitos apostadores fazem (datas, sequências, desenhos na cartela).' },
      { titulo: 'Quando usar', texto: 'Quando você joga pensando nos prêmios de 14 e 15 pontos, que são divididos entre os ganhadores.' },
      { titulo: 'Como fazer', passos: ['Digite o valor ou toque num dos valores prontos.', 'Toque em Gerar.', 'Na lista de jogos, a etiqueta "pouco disputado" indica os jogos menos comuns.'] },
      { titulo: 'Quantas dezenas escolher', texto: 'Nenhuma. São usadas as 25.' },
      { titulo: 'Exemplo', texto: 'Se um jogo comum fizer 15 pontos junto com outros 9 apostadores, cada um leva um décimo do prêmio. Com um jogo pouco disputado, a divisão tende a ser menor.' },
    ],
  },
  jogoRapido: {
    titulo: 'Jogo rápido',
    resumo: 'O caminho mais curto: escolha um valor e os jogos saem na hora, sem configurar nada.',
    blocos: [
      { titulo: 'O que é', texto: 'É o Espalhar com tudo no padrão: 25 dezenas, sem fixas, evitando jogos muito comuns.' },
      { titulo: 'Quando usar', texto: 'Quando você só quer jogar e não quer pensar em opções.' },
      { titulo: 'Como fazer', passos: ['Toque num dos valores.', 'Pronto: os jogos aparecem em "Meus jogos".'] },
      { titulo: 'Quantas dezenas escolher', texto: 'Nenhuma.' },
      { titulo: 'Exemplo', texto: 'Tocar em "10 jogos por R$ 35,00" gera 10 jogos diferentes entre si.' },
    ],
  },

  fechamento: {
    titulo: 'Fechamento',
    resumo: 'Você escolhe um grupo de dezenas e o sistema monta jogos que garantem um mínimo de pontos se as sorteadas caírem dentro dele.',
    blocos: [
      { titulo: 'O que é', texto: 'Um conjunto de jogos montado para que, se a condição acontecer (por exemplo, as 15 sorteadas estarem entre as suas 18), pelo menos um jogo faça os pontos garantidos.' },
      { titulo: 'Quando usar', texto: 'Quando você tem um palpite de grupo de dezenas e quer a certeza de pontuar se ele estiver certo. Se o sorteio cair fora do grupo, costuma premiar menos que o Espalhar.' },
      { titulo: 'Como fazer', passos: ['Escolha a garantia (por exemplo, "14 se acertar 15").', 'Confira o grupo de dezenas: já vem montado com as mais sorteadas, e você pode marcar as suas.', 'Confira o valor sugerido e toque em Gerar.'] },
      { titulo: 'Quantas dezenas escolher', texto: 'De 17 a 20. Cada cartão diz o tamanho recomendado. Quanto maior o grupo, mais jogos são necessários para fechar a garantia.' },
      { titulo: 'Exemplo', texto: '"14 se acertar 15" com 18 dezenas: cerca de 24 jogos. Se as 15 sorteadas estiverem entre as suas 18, pelo menos um jogo faz 14 pontos.' },
      { titulo: 'Termo técnico', texto: 'Também chamado de "desdobramento reduzido" ou "wheel".' },
    ],
  },

  pontuarSempre: {
    titulo: 'Pontuar sempre',
    resumo: 'Um conjunto fixo de jogos montado para que, em qualquer sorteio, pelo menos um deles faça 11 pontos.',
    blocos: [
      { titulo: 'O que é', texto: 'O conjunto foi conferido contra todos os 3.268.760 resultados possíveis da Lotofácil: não existe sorteio em que nenhum jogo faça 11 pontos ou mais.' },
      { titulo: 'Quando usar', texto: 'Quando você quer nunca sair de mãos vazias. Não é um jeito de lucrar: o conjunto custa mais do que o prêmio garantido de R$ 7.' },
      { titulo: 'Como fazer', passos: ['Escolha "Dezenas sorteadas pelo sistema" ou "Escolher minhas dezenas preferidas".', 'Confira quantos jogos são e quanto custam.', 'Toque em Gerar.'] },
      { titulo: 'Quantas dezenas escolher', texto: 'Nenhuma é obrigatória. Se quiser, marque dezenas preferidas: elas aparecem mais vezes e a garantia continua a mesma.' },
      { titulo: 'Exemplo', texto: 'Com o conjunto de 48 jogos (R$ 168,00), o pior resultado possível ainda dá 11 pontos (R$ 7). Muitas vezes vêm também prêmios de 12 e 13.' },
      { titulo: 'Termo técnico', texto: 'Na matemática, isso é um "código de cobertura" que garante 11 acertos.' },
    ],
  },
  sempreSistema: {
    titulo: 'Dezenas sorteadas pelo sistema',
    resumo: 'O sistema embaralha as dezenas do conjunto garantido e entrega os jogos prontos.',
    blocos: [
      { titulo: 'O que é', texto: 'A garantia não depende de quais dezenas são quais. O sistema troca as dezenas de lugar ao acaso, então cada vez saem jogos diferentes, sempre com a mesma garantia.' },
      { titulo: 'Quando usar', texto: 'Quando você não tem dezenas preferidas.' },
      { titulo: 'Como fazer', passos: ['Confira quantos jogos são e o custo.', 'Toque em Gerar.'] },
      { titulo: 'Quantas dezenas escolher', texto: 'Nenhuma.' },
      { titulo: 'Exemplo', texto: 'Gerar duas vezes dá dois conjuntos diferentes, os dois com 11 pontos garantidos.' },
    ],
  },
  semprePreferidas: {
    titulo: 'Escolher minhas dezenas preferidas',
    resumo: 'Você marca as dezenas de que gosta e elas aparecem em mais jogos do conjunto.',
    blocos: [
      { titulo: 'O que é', texto: 'O sistema arruma o conjunto garantido para que as suas dezenas fiquem nas posições que mais se repetem. A garantia de 11 pontos continua a mesma.' },
      { titulo: 'Quando usar', texto: 'Quando você tem números de confiança e quer vê-los na maioria dos jogos.' },
      { titulo: 'Como fazer', passos: ['Toque nas dezenas preferidas na cartela.', 'Toque em Gerar.'] },
      { titulo: 'Quantas dezenas escolher', texto: 'De 1 a 10 costuma funcionar bem. Com mais que isso, quase todas viram "preferidas" e o efeito some.' },
      { titulo: 'Exemplo', texto: 'Marcando 05, 10 e 20, essas três aparecem em muitos dos jogos, e qualquer sorteio continua garantindo 11 pontos.' },
    ],
  },

  numeros: {
    titulo: 'Números',
    resumo: 'Consulta ao histórico: as dezenas que mais saíram, as combinações que se repetiram e se dá para prever o próximo sorteio.',
    blocos: [
      { titulo: 'O que é', texto: 'Contagens feitas sobre todos os concursos da base, com a opção de olhar só os últimos 5 anos.' },
      { titulo: 'Quando usar', texto: 'Para tirar a curiosidade ou montar um grupo de dezenas a partir do histórico.' },
      { titulo: 'Como fazer', passos: ['Escolha o período no topo.', 'Abra o cartão que quiser ver.', 'Use os botões para levar dezenas para os seus jogos.'] },
      { titulo: 'Exemplo', texto: '"Usar como grupo de dezenas" leva as 15 mais sorteadas para o Fechamento.' },
    ],
  },
  guiaLoto: {
    titulo: 'Guia',
    resumo: 'Explicações curtas de cada termo e do que nenhuma estratégia consegue mudar.',
    blocos: [{ titulo: 'Para quem', texto: 'Para quem quer entender o que o app faz antes de apostar.' }],
  },
  baseConcursos: {
    titulo: 'Base de concursos',
    resumo: 'O histórico de resultados usado em tudo: estatísticas, testes e chances.',
    blocos: [
      { titulo: 'O que é', texto: 'A lista de todos os sorteios já realizados, conferida no servidor.' },
      { titulo: 'Quando usar', texto: 'Para adicionar um sorteio que acabou de sair, baixar a base ou ver a frequência de cada dezena.' },
      { titulo: 'Como fazer', passos: ['Digite as 15 dezenas do último sorteio.', 'Toque em Adicionar.', 'Pronto: as contas passam a considerar esse sorteio enquanto a página estiver aberta.'] },
    ],
  },

  megasena: {
    primeiros: 'megasena',
    titulo: 'Como funciona o bolão da Mega-Sena',
    resumo: 'O grupo informa as dezenas de cada pessoa e o valor de cada um; o sistema transforma o valor total em jogos diferentes.',
    blocos: [
      {
        titulo: 'Passo a passo',
        passos: [
          'Informe quantas pessoas participam e quanto cada uma contribui.',
          'Preencha as 6 dezenas de cada pessoa (de 1 a 60), digitando, marcando na cartela ou colando uma lista. Para só experimentar, toque em "Preencher exemplo".',
          'Toque em Gerar. Os jogos aparecem em "Meus jogos".',
        ],
      },
      { titulo: 'O que o sistema faz', texto: 'Calcula quantos jogos de 6 dezenas o valor paga e monta todos eles sem repetir nenhum, usando só as dezenas que alguém escolheu.' },
      { titulo: 'Dezenas repetidas', texto: 'Quanto mais pessoas escolheram uma dezena, em mais jogos ela aparece. No peso "Forte", as mais votadas entram em todos ou quase todos os jogos.' },
    ],
  },
  bolao: {
    titulo: 'Bolão',
    resumo: 'Várias pessoas juntam dinheiro e cada uma dá 6 dezenas. O sistema monta todos os jogos que o valor paga.',
    blocos: [
      { titulo: 'O que é', texto: 'Um jeito de comprar mais jogos dividindo o custo. O prêmio é dividido igualmente entre os participantes.' },
      { titulo: 'Quando usar', texto: 'Com amigos, família ou colegas de trabalho que querem jogar juntos.' },
      { titulo: 'Como fazer', passos: ['Diga quantas pessoas e quanto cada uma dá.', 'Preencha as 6 dezenas de cada pessoa (ou toque em "Preencher exemplo").', 'Toque em Gerar.'] },
      { titulo: 'Quantas dezenas escolher', texto: 'Exatamente 6 por pessoa, de 1 a 60.' },
      { titulo: 'Exemplo', texto: '3 pessoas com R$ 30 cada juntam R$ 90, que pagam 15 jogos de R$ 6.' },
    ],
  },
  megaGuia: {
    titulo: 'Guia da Mega-Sena',
    resumo: 'Como o bolão é montado e o que nenhuma distribuição de dezenas muda.',
    blocos: [{ titulo: 'Para quem', texto: 'Para quem quer entender as contas antes de juntar o dinheiro do grupo.' }],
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

  premios: {
    titulo: 'Prêmios de 14 e 15 pontos',
    resumo: 'Valores usados para calcular quanto teria voltado no teste no histórico.',
    blocos: [
      { titulo: 'Por que informar', texto: 'Os prêmios de 11, 12 e 13 pontos são fixos (R$ 7, R$ 14 e R$ 35). Os de 14 e 15 variam a cada concurso, então o teste usa um valor médio quando não tem o valor real.' },
      { titulo: 'O que colocar', texto: 'Deixe como está se não souber. Os valores padrão são médias recentes.' },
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
      { titulo: 'Marca ✓', texto: 'O número da pessoa vira um ✓ quando as 6 dezenas dela estão completas e válidas.' },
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

/** Tópico de cada garantia de fechamento ("fechamento-14-15"), montado a partir do id. */
function topicoFechamento(id) {
  const a = lerAlvo(id);
  const info = FECHAMENTOS[id];
  if (!a || !info) return null;
  const jogos = info.jogosPorGrupo[info.grupo];
  return {
    titulo: `Fechamento ${nomeFechamento(a)}`,
    resumo: fraseFechamento(a),
    blocos: [
      { titulo: 'O que é', texto: `Um conjunto de jogos tirados de um grupo de dezenas. Se ${a.t === 15 ? 'as 15 sorteadas' : `${a.t} das 15 sorteadas`} estiverem no grupo, pelo menos um jogo faz ${a.g} pontos ou mais.` },
      { titulo: 'Quando usar', texto: a.g >= 14 ? 'Quando você aposta num grupo de dezenas e quer mirar nos prêmios maiores, aceitando que a condição é difícil de acontecer.' : 'Quando você quer uma condição mais fácil de acontecer, com uma garantia de pontos menor.' },
      { titulo: 'Como fazer', passos: ['Confira o grupo de dezenas: já vem com as mais sorteadas. Toque em "Eu escolho" para marcar as suas.', 'Confira o valor: já vem o necessário para fechar a garantia.', 'Toque em Gerar. A tela de resultado mostra a garantia conferida.'] },
      { titulo: 'Quantas dezenas escolher', texto: `${info.grupo} é o recomendado${jogos ? `: com ${info.grupo} dezenas a garantia fecha com cerca de ${jogos} jogos (${BRL(jogos * 3.5)})` : ''}. Com menos dezenas fica mais barato, mas a condição acontece menos.` },
      { titulo: 'Exemplo', texto: `Grupo de ${info.grupo} dezenas. Se ${a.t === 15 ? 'as 15 sorteadas' : `${a.t} das 15 sorteadas`} estiverem entre elas, você tem ${a.g} pontos garantidos. Se não estiverem, os jogos ainda podem premiar, mas sem garantia.` },
    ],
  };
}

/** Busca um tópico pelo nome (inclui os de cada garantia de fechamento). */
export function ajuda(topico) {
  if (AJUDAS[topico]) return AJUDAS[topico];
  if (topico && topico.startsWith('fechamento-')) return topicoFechamento(topico.slice('fechamento-'.length));
  return null;
}
