import Ajuda from '../../componentes/Ajuda.jsx';
import { useState } from 'react';
import { BRL, DZ } from '../../lib/formatos.js';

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
    <div className="grade60">
      {Array.from({ length: 60 }, (_, i) => i + 1).map((n) => (
        <button key={n} type="button" className={'grade60-n' + (marcadas.includes(n) ? ' on' : '')} onClick={() => alternar(n)}>
          {DZ(n)}
        </button>
      ))}
    </div>
  );
}

// Tela "Bolão": participantes, valor e dezenas de cada pessoa.
export default function TelaBolao(p) {
  const [aberta, setAberta] = useState(-1); // pessoa com a grade de dezenas aberta
  const [lista, setLista] = useState('');
  const forca = FORCAS.find((f) => f.id === p.forca);
  const sobra = p.arrecadado - p.cabem * p.preco;

  return (
    <>
      <div className="titulo-tela">
        <h1>Monte o bolão. O sistema distribui os jogos.</h1>
        <p className="sub">
          Cada pessoa informa 6 dezenas e todos contribuem com o mesmo valor. O sistema usa o valor inteiro em jogos
          diferentes, e as dezenas escolhidas por mais gente entram em mais jogos.
        </p>
        <Ajuda topico="megasena" rotulo="Como funciona" />
      </div>

      <div className="panel">
        <h2>Quem participa e quanto contribui<Ajuda topico="bolaoValor" /></h2>
        <div className="campos3">
          <div>
            <label className="fld" htmlFor="b-pessoas">Participantes</label>
            <div className="contador">
              <button type="button" onClick={() => p.mudarQuantidade(p.pessoas.length - 1)} aria-label="Menos um participante">−</button>
              <input id="b-pessoas" type="number" inputMode="numeric" min="1" value={p.pessoas.length} onChange={(e) => p.mudarQuantidade(parseInt(e.target.value))} />
              <button type="button" onClick={() => p.mudarQuantidade(p.pessoas.length + 1)} aria-label="Mais um participante">+</button>
            </div>
          </div>
          <div>
            <label className="fld" htmlFor="b-valor">Valor por pessoa (R$)</label>
            <input id="b-valor" type="number" inputMode="decimal" min="1" step="1" value={p.valor} onChange={(e) => p.setValor(e.target.value)} />
          </div>
          <div>
            <label className="fld" htmlFor="b-preco">Preço do jogo simples (R$)</label>
            <input id="b-preco" type="number" inputMode="decimal" min="1" step="0.5" value={p.preco} onChange={(e) => p.setPreco(e.target.value)} />
          </div>
        </div>
        <div className="grid3" style={{ marginTop: 12 }}>
          <div className="stat">
            <div className="k">Arrecadado</div>
            <div className="v sm">{BRL(p.arrecadado)}</div>
          </div>
          <div className="stat">
            <div className="k">Jogos que o valor paga</div>
            <div className="v sm gld">{Math.min(p.cabem, p.maxJogos)}</div>
          </div>
          <div className="stat">
            <div className="k">Sobra</div>
            <div className="v sm">{BRL(Math.max(0, sobra))}</div>
          </div>
        </div>
        {p.cabem < 1 && <div className="note warn" style={{ marginTop: 10 }}>O valor arrecadado ainda não paga um jogo de {BRL(Number(p.preco) || 0)}.</div>}
      </div>

      <div className="panel">
        <h2>Dezenas de cada pessoa<Ajuda topico="bolaoDezenas" /></h2>
        <p className="desc">
          Digite as 6 dezenas ou toque em <b>Marcar</b> para escolher na cartela. {p.completas} de {p.pessoas.length} completas.
        </p>
        {p.pessoas.map((pessoa, i) => {
          const lida = p.lidas[i];
          const ok = lida.dezenas.length === 6 && !lida.erro;
          return (
            <div key={i} className={'pessoa' + (ok ? ' ok' : '')}>
              <div className="pessoa-linha">
                <span className="pessoa-n">{i + 1}</span>
                <input
                  type="text"
                  className="pessoa-nome"
                  aria-label={`Nome do participante ${i + 1}`}
                  placeholder={`Participante ${i + 1}`}
                  value={pessoa.nome}
                  onChange={(e) => p.mudarPessoa(i, 'nome', e.target.value)}
                />
                <button type="button" className="pessoa-remover" onClick={() => p.removerPessoa(i)} aria-label={`Remover participante ${i + 1}`}>
                  ×
                </button>
              </div>
              <div className="pessoa-linha">
                <input
                  type="text"
                  inputMode="numeric"
                  className="pessoa-dezenas"
                  aria-label={`Dezenas do participante ${i + 1}`}
                  placeholder="05 12 23 34 45 56"
                  value={pessoa.texto}
                  onChange={(e) => p.mudarPessoa(i, 'texto', e.target.value)}
                />
                <button type="button" className="btn ghost mini" onClick={() => setAberta(aberta === i ? -1 : i)}>
                  {aberta === i ? 'Fechar' : 'Marcar'}
                </button>
                <button type="button" className="btn ghost mini" onClick={() => p.surpresinha(i)}>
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
        <div className="acoes">
          <button type="button" className="btn ghost" onClick={() => p.mudarQuantidade(p.pessoas.length + 1)}>
            + Adicionar pessoa
          </button>
        </div>
        <details className="colar">
          <summary>Colar uma lista pronta (do WhatsApp, por exemplo)</summary>
          <p className="desc" style={{ marginTop: 8 }}>
            Uma pessoa por linha, com ou sem nome: <span className="mono">Ana: 05 12 23 34 45 56</span>. A lista colada substitui os
            participantes atuais.
          </p>
          <textarea rows="5" value={lista} onChange={(e) => setLista(e.target.value)} placeholder={'Ana: 05 12 23 34 45 56\nBruno: 07 12 19 33 40 58'} />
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
      </div>

      <div className="panel">
        <h2>Peso das dezenas repetidas<Ajuda topico="bolaoPeso" /></h2>
        <div className="seg" style={{ marginBottom: 10 }}>
          {FORCAS.map((f) => (
            <button key={f.id} type="button" className={p.forca === f.id ? 'on' : ''} onClick={() => p.setForca(f.id)}>
              {f.rotulo}
            </button>
          ))}
        </div>
        <div className="note">{forca.texto}</div>
        <label className="marcar">
          <input type="checkbox" checked={p.incluirOriginais} onChange={(e) => p.setIncluirOriginais(e.target.checked)} />
          <span>Incluir também o jogo original de cada pessoa (as 6 dezenas exatamente como ela escolheu)</span>
        </label>
        <div className="note warn" style={{ marginTop: 10 }}>
          Concentrar os jogos nas dezenas repetidas não muda a chance de sena e reduz a de quina e quadra, porque os
          jogos ficam mais parecidos entre si. A tela de jogos mostra as chances do conjunto gerado.
        </div>
      </div>

      {p.erro && <div className="note warn erro-geral">{p.erro}</div>}
      <div className="barra-acao noprint">
        <button type="button" className="btn" disabled={p.ocupado || p.cabem < 1} onClick={p.gerar}>
          {p.ocupado ? 'Montando os jogos…' : `Gerar ${Math.min(p.cabem, p.maxJogos)} jogo${p.cabem === 1 ? '' : 's'} do bolão`}
        </button>
      </div>
    </>
  );
}
