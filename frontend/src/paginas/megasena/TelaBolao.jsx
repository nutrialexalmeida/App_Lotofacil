import { useState } from 'react';
import Ajuda from '../../componentes/Ajuda.jsx';
import Secao from '../../componentes/Secao.jsx';
import Numeros from '../../componentes/Numeros.jsx';
import { BRL, DZ, NUM } from '../../lib/formatos.js';
import Acumulado from './Acumulado.jsx';

const FORCAS = [
  { id: 'leve', rotulo: 'Leve', texto: 'Presença proporcional aos votos: uma dezena escolhida por 3 pessoas aparece 3× mais que uma escolhida por 1.' },
  { id: 'media', rotulo: 'Média', texto: 'As repetidas pesam ao quadrado: a escolhida por 3 pessoas aparece 9× mais que a escolhida por 1.' },
  { id: 'forte', rotulo: 'Forte', texto: 'As repetidas dominam: as mais votadas entram em todos ou quase todos os jogos.' },
];

/** Grade de 1 a 60 para marcar as dezenas de uma pessoa com o dedo. */
function Grade60({ marcadas, aoMudar }) {
  const alternar = (n) => {
    if (marcadas.includes(n)) aoMudar(marcadas.filter((x) => x !== n));
    else if (marcadas.length < 6) aoMudar([...marcadas, n].sort((a, b) => a - b));
  };
  return (
    <div className="grade60" role="group" aria-label="Cartela de 1 a 60">
      {Array.from({ length: 60 }, (_, i) => i + 1).map((n) => (
        <button key={n} type="button" aria-pressed={marcadas.includes(n)} className={'grade60-n' + (marcadas.includes(n) ? ' on' : '')} onClick={() => alternar(n)}>
          {DZ(n)}
        </button>
      ))}
    </div>
  );
}

// Tela do bolão: 1. quem participa e quanto → 2. dezenas de cada pessoa → gerar.
// Peso das repetidas, jogo original e preço do jogo ficam em "Opções avançadas".
export default function TelaBolao(p) {
  const [aberta, setAberta] = useState(-1); // pessoa com a cartela aberta
  const [lista, setLista] = useState('');
  const forca = FORCAS.find((f) => f.id === p.forca);
  const sobra = p.arrecadado - p.cabem * p.preco;
  const jogos = Math.min(p.cabem, p.maxJogos);
  const custo = jogos * (Number(p.preco) || 0);
  const nenhumaPreenchida = p.pessoas.every((x) => !x.texto.trim());

  return (
    <div className="pilha">
      <div className="titulo-tela">
        <h1>Bolão</h1>
        <p>Diga quantas pessoas e quanto cada uma dá, preencha as 6 dezenas de cada uma e toque em Gerar.</p>
        <Ajuda topico="bolao" rotulo="Como funciona?" />
      </div>
      <div className="faixa">
        <b>O que fazer aqui</b>
        <span>Só quer experimentar? Toque em "Preencher exemplo" e depois em Gerar.</span>
      </div>

      <section className="panel">
        <h2>
          <span className="passo-n">1</span>Quem participa e quanto dá
          <Ajuda topico="bolaoValor" />
        </h2>
        <div className="campos">
          <div>
            <label className="rotulo" htmlFor="b-pessoas">Pessoas</label>
            <div className="contador">
              <button type="button" onClick={() => p.mudarQuantidade(p.pessoas.length - 1)} aria-label="Menos uma pessoa">
                −
              </button>
              <input id="b-pessoas" type="number" inputMode="numeric" min="1" value={p.pessoas.length} onChange={(e) => p.mudarQuantidade(parseInt(e.target.value))} />
              <button type="button" onClick={() => p.mudarQuantidade(p.pessoas.length + 1)} aria-label="Mais uma pessoa">
                +
              </button>
            </div>
          </div>
          <div>
            <label className="rotulo" htmlFor="b-valor">Valor por pessoa (R$)</label>
            <input id="b-valor" type="number" inputMode="decimal" min="1" step="1" value={p.valor} onChange={(e) => p.setValor(e.target.value)} />
          </div>
        </div>
        <Numeros
          itens={[
            { rotulo: 'Total', valor: BRL(p.arrecadado) },
            { rotulo: 'Jogos', valor: NUM(jogos), detalhe: `de ${BRL(Number(p.preco) || 0)}`, tom: 'acc' },
            { rotulo: 'Sobra', valor: BRL(Math.max(0, sobra)) },
          ]}
        />
        {p.cabem < 1 && <div className="note warn">O total ainda não paga um jogo de {BRL(Number(p.preco) || 0)}. Aumente o valor por pessoa ou o número de pessoas.</div>}
      </section>

      <section className="panel">
        <h2>
          <span className="passo-n">2</span>As 6 dezenas de cada pessoa
          <Ajuda topico="bolaoDezenas" />
        </h2>
        <p className="desc">
          Digite as dezenas, toque em <b>Marcar</b> para escolher na cartela ou em <b>Sortear</b>. {p.completas} de {p.pessoas.length} prontas.
        </p>
        <button type="button" className={nenhumaPreenchida ? 'btn' : 'btn ghost'} onClick={p.preencherExemplo}>
          Preencher exemplo
        </button>
        <div>
          {p.pessoas.map((pessoa, i) => {
            const lida = p.lidas[i];
            const ok = lida.dezenas.length === 6 && !lida.erro;
            return (
              <div key={i} className={'pessoa' + (ok ? ' ok' : '')}>
                <div className="pessoa-linha">
                  <span className="pessoa-n" aria-label={ok ? 'pronta' : undefined}>
                    {ok ? '✓' : i + 1}
                  </span>
                  <input type="text" aria-label={`Nome da pessoa ${i + 1}`} placeholder={`Pessoa ${i + 1} (nome opcional)`} value={pessoa.nome} onChange={(e) => p.mudarPessoa(i, 'nome', e.target.value)} />
                  <button type="button" className="pessoa-remover" onClick={() => p.removerPessoa(i)} aria-label={`Remover pessoa ${i + 1}`}>
                    ×
                  </button>
                </div>
                <div className="pessoa-linha">
                  <input
                    type="text"
                    inputMode="numeric"
                    aria-label={`Dezenas da pessoa ${i + 1}`}
                    placeholder="05 12 23 34 45 56"
                    value={pessoa.texto}
                    onChange={(e) => p.mudarPessoa(i, 'texto', e.target.value)}
                  />
                  <button type="button" className="btn ghost" onClick={() => setAberta(aberta === i ? -1 : i)}>
                    {aberta === i ? 'Fechar' : 'Marcar'}
                  </button>
                  <button type="button" className="btn ghost" onClick={() => p.surpresinha(i)}>
                    Sortear
                  </button>
                </div>
                {lida.erro && lida.dezenas.length > 0 && <div className="pessoa-erro">{lida.erro}</div>}
                {aberta === i && (
                  <Grade60
                    marcadas={lida.dezenas.filter((n, k, a) => n >= 1 && n <= 60 && a.indexOf(n) === k).slice(0, 6)}
                    aoMudar={(nums) => p.mudarPessoa(i, 'texto', nums.map(DZ).join(' '))}
                  />
                )}
              </div>
            );
          })}
        </div>
        <div className="acoes">
          <button type="button" className="btn ghost" onClick={() => p.mudarQuantidade(p.pessoas.length + 1)}>
            + Adicionar pessoa
          </button>
        </div>
        <details className="mais">
          <summary>Colar uma lista pronta (do WhatsApp, por exemplo)</summary>
          <p className="desc">Uma pessoa por linha, com ou sem nome: "Ana: 05 12 23 34 45 56". A lista colada substitui as pessoas atuais.</p>
          <textarea rows="5" aria-label="Lista de pessoas e dezenas" value={lista} onChange={(e) => setLista(e.target.value)} placeholder={'Ana: 05 12 23 34 45 56\nBruno: 07 12 19 33 40 58'} />
          <div className="acoes">
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                if (p.colarLista(lista)) setLista('');
              }}
            >
              Usar esta lista
            </button>
          </div>
        </details>
      </section>

      <Secao titulo="Opções avançadas" extra="opcional">
        <Secao plana titulo="Peso das dezenas repetidas" extra={forca.rotulo} ajuda="bolaoPeso">
          <div className="seg" role="group" aria-label="Peso das repetidas">
            {FORCAS.map((f) => (
              <button key={f.id} type="button" className={p.forca === f.id ? 'on' : ''} onClick={() => p.setForca(f.id)}>
                {f.rotulo}
              </button>
            ))}
          </div>
          <p className="desc">{forca.texto}</p>
          <p className="desc">Concentrar nas repetidas não muda a chance de sena e reduz a de quina e quadra, porque os jogos ficam mais parecidos entre si.</p>
        </Secao>
        <Secao plana titulo="Jogo original de cada pessoa" extra={p.incluirOriginais ? 'incluído' : 'não incluído'}>
          <label className="marcar">
            <input type="checkbox" checked={p.incluirOriginais} onChange={(e) => p.setIncluirOriginais(e.target.checked)} />
            <span>Incluir também as 6 dezenas de cada pessoa exatamente como ela escolheu</span>
          </label>
        </Secao>
        <Secao plana titulo="Preço do jogo simples" extra={BRL(Number(p.preco) || 0)}>
          <label className="rotulo" htmlFor="b-preco">Preço do jogo de 6 dezenas (R$)</label>
          <input id="b-preco" type="number" inputMode="decimal" min="1" step="0.5" value={p.preco} onChange={(e) => p.setPreco(e.target.value)} />
          <p className="desc">Já vem com o preço atual. Corrija só se a Caixa reajustar.</p>
        </Secao>
      </Secao>

      <Secao titulo="Vale mais a pena hoje?" ajuda="acumulado">
        <p className="desc">Toque no prêmio estimado do próximo concurso para ver quanto volta, em média, de cada real.</p>
        <Acumulado preco={Number(p.preco) || 6} />
      </Secao>

      {p.erro && (
        <div className="note warn" role="alert">
          {p.erro}
        </div>
      )}
      <section className="panel barra-acao noprint">
        <div className="barra-resumo">
          {p.completas < p.pessoas.length ? `Faltam as dezenas de ${p.pessoas.length - p.completas} pessoa${p.pessoas.length - p.completas > 1 ? 's' : ''}` : `${p.pessoas.length} pessoas · ${BRL(p.arrecadado)}`}
        </div>
        <button type="button" className="btn grande" disabled={p.ocupado || p.cabem < 1} onClick={p.gerar}>
          {p.ocupado ? 'Montando os jogos…' : `Gerar ${NUM(jogos)} jogo${jogos === 1 ? '' : 's'} por ${BRL(custo)}`}
        </button>
      </section>
    </div>
  );
}
