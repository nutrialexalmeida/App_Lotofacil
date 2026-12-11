# Otimizador de Loterias

Aplicativo web, pensado para celular, com dois módulos:

- **Lotofácil** — três jeitos de jogar, cada um com subopções:
  - **Espalhar**: jogos diferentes entre si para premiar em mais concursos (premiar mais vezes, buscar prêmios maiores ou jogo rápido).
  - **Fechamento**: garantia de pontos dentro de um grupo de dezenas (14 se acertar 15, 13 se acertar 15 etc.).
  - **Pontuar sempre**: 48 jogos que garantem 11 pontos em qualquer um dos 3.268.760 resultados.
  - Consultas: dezenas que mais saíram, combinações de 13/14/15 repetidas, teste "Dá para prever?" e base de concursos.
- **Mega-Sena** — criador de bolão: participantes, valor por pessoa e as 6 dezenas de cada um. O sistema usa o valor inteiro em jogos diferentes, e as dezenas escolhidas por mais gente entram em mais jogos. Inclui o cálculo "Vale mais a pena hoje?" a partir do prêmio estimado.

Os jogos recebem uma nota de "disputa" (quanto se parecem com apostas comuns, como datas e sequências). Evitar jogos disputados não muda a chance de ganhar; reduz com quantos o prêmio seria dividido.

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
| `POST /api/lotofacil/pontuar-sempre` | Conjunto que garante 11 pontos em qualquer resultado |
| `POST /api/lotofacil/evidencias` | Testa regras de previsão no histórico contra o acaso |
| `GET /api/megasena/config` | Preço do jogo e limites |
| `POST /api/megasena/bolao` | Monta os jogos do bolão |
| `POST /api/megasena/acumulado` | Retorno médio por real conforme o prêmio estimado |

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
