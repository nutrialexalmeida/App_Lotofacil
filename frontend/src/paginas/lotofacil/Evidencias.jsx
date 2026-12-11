import { useEffect, useState } from 'react';
import Secao from '../../componentes/Secao.jsx';
import { DEC, NUM, PCT } from '../../lib/formatos.js';
import { buscarEvidencias } from '../../servicos/lotofacil.js';

let guardado = null; // a resposta não muda durante a visita

// Cartão "Dá para prever?": regras populares testadas no histórico contra o acaso (média 9).
// A conclusão fica visível mesmo com o cartão fechado; a lista abre no toque.
export default function Evidencias() {
  const [dados, setDados] = useState(guardado);
  const [erro, setErro] = useState('');
  useEffect(() => {
    if (guardado) return;
    let vivo = true;
    buscarEvidencias()
      .then((d) => {
        guardado = d;
        if (vivo) setDados(d);
      })
      .catch((e) => vivo && setErro(e.message));
    return () => {
      vivo = false;
    };
  }, []);

  const media = dados?.teorico?.mediaAcertos ?? 9;
  const resumo = dados ? (
    <p className="pequeno">{dados.conclusao}</p>
  ) : erro ? (
    <p className="erro-leve">Este teste não está disponível agora ({erro}). Tente de novo mais tarde.</p>
  ) : (
    <p className="desc">Conferindo o histórico…</p>
  );
  const lista = Array.isArray(dados?.estrategias) ? dados.estrategias : [];
  const u = dados?.uniformidade;

  return (
    <Secao titulo="Dá para prever?" ajuda="evidencias" resumo={resumo} abertaNoComputador extra={dados?.concursos ? `${NUM(dados.concursos)} concursos` : null}>
      {lista.length > 0 && (
        <div>
          <p className="desc">Média de pontos de cada regra, jogando um jogo por concurso. Por puro acaso, a média é {DEC(media)}.</p>
          {lista.map((e) => {
            const igual = !e.significativo;
            return (
              <div key={e.id} className="estrategia">
                <span className="estrategia-nome">{e.nome}</span>
                <span className="estrategia-media">
                  {DEC(e.mediaAcertos)} pts {igual ? <span className="pill">igual ao acaso</span> : <span className="pill disputa muito">{e.mediaAcertos > media ? 'acima do acaso' : 'abaixo do acaso'}</span>}
                </span>
                <div className="estrategia-linha" aria-hidden="true">
                  <div className="barwrap">
                    <div className={'bar' + (igual ? ' neutra' : '')} style={{ width: `${Math.min(100, (e.mediaAcertos / 15) * 100)}%` }} />
                    <div className="risco" style={{ left: `${(media / 15) * 100}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
          <p className="desc">O traço preto marca a média do acaso ({DEC(media)} pontos).</p>
        </div>
      )}
      {u && (
        <div className="note">
          <b>As dezenas saem por igual? </b>
          {u.leitura}
          {u.maisSorteada && u.menosSorteada && (
            <>
              {' '}
              A que mais saiu foi a {String(u.maisSorteada.dezena).padStart(2, '0')} ({NUM(u.maisSorteada.vezes)} vezes); a que menos saiu, a {String(u.menosSorteada.dezena).padStart(2, '0')} ({NUM(u.menosSorteada.vezes)}).
            </>
          )}
          {typeof u.pValor === 'number' && <span className="suave"> (teste estatístico: p {u.pValor < 0.001 ? '< 0,001' : '= ' + DEC(u.pValor, 3)})</span>}
        </div>
      )}
      {typeof dados?.teorico?.chance11 === 'number' && <p className="desc">Para comparar: um jogo qualquer faz 11 pontos ou mais em {PCT(dados.teorico.chance11)} dos concursos.</p>}
    </Secao>
  );
}
