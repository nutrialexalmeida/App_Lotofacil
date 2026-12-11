import { get, post } from './api.js';

export const buscarConfigMega = () => get('/megasena/config');
export const criarBolao = (dados) => post('/megasena/bolao', dados);
/** Quanto volta, em média, de cada real apostado com o prêmio estimado informado. */
export const avaliarAcumulado = (premioEstimado, precoJogo) => post('/megasena/acumulado', { premioEstimado, precoJogo });
