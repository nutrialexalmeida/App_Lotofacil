import Ajuda from '../../componentes/Ajuda.jsx';
import Secao from '../../componentes/Secao.jsx';
import Volante from '../../componentes/Volante.jsx';
import { BRL, NUM, PCT } from '../../lib/formatos.js';
import { BASE, Cb, TOTAL, pTrig } from '../../lib/probabilidade.js';
import { popcount } from '../../lib/mascaras.js';
import { FECHAMENTOS, fraseFechamento, jogosParaFechar } from '../../lib/fechamentos.js';

const METODOS = [
  ['freq', 'Mais sorteadas'],
  ['balanced', 'Equilibrado'],
  ['random', 'Ao acaso'],
  ['manual', 'Eu escolho'],
];
const VALORES = [17.5, 35, 70, 105];
const plural = (n, um, varios) => `${NUM(n)} ${n === 1 ? um : varios}`;

/** "O que fazer aqui" de cada subjogo, em uma frase. */
function oQueFazer(tipo, sub) {
  if (tipo === 'espalhar' && sub === 'rapido') return 'Toque num dos valores. Os jogos saem na hora.';
  if (tipo === 'espalhar') return 'Diga quanto quer gastar e toque em Gerar jogos.';
  if (tipo === 'fechamento') return 'Confira o grupo de dezenas e o valor (já vêm prontos) e toque em Gerar jogos.';
  if (sub === 'preferidas') return 'Marque as dezenas de que gosta e toque em Gerar jogos.';
  return 'Confira quantos jogos são e quanto custam, e toque em Gerar jogos.';
}
const FRASE_SUB = {
  premiar: 'Jogos bem diferentes entre si, para ter algum prêmio no maior número de concursos.',
  valor: 'Jogos pouco comuns: a chance é a mesma, mas, se ganhar, você divide o prêmio com menos gente.',
  rapido: 'Tudo no padrão: 25 dezenas, sem fixas, jogos espalhados.',
  sistema: 'Um conjunto fixo de jogos com as dezenas embaralhadas pelo sistema.',
  preferidas: 'O mesmo conjunto garantido, com as suas dezenas nos lugares que mais se repetem.',
};
const AJUDA_SUB = { premiar: 'espalharPremiar', valor: 'espalharValor', rapido: 'jogoRapido', sistema: 'sempreSistema', preferidas: 'semprePreferidas' };

/** Valor por concurso, em reais ou em número de jogos. */
function Valor(p) {
  return (
    <>
      {p.inputMode === 'jogos' ? (
        <>
          <div>
            <label className="rotulo" htmlFor="m-jogos">Quantos jogos</label>
            <input id="m-jogos" className="campo-grande" type="number" inputMode="numeric" min="1" max="200" value={p.nJogos} onChange={(e) => p.setNJogos(+e.target.value)} />
          </div>
          <p className="desc num">
            {plural(p.B, 'jogo', 'jogos')} de R$ 3,50 = <b>{BRL(p.custoConcurso)}</b> por concurso.
          </p>
          <button type="button" className="btn texto" onClick={() => p.setInputMode('orcamento')}>
            Prefiro informar o valor em reais
          </button>
        </>
      ) : (
        <>
          <div>
            <label className="rotulo" htmlFor="m-valor">Valor por concurso (R$)</label>
            <input id="m-valor" className="campo-grande" type="number" inputMode="decimal" min="3.5" step="0.5" value={p.orcamento} onChange={(e) => p.setOrcamento(+e.target.value)} />
          </div>
          {p.tipo !== 'fechamento' && (
            <div className="chips" role="group" aria-label="Valores prontos">
              {VALORES.map((v) => (
                <button key={v} type="button" className={'chip' + (p.orcamento === v ? ' on' : '')} onClick={() => p.setOrcamento(v)}>
                  {BRL(v)}
                </button>
              ))}
            </div>
          )}
          <p className="desc num">
            Dá para <b>{plural(p.B, 'jogo', 'jogos')}</b> de R$ 3,50 ({BRL(p.custoConcurso)}).
          </p>
          <button type="button" className="btn texto" onClick={() => p.setInputMode('jogos')}>
            Prefiro informar o número de jogos
          </button>
        </>
      )}
      {p.maxDistinct < p.B && (
        <div className="note warn">
          Com o grupo de {p.poolNums.length} dezenas{p.nFixas ? ` e ${plural(p.nFixas, 'fixa', 'fixas')}` : ''} só existem <b>{NUM(p.maxDistinct)}</b> jogos diferentes, menos que os {p.B} pedidos. Aumente o grupo ou
          diminua o valor.
        </div>
      )}
    </>
  );
}

/** Grupo de dezenas: forma de escolher, tamanho e cartela. */
function Grupo(p) {
  return (
    <>
      <div className="chips" role="group" aria-label="Como escolher o grupo">
        {METODOS.map(([k, l]) => (
          <button key={k} type="button" className={'chip' + (p.poolMethod === k ? ' on' : '')} onClick={() => p.setPoolMethod(k)}>
            {l}
          </button>
        ))}
      </div>
      {p.poolMethod === 'manual' ? (
        <>
          <p className="desc">Toque nas dezenas para marcar ou desmarcar (mínimo de 15). Marcadas: {p.poolNums.length}.</p>
          <Volante rotulo="Grupo de dezenas" mask={p.poolMask} click={p.setPoolMask} />
        </>
      ) : (
        <>
          <div>
            <label className="rotulo" htmlFor="m-tamanho">Tamanho do grupo: {p.poolSize} dezenas</label>
            <input id="m-tamanho" type="range" min="15" max="25" value={p.poolSize} onChange={(e) => p.setPoolSize(+e.target.value)} />
          </div>
          <Volante mask={p.poolMask} />
        </>
      )}
    </>
  );
}

function Fixas(p) {
  return (
    <Secao plana titulo="Dezenas fixas" extra={p.nFixas ? plural(p.nFixas, 'fixa', 'fixas') : 'nenhuma'} ajuda="fixas">
      <p className="desc">Entram em todos os jogos. Escolha até 5, ou nenhuma.</p>
      <Volante rotulo="Dezenas fixas" fixa mask={p.fixedMask} click={(_, n) => p.toggleFixed(n)} />
      {p.nFixas > 0 && (
        <div className="note warn">
          A chance de as {p.nFixas === 1 ? 'fixa sair' : p.nFixas + ' fixas saírem juntas'} é de {PCT(Cb[25 - p.nFixas][15 - p.nFixas] / TOTAL)}. Se uma falhar, todos os jogos perdem esse ponto ao mesmo tempo.
        </div>
      )}
    </Secao>
  );
}

function Premios(p) {
  return (
    <Secao plana titulo="Prêmios de 14 e 15 pontos" extra={`${BRL(p.p14)} · ${BRL(p.p15)}`} ajuda="premios">
      <p className="desc">Valores médios usados no teste no histórico. Os prêmios de 11, 12 e 13 pontos são fixos (R$ 7, R$ 14 e R$ 35).</p>
      <div className="campos">
        <div>
          <label className="rotulo" htmlFor="m-p14">Prêmio médio de 14 pontos (R$)</label>
          <input id="m-p14" type="number" inputMode="decimal" value={p.p14} onChange={(e) => p.setP14(+e.target.value)} />
        </div>
        <div>
          <label className="rotulo" htmlFor="m-p15">Prêmio médio de 15 pontos (R$)</label>
          <input id="m-p15" type="number" inputMode="decimal" value={p.p15} onChange={(e) => p.setP15(+e.target.value)} />
        </div>
      </div>
    </Secao>
  );
}

// Nível 4: o formulário de um subjogo, só com o que ele precisa. O opcional fica em
// "Opções avançadas" e o botão principal fica fixo no rodapé do celular.
export default function AbaOtimizador(p) {
  const { tipo, sub } = p;
  const sempre = tipo === 'sempre';
  const info = p.sempre.info;
  const nFixas = popcount(p.fixedMask);
  const nPreferidas = popcount(p.preferidasMask);
  const q = { ...p, nFixas };

  const cabeca = (
    <>
      <div className="titulo-tela">
        <h1>{p.nome}</h1>
        <p>{p.alvo ? fraseFechamento(p.alvo) : FRASE_SUB[sub]}</p>
        <Ajuda topico={tipo === 'fechamento' ? 'fechamento-' + sub : AJUDA_SUB[sub]} rotulo="Como funciona?" />
      </div>
      <div className="faixa">
        <b>O que fazer aqui</b>
        <span>{oQueFazer(tipo, sub)}</span>
      </div>
    </>
  );
  const erro = p.erroAcao && (
    <div className="note warn" role="alert">
      {p.erroAcao}
    </div>
  );

  // Jogo rápido: cada valor é um botão que já gera.
  if (tipo === 'espalhar' && sub === 'rapido')
    return (
      <div className="pilha">
        {cabeca}
        <section className="panel">
          <h2>Quanto quer gastar?</h2>
          <div className="pilha-p">
            {VALORES.map((v) => (
              <button key={v} type="button" className={'btn grande' + (v === 35 ? '' : ' ghost')} disabled={p.busy} onClick={() => p.gerarRapido(v)}>
                {p.busy ? 'Gerando…' : `${plural(Math.floor(v / BASE), 'jogo', 'jogos')} por ${BRL(v)}`}
              </button>
            ))}
          </div>
          <p className="desc">Jogos espalhados nas 25 dezenas, sem fixas, evitando os jogos que muita gente faz. Para outro valor, use "Premiar mais vezes".</p>
        </section>
        {erro}
      </div>
    );

  let rotuloBotao;
  if (p.busy) rotuloBotao = 'Gerando…';
  else if (sempre) rotuloBotao = info ? `Gerar ${plural(info.quantidade, 'jogo', 'jogos')} por ${BRL(info.custo)}` : 'Gerar jogos';
  else rotuloBotao = `Gerar ${plural(p.B, 'jogo', 'jogos')} por ${BRL(p.custoConcurso)}`;

  let corpo;
  if (tipo === 'espalhar')
    corpo = (
      <>
        <section className="panel">
          <h2>
            <span className="passo-n">1</span>Quanto quer gastar
            <Ajuda topico="orcamento" />
          </h2>
          <Valor {...q} />
        </section>
        <section className="panel">
          <h2>
            <span className="passo-n">2</span>Confira e gere
          </h2>
          <div className="chave">
            <label className="chave-area">
              <input type="checkbox" checked={p.evitarPopulares} onChange={(e) => p.setEvitarPopulares(e.target.checked)} />
              <span className="chave-trilho" aria-hidden="true" />
              <span className="chave-texto">
                <b>Evitar jogos que muita gente faz</b>
                <span>Não muda a chance de ganhar; evita dividir o prêmio com muitos.</span>
              </span>
            </label>
            <Ajuda topico="disputados" />
          </div>
        </section>
        <Secao titulo="Opções avançadas" extra="opcional">
          <Secao plana titulo="Grupo de dezenas" extra={`${p.poolNums.length} dezenas`} ajuda="pool">
            <p className="desc">Os jogos são montados só com as dezenas deste grupo. Para espalhar, o melhor é usar as 25.</p>
            <Grupo {...q} />
            <p className="desc num">Com este grupo dá para montar até {NUM(p.maxDistinct)} jogos diferentes.</p>
          </Secao>
          <Fixas {...q} />
          <Premios {...q} />
          <Secao plana titulo="Voltar ao padrão">
            <p className="desc">Desfaz os ajustes e gera na hora a configuração de referência: {BRL(50)} ({Math.floor(50 / BASE)} jogos) espalhados nas 25 dezenas, sem fixas.</p>
            <button type="button" className="btn ghost" disabled={p.busy} onClick={p.calibrate}>
              Gerar com o padrão de R$ 50
            </button>
          </Secao>
        </Secao>
      </>
    );
  else if (tipo === 'fechamento') {
    const f = FECHAMENTOS[sub];
    const N = p.poolNums.length;
    const jogos = jogosParaFechar(sub, N);
    const condicao = p.alvo ? pTrig(N, p.alvo.t) : 0;
    corpo = (
      <>
        <section className="panel">
          <h2>
            <span className="passo-n">1</span>Seu grupo de dezenas
            <Ajuda topico="pool" />
          </h2>
          <p className="desc num">
            Recomendado: <b>{f ? f.grupo : 18} dezenas</b>. O grupo já vem montado com as mais sorteadas; toque em "Eu escolho" para marcar as suas.
          </p>
          <Grupo {...q} />
          {p.alvo && N >= p.alvo.t && (
            <p className="desc num">
              A condição ({p.alvo.t === 15 ? 'as 15 sorteadas' : `${p.alvo.t} das sorteadas`} no seu grupo de {N}) acontece em <b>{PCT(condicao)}</b> dos concursos
              {condicao > 0 && condicao < 0.5 ? `, cerca de 1 vez a cada ${NUM(Math.round(1 / condicao))}` : ''}. Fora dela, os jogos ainda podem premiar, sem garantia.
            </p>
          )}
          {p.alvo && N < p.alvo.t && <div className="note warn">Esta garantia precisa de um grupo com pelo menos {p.alvo.t} dezenas.</div>}
        </section>
        <section className="panel">
          <h2>
            <span className="passo-n">2</span>Quanto quer gastar
            <Ajuda topico="orcamento" />
          </h2>
          <p className="desc num">
            {jogos
              ? `Com ${N} dezenas, a garantia fecha com cerca de ${plural(jogos, 'jogo', 'jogos')} (${BRL(jogos * BASE)}).`
              : `Com ${N} dezenas o sistema monta a melhor garantia que couber no valor e mostra quanto dela ficou fechada.`}
          </p>
          <Valor {...q} />
        </section>
        <Secao titulo="Opções avançadas" extra="opcional">
          <Fixas {...q} />
          <Premios {...q} />
        </Secao>
      </>
    );
  } else
    corpo = (
      <>
        {p.sempre.estado === 'erro' ? (
          <div className="note warn pilha-p" role="alert">
            <span>
              Não deu para carregar os jogos deste modo agora{p.sempre.erro ? ` (${p.sempre.erro.replace(/\.$/, '')})` : ''}. Confira a internet e toque em Tentar de novo; se continuar, use Espalhar por enquanto.
            </span>
            <button type="button" className="btn ghost" onClick={p.carregarSempre}>
              Tentar de novo
            </button>
          </div>
        ) : (
          <>
            <section className="panel">
              {info ? (
                <p className="leitura num">
                  São <b>{plural(info.quantidade, 'jogo', 'jogos')}</b>, que custam <b>{BRL(info.custo)}</b> por concurso. Em qualquer sorteio, pelo menos um deles faz {info.minimo} pontos.
                </p>
              ) : (
                <p className="desc">Calculando quantos jogos são necessários…</p>
              )}
            </section>
            {info && (
              <div className="note warn">
                <b>Leia antes: </b>
                {info.observacao || `A garantia é de ${info.minimo} pontos (${BRL(info.premioMinimo)}) em todo concurso, mas o conjunto custa mais do que isso.`}
              </div>
            )}
          </>
        )}
        {sub === 'preferidas' && (
          <section className="panel">
            <h2>
              Suas dezenas preferidas
              <span className="secao-extra">{nPreferidas ? plural(nPreferidas, 'marcada', 'marcadas') : 'nenhuma'}</span>
            </h2>
            <p className="desc">Toque nas dezenas que você gostaria de ver mais vezes. A garantia continua a mesma.</p>
            <Volante rotulo="Dezenas preferidas" mask={p.preferidasMask} click={p.setPreferidasMask} />
            {nPreferidas > 0 && (
              <button type="button" className="btn texto" onClick={() => p.setPreferidasMask(0)}>
                Limpar preferidas
              </button>
            )}
          </section>
        )}
      </>
    );

  let resumo;
  if (sempre) resumo = `${info ? info.minimo : 11} pontos garantidos em todo concurso`;
  else if (tipo === 'fechamento') resumo = `Garantia ${p.nome} · grupo de ${p.poolNums.length} dezenas${nFixas ? ` · ${plural(nFixas, 'fixa', 'fixas')}` : ''}`;
  else resumo = `${p.nome} · ${p.poolNums.length === 25 ? 'todas as 25 dezenas' : `grupo de ${p.poolNums.length} dezenas`}${nFixas ? ` · ${plural(nFixas, 'fixa', 'fixas')}` : ''}`;
  const semPreferidas = sub === 'preferidas' && nPreferidas === 0;

  return (
    <div className="pilha">
      {cabeca}
      {corpo}
      {erro}
      <section className="panel barra-acao noprint">
        <div className="barra-resumo">{semPreferidas ? 'Marque pelo menos uma dezena preferida' : resumo}</div>
        <button type="button" className="btn grande" disabled={p.busy || (sempre && p.sempre.estado !== 'ok') || semPreferidas} onClick={p.optimize}>
          {rotuloBotao}
        </button>
      </section>
    </div>
  );
}
