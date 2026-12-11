/** Erro causado por dados inválidos enviados pelo usuário (vira resposta HTTP 400). */
export class ErroDeEntrada extends Error {
  constructor(mensagem) {
    super(mensagem);
    this.name = 'ErroDeEntrada';
  }
}

export function exigir(condicao, mensagem) {
  if (!condicao) throw new ErroDeEntrada(mensagem);
}

export function inteiro(valor, nome, min, max) {
  const n = Number(valor);
  exigir(Number.isInteger(n) && n >= min && n <= max, `${nome} deve ser um número inteiro entre ${min} e ${max}.`);
  return n;
}
