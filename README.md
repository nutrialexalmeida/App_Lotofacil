# Otimizador de Loterias

Aplicativo web, pensado para celular, com dois módulos:

- **Lotofácil** — você informa o orçamento e recebe os jogos de 15 dezenas mais bem distribuídos (espalhados ou em fechamento com garantia), com conferência no histórico, as 15 dezenas que mais saíram e as combinações de 13, 14 e 15 dezenas que se repetiram.
- **Mega-Sena** — criador de bolão: participantes, valor por pessoa e as 6 dezenas de cada um. O sistema usa o valor inteiro em jogos diferentes, e as dezenas escolhidas por mais gente entram em mais jogos.

> Nenhuma estratégia muda a probabilidade do sorteio. O app organiza melhor o dinheiro apostado; ele não aumenta a chance de ganhar.

## Estrutura

```
├── frontend/                 Interface (React + Vite)
│   └── src/
│       ├── paginas/          Uma pasta por módulo, um arquivo por tela
│       │   ├── Inicio.jsx
│       │   ├── lotofacil/    Montar, Jogos, Números, Base, Guia
│       │   └── megasena/     Bolão, Jogos, Guia
│       ├── componentes/      Menu, cabeçalho, pop-up de ajuda, volante, gráfico
│       ├── conteudo/         Textos dos pop-ups de ajuda
│       ├── servicos/         Chamadas à API
│       ├── lib/              Formatação, rotas e fórmulas de exibição
│       └── estilos/
├── backend/                  Cálculos e API (Node, sem dependências)
│   ├── src/
│   │   ├── api/              Rotas e adaptador HTTP
│   │   ├── lotofacil/        Espalhamento, fechamento, garantia, backtest, estatísticas
│   │   ├── megasena/         Bolão e cálculo exato de chances
│   │   ├── comum/            Combinatória, sorteio com semente, erros
│   │   └── dados/            Base histórica da Lotofácil
│   ├── scripts/              Atualização da base
│   ├── testes/
│   └── servidor.js           Servidor local
├── api/index.js              Entrada do backend na Vercel
└── vercel.json
```

O frontend só desenha telas e chama a API; toda a geração de jogos, as estatísticas e as simulações ficam no backend.

## Rodar no computador

Requer Node 20 ou superior.

```bash
npm install
npm run dev      # desenvolvimento: abre em http://localhost:5173
npm start        # compila e serve tudo em http://localhost:3000
npm test         # testes do backend
```

## Publicação

O projeto está ligado à Vercel: cada envio para `main` publica a versão de produção. A Vercel compila o `frontend/` e serve o backend como função em `/api`.

## API

| Método e rota | O que faz |
| --- | --- |
| `GET /api/lotofacil/config` | Preço, limites, garantias disponíveis e tamanho da base |
| `GET /api/lotofacil/concursos` | Todos os concursos da base |
| `POST /api/lotofacil/analise` | Frequência, atraso e sugestões de fixas |
| `POST /api/lotofacil/estatisticas` | As 15 dezenas mais sorteadas e as combinações de 13/14/15 repetidas |
| `POST /api/lotofacil/otimizar` | Gera os jogos, a matriz de garantia e a conferência no histórico |
| `POST /api/lotofacil/backtest` | Simula os jogos no histórico e compara com jogos aleatórios |
| `GET /api/megasena/config` | Preço do jogo e limites |
| `POST /api/megasena/bolao` | Monta os jogos do bolão |

## Atualizar a base da Lotofácil

A base fica em `backend/src/dados/lotofacil-concursos.js`, um concurso por linha.

```bash
npm run importar-resultados -- caminho/do/arquivo.md   # de um arquivo com "concurso + 15 dezenas" por linha
npm run atualizar-base                                 # direto da API da Caixa
npm run atualizar-base -- --conferir                   # só mostra quantos concursos faltam
```

- A importação confere os concursos que já existem: se alguma dezena divergir, nada é gravado.
- A API da Caixa recusa acessos de servidores em nuvem fora do Brasil; rode `atualizar-base` em um computador no país.
- Depois de atualizar, faça o commit do arquivo de dados e envie para `main`.

## Como os jogos são calculados

**Lotofácil — espalhar.** Dois jogos parecidos premiam nos mesmos sorteios. O sistema calcula quantos resultados dois jogos com *v* dezenas em comum premiam juntos e escolhe os jogos que minimizam esse desperdício, refinando por trocas.

**Lotofácil — fechamento.** Cobre todas as combinações de *t* dezenas do grupo escolhido com jogos que tenham pelo menos *g* delas (escolha gulosa, poda de jogos redundantes e trocas). A cobertura informada é a real, conferida pela matriz de garantia.

**Mega-Sena — bolão.** Cada dezena recebe peso igual ao número de pessoas que a escolheram, elevado à força selecionada (1, 2 ou 3). Os pesos viram cotas de presença, os jogos são montados respeitando as cotas e as dezenas são trocadas entre jogos até ficarem o mais diferentes possível. As chances de sena, quina e quadra do conjunto são calculadas exatamente.

## Observação sobre o código da Lotofácil

As telas `Aba*.jsx` foram convertidas automaticamente do código compilado original (o fonte em JSX não existia no repositório). Funcionam, mas parte dos nomes de variáveis ainda está em inglês.
