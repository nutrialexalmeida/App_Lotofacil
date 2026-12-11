// Formatação de valores para exibição.

export const BRL = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const NUM = (v) => v.toLocaleString('pt-BR');
export const PCT = (v) => v >= 1 ? '100%' : (v * 100).toFixed(v < 0.01 && v > 0 ? 2 : 1).replace('.', ',') + '%';
export const PCT4 = (v) => {
  const x = v * 100;
  let s;
  if (x <= 0) return '0%';
  if (x >= 10) s = String(Math.round(x));
  else if (x >= 1) s = String(Math.round(x * 10) / 10);
  else if (x >= 0.01) s = x.toFixed(2);
  else s = x.toFixed(4);
  return s.replace('.', ',') + '%';
};
/** Número com casas decimais fixas, no formato brasileiro (9,00). */
export const DEC = (v, casas = 2) => v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
export const DZ = (n) => String(n).padStart(2, '0');
export const UM_EM = (p) => (p > 0 ? '1 em ' + NUM(Math.round(1 / p)) : '—');

export function baixarArquivo(nome, texto, tipo = 'text/csv') {
  const url = URL.createObjectURL(new Blob([texto], { type: tipo }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  a.click();
  URL.revokeObjectURL(url);
}

export async function copiarTexto(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    return false;
  }
}
