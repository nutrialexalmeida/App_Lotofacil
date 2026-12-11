# Otimizador Lotofácil

App de página única que monta jogos da Lotofácil a partir de um orçamento: você escolhe o pool de dezenas, o valor a gastar e a estratégia, e ele gera os jogos, verifica a garantia e testa o resultado contra o histórico real de concursos.

> Nenhuma estratégia muda a probabilidade do sorteio. O app organiza e distribui melhor as apostas; ele não aumenta a chance de ganhar.

## Como usar

Abra o `index.html` no navegador. Não há instalação, servidor nem build: tudo roda localmente na página.

Para publicar, qualquer hospedagem de arquivos estáticos serve (GitHub Pages, Vercel, Netlify), apontando para a raiz do repositório.

## Estrutura

| Caminho | O que é |
| --- | --- |
| `index.html` | Página que carrega os demais arquivos |
| `css/estilos.css` | Visual do app |
| `js/app.js` | Lógica e telas (otimizador, backtest, base histórica, guia) |
| `dados/concursos.js` | Base histórica: um concurso por linha, com as 15 dezenas |
| `vendor/` | React e ReactDOM (cópias locais, o app funciona offline) |
| `scripts/atualizar-base.mjs` | Baixa os concursos que faltam e atualiza a base |

## Atualizar a base de concursos

Com Node 18 ou superior instalado:

```bash
node scripts/atualizar-base.mjs            # baixa o que falta e grava em dados/concursos.js
node scripts/atualizar-base.mjs --conferir # só mostra quantos concursos faltam
```

O script consulta a API pública de resultados da Caixa, valida cada sorteio (15 dezenas distintas de 1 a 25) e regrava o arquivo. Depois é só fazer o commit de `dados/concursos.js`.

Rode o script em um computador no Brasil: a API da Caixa recusa (erro 403) acessos vindos de servidores em nuvem fora do país.

Também dá para adicionar sorteios direto no app, na aba **Base histórica**, mas esses ficam só na sessão aberta e somem ao recarregar a página.

## Abas do app

1. **Otimizador** — pool de dezenas, dezenas fixas, orçamento e estratégia (espalhamento ou fechamento com garantia).
2. **Jogos & Backtest** — jogos gerados, matriz de garantia e comparação com jogos aleatórios no histórico.
3. **Base histórica** — frequência das dezenas, estatísticas e sugestões de fixas.
4. **Modelos & verdade** — o que os fechamentos conhecidos realmente entregam.
5. **Guia** — conceitos e recomendações de uso.

## Observação sobre o código

`js/app.js` é o código já compilado (chamadas `React.createElement`, sem JSX); o fonte original em JSX não está no repositório. As alterações são feitas diretamente nesse arquivo.
