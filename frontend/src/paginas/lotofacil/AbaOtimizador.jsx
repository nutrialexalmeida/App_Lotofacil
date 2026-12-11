import Ajuda from '../../componentes/Ajuda.jsx';
import Secao from '../../componentes/Secao.jsx';
import Volante from '../../componentes/Volante.jsx';
import PrimeirosPassos from '../../componentes/PrimeirosPassos.jsx';
import { BRL, DZ, NUM, PCT } from '../../lib/formatos.js';
import { BASE, Cb, TOTAL, pTrig } from '../../lib/probabilidade.js';
import { popcount } from '../../lib/mascaras.js';

const MODOS = [
  { id: 'spread', nome: 'Espalhar', frase: 'Jogos bem diferentes entre si. É o que dá mais chance de premiar.', ajuda: 'espalhar' },
  { id: 'wheel', nome: 'Fechamento', frase: 'Garante um mínimo de pontos se o sorteio cair dentro do seu grupo de dezenas.', ajuda: 'fechamento' },
  { id: 'always', nome: 'Pontuar sempre', frase: 'Faz pelo menos 11 pontos em todo concurso. O número de jogos é fixo.', ajuda: 'pontuarSempre' },
];
const OBJETIVOS = [
  { id: 'premiar', nome: 'Premiar mais vezes', frase: 'Mais concursos com algum prêmio, mesmo que pequeno.' },
  { id: 'valor', nome: 'Buscar prêmios maiores', frase: 'Jogos menos comuns: se ganhar, divide com menos gente.' },
];
const METODOS = [
  ['freq', 'Mais sorteadas'],
  ['balanced', 'Equilibrado'],
  ['random', 'Ao acaso'],
  ['manual', 'Eu escolho'],
];
const VALORES = [17.5, 35, 70, 105];
const PASSOS = ['Diga quanto quer gastar.', 'Escolha como quer jogar (ou deixe como está).', 'Toque em Gerar. Os jogos aparecem prontos para copiar.'];

/** Cartões de escolha única (um por opção), cada um com nome e uma frase. */
function Cartoes({ rotulo, opcoes, valor, aoEscolher, dois }) {
  return (
    <div className={'modos' + (dois ? ' dois' : '')} role="radiogroup" aria-label={rotulo}>
      {opcoes.map((o) => (
        <div key={o.id} className="modo">
          <button type="button" role="radio" aria-checked={valor === o.id} className="modo-area" onClick={() => aoEscolher(o.id)}>
            <b>
              <i className="modo-marca" aria-hidden="true" />
              {o.nome}
            </b>
            <span>{o.frase}</span>
          </button>
          {o.ajuda ? <Ajuda topico={o.ajuda} /> : null}
        </div>
      ))}
    </div>
  );
}

// Tela "Montar": 1. quanto gastar → 2. como jogar → 3. gerar. O que é opcional fica em
// "Opções avançadas".
export default function AbaOtimizador(p) {
  const sempre = p.strategy === 'always';
  const info = p.sempre.info;
  const nFixas = popcount(p.fixedMask);
  const nPreferidas = popcount(p.preferidasMask);
  const plural = (n, um, varios) => `${NUM(n)} ${n === 1 ? um : varios}`;

  let rotuloBotao;
  let resumo;
  if (p.busy) rotuloBotao = 'Gerando…';
  else if (sempre) rotuloBotao = info ? `Gerar ${plural(info.quantidade, 'jogo', 'jogos')} por ${BRL(info.custo)}` : 'Gerar jogos';
  else rotuloBotao = `Gerar ${plural(p.B, 'jogo', 'jogos')} por ${BRL(p.custoConcurso)}`;
  if (sempre) resumo = 'Pontuar sempre: 11 pontos garantidos em todo concurso';
  else
    resumo =
      (p.strategy === 'wheel' ? 'Fechamento' : 'Espalhar') +
      ` · grupo de ${p.poolNums.length} dezenas` +
      (nFixas ? ` · ${plural(nFixas, 'fixa', 'fixas')}` : '');

  return (
    <div className="pilha">
      <div className="titulo-tela">
        <h1>Monte seus jogos</h1>
        <p>Diga quanto quer gastar e toque em Gerar. O resto já vem preenchido e é opcional.</p>
        <Ajuda topico="lotofacil" rotulo="Como funciona" />
      </div>
      <PrimeirosPassos modulo="lotofacil" passos={PASSOS} />

      <section className="panel">
        <h2>
          <span className="passo-n">1</span>Quanto quer gastar
          <Ajuda topico="orcamento" />
        </h2>
        {sempre ? (
          <p className="desc">
            No modo <b>Pontuar sempre</b> o valor é fixo: {info ? <b className="num">{plural(info.quantidade, 'jogo', 'jogos')} por {BRL(info.custo)}</b> : 'é o custo do conjunto de jogos que fecha a garantia'}. Para
            escolher o valor, use Espalhar ou Fechamento.
          </p>
        ) : p.inputMode === 'jogos' ? (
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
            <div className="chips" role="group" aria-label="Valores prontos">
              {VALORES.map((v) => (
                <button key={v} type="button" className={'chip' + (p.orcamento === v ? ' on' : '')} onClick={() => p.setOrcamento(v)}>
                  {BRL(v)}
                </button>
              ))}
            </div>
            <p className="desc num">
              Dá para <b>{plural(p.B, 'jogo', 'jogos')}</b> de R$ 3,50 ({BRL(p.custoConcurso)}).
            </p>
            <button type="button" className="btn texto" onClick={() => p.setInputMode('jogos')}>
              Prefiro informar o número de jogos
            </button>
          </>
        )}
        {!sempre && p.maxDistinct < p.B && (
          <div className="note warn">
            Com o grupo de {p.poolNums.length} dezenas{nFixas ? ` e ${plural(nFixas, 'fixa', 'fixas')}` : ''} só existem <b>{NUM(p.maxDistinct)}</b> jogos diferentes, menos que os {p.B} pedidos. Aumente o
            grupo em "Opções avançadas" ou diminua o valor.
          </div>
        )}
      </section>

      <section className="panel">
        <h2>
          <span className="passo-n">2</span>Como quer jogar
        </h2>
        <Cartoes rotulo="Como quer jogar" opcoes={MODOS} valor={p.strategy} aoEscolher={p.setStrategy} />

        {p.strategy === 'wheel' && (
          <p className="desc num">
            Seu grupo tem <b>{p.poolNums.length} dezenas</b>: {p.poolNums.map(DZ).join(' ')}. Para trocar, abra "Opções avançadas".
          </p>
        )}

        {sempre && (
          <>
            {p.sempre.estado === 'carregando' && <p className="desc">Calculando quantos jogos são necessários…</p>}
            {p.sempre.estado === 'erro' && (
              <p className="erro-leve">
                Este modo não está disponível agora.{' '}
                <button type="button" className="btn texto" style={{ display: 'inline', minHeight: 0 }} onClick={p.carregarSempre}>
                  Tentar de novo
                </button>
              </p>
            )}
            {info && (
              <>
                <p className="leitura num">
                  São <b>{plural(info.quantidade, 'jogo', 'jogos')}</b>, que custam <b>{BRL(info.custo)}</b> por concurso. Em troca, pelo menos um deles faz {info.minimo} pontos
                  em qualquer sorteio.
                </p>
                <div className="note warn">
                  {info.observacao ||
                    `A garantia é de ${info.minimo} pontos (${BRL(info.premioMinimo)}) em todo concurso, mas o conjunto custa mais do que isso.`}
                </div>
              </>
            )}
            <Secao plana titulo="Dezenas preferidas" extra={nPreferidas ? plural(nPreferidas, 'marcada', 'marcadas') : 'opcional'}>
              <p className="desc">Marque as dezenas que você gostaria de ver mais vezes nos jogos. A garantia continua a mesma.</p>
              <Volante rotulo="Dezenas preferidas" mask={p.preferidasMask} click={p.setPreferidasMask} />
              {nPreferidas > 0 && (
                <button type="button" className="btn texto" onClick={() => p.setPreferidasMask(0)}>
                  Limpar preferidas
                </button>
              )}
            </Secao>
          </>
        )}

        {!sempre && (
          <>
            <div className="subtitulo">
              O que você prefere?
              <Ajuda topico="objetivo" />
            </div>
            <Cartoes dois rotulo="O que você prefere" opcoes={OBJETIVOS} valor={p.objetivo} aoEscolher={p.setObjetivo} />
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
          </>
        )}
      </section>

      <Secao titulo="Opções avançadas" extra="opcional">
        {!sempre && (
          <>
            <Secao plana titulo="Grupo de dezenas" extra={`${p.poolNums.length} dezenas`} ajuda="pool">
              <p className="desc">Os jogos são montados só com as dezenas deste grupo. Com as 25, ficam o mais espalhados possível.</p>
              <div className="chips" role="group" aria-label="Como escolher o grupo">
                {METODOS.map(([k, l]) => (
                  <button key={k} type="button" className={'chip' + (p.poolMethod === k ? ' on' : '')} onClick={() => p.setPoolMethod(k)}>
                    {l}
                  </button>
                ))}
              </div>
              {p.poolMethod === 'manual' ? (
                <>
                  <p className="desc">Toque nas dezenas para marcar ou desmarcar (mínimo de 15).</p>
                  <Volante rotulo="Grupo de dezenas" mask={p.poolMask} click={p.setPoolMask} />
                </>
              ) : (
                <>
                  <div>
                    <label className="rotulo" htmlFor="m-tamanho">Tamanho do grupo: {p.poolSize} dezenas</label>
                    <input id="m-tamanho" type="range" min="15" max="25" value={p.poolSize} onChange={(e) => p.setPoolSize(+e.target.value)} />
                  </div>
                  <Volante mask={p.poolMask} />
                  <p className="desc">Para Espalhar, use 25. Para Fechamento, de 16 a 20: acima disso a garantia precisa de jogos demais.</p>
                </>
              )}
              <p className="desc num">Com este grupo dá para montar até {NUM(p.maxDistinct)} jogos diferentes.</p>
            </Secao>

            <Secao plana titulo="Dezenas fixas" extra={nFixas ? plural(nFixas, 'fixa', 'fixas') : 'nenhuma'} ajuda="fixas">
              <p className="desc">Entram em todos os jogos. Escolha até 5, ou nenhuma.</p>
              <Volante rotulo="Dezenas fixas" fixa mask={p.fixedMask} click={(_, n) => p.toggleFixed(n)} />
              {nFixas > 0 && (
                <div className="note warn">
                  A chance de as {nFixas === 1 ? 'fixa sair' : nFixas + ' fixas saírem juntas'} é de {PCT(Cb[25 - nFixas][15 - nFixas] / TOTAL)}. Se uma falhar, todos os jogos perdem esse
                  ponto ao mesmo tempo.
                </div>
              )}
            </Secao>

            {p.strategy === 'wheel' && (
              <Secao plana titulo="Garantia do fechamento" extra={p.targetId === 'auto' ? 'automática' : 'escolhida'} ajuda="fechamento">
                <div>
                  <label className="rotulo" htmlFor="m-alvo">Qual garantia montar</label>
                  <select id="m-alvo" value={p.targetId} onChange={(e) => p.setTargetId(e.target.value)}>
                    <option value="auto">Automática: a melhor que couber em {plural(p.B, 'jogo', 'jogos')}</option>
                    {p.TARGETS.filter((t) => t.t <= p.poolNums.length).map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label} · acontece em {PCT(pTrig(p.poolNums.length, t.t))} dos concursos
                      </option>
                    ))}
                  </select>
                </div>
              </Secao>
            )}
          </>
        )}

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

        <Secao plana titulo="Voltar ao padrão">
          <p className="desc">Desfaz os ajustes e gera na hora a configuração de referência: {BRL(50)} ({Math.floor(50 / BASE)} jogos) espalhados nas 25 dezenas, sem fixas.</p>
          <button type="button" className="btn ghost" disabled={p.busy} onClick={p.calibrate}>
            Gerar com o padrão de R$ 50
          </button>
        </Secao>
      </Secao>

      {p.erroAcao && <div className="note warn" role="alert">{p.erroAcao}</div>}
      <section className="panel barra-acao noprint">
        <h2>
          <span className="passo-n">3</span>Gerar
        </h2>
        <div className="barra-resumo">{resumo}</div>
        <button type="button" className="btn grande" disabled={p.busy || (sempre && p.sempre.estado !== 'ok')} onClick={p.optimize}>
          {rotuloBotao}
        </button>
      </section>
    </div>
  );
}
