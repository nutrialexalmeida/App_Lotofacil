import { useState } from 'react';
import Ajuda from '../../componentes/Ajuda.jsx';
import { BRL, DEC } from '../../lib/formatos.js';
import { avaliarAcumulado } from '../../servicos/megasena.js';

const PRONTOS = [3.5e6, 50e6, 100e6, 200e6];
const curto = (v) => (v >= 1e6 ? 'R$ ' + DEC(v / 1e6, v % 1e6 ? 1 : 0) + ' milhões' : BRL(v));

// "Vale mais a pena hoje?": com o prêmio estimado, quanto volta em média de cada real.
export default function Acumulado({ preco }) {
  const [premio, setPremio] = useState('');
  const [r, setR] = useState(null);
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function calcular(valor) {
    const v = Number(valor);
    if (!(v > 0)) {
      setErro('Digite o prêmio estimado em reais, só com números (por exemplo, 50000000 para 50 milhões).');
      return;
    }
    setErro('');
    setOcupado(true);
    try {
      const resp = await avaliarAcumulado(v, preco);
      if (!resp || typeof resp.retornoPorReal !== 'number') throw new Error('O servidor não devolveu a conta.');
      setR({ ...resp, premio: v });
    } catch (e) {
      setR(null);
      setErro(`Não deu para calcular agora: ${e.message}`);
    } finally {
      setOcupado(false);
    }
  }

  return (
    <>
      <div className="chips" role="group" aria-label="Prêmios prontos">
        {PRONTOS.map((v) => (
          <button
            key={v}
            type="button"
            className={'chip' + (Number(premio) === v ? ' on' : '')}
            onClick={() => {
              setPremio(String(v));
              calcular(v);
            }}
          >
            {curto(v)}
          </button>
        ))}
      </div>
      <div className="linha-campo">
        <div>
          <label className="rotulo" htmlFor="a-premio">Prêmio estimado do próximo concurso (R$)</label>
          <input id="a-premio" type="number" inputMode="numeric" min="0" step="100000" placeholder="50000000" value={premio} onChange={(e) => setPremio(e.target.value)} />
        </div>
        <button type="button" className="btn" disabled={ocupado} onClick={() => calcular(premio)}>
          {ocupado ? 'Calculando…' : 'Calcular'}
        </button>
      </div>
      {erro && (
        <p className="erro-leve" role="alert">
          {erro}
        </p>
      )}
      {r && (
        <div className="pilha-p">
          <p className="leitura num">
            Com prêmio de <b>{curto(r.premio)}</b>, voltam em média <b>{BRL(r.retornoPorReal)}</b> de cada R$ 1 apostado
            {r.aproximado ? <span className="pill" style={{ marginLeft: 8 }}>estimativa</span> : null}
          </p>
          {r.leitura && <p className="desc">{r.leitura}</p>}
          <p className="desc num">
            {typeof r.retornoPorRealSemSena === 'number' && <>Sem contar a sena, voltam {BRL(r.retornoPorRealSemSena)} por real. </>}
            {typeof r.pontoDeEquilibrio === 'number' && <>Voltaria R$ 1 por real com prêmio a partir de {curto(r.pontoDeEquilibrio)}.</>}
            <Ajuda topico="acumulado" />
          </p>
        </div>
      )}
    </>
  );
}
