// Cliente HTTP do backend. Toda chamada devolve o JSON da resposta ou lança um erro com
// a mensagem pronta para mostrar ao usuário.

async function chamar(caminho, opcoes) {
  let resposta;
  try {
    resposta = await fetch('/api' + caminho, opcoes);
  } catch {
    throw new Error('Não foi possível falar com o servidor. Verifique a conexão e tente de novo.');
  }
  let corpo = null;
  try {
    corpo = await resposta.json();
  } catch {
    // resposta sem JSON (erro de infraestrutura)
  }
  if (!resposta.ok) throw new Error(corpo?.erro || `O servidor respondeu com erro ${resposta.status}.`);
  return corpo;
}

export const get = (caminho) => chamar(caminho);
export const post = (caminho, dados) =>
  chamar(caminho, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados) });
