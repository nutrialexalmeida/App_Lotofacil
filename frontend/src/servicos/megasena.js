import { get, post } from './api.js';

export const buscarConfigMega = () => get('/megasena/config');
export const criarBolao = (dados) => post('/megasena/bolao', dados);
