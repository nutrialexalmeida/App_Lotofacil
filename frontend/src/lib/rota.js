// Navegação por endereço (#/modulo/tela/sub): cada nível é uma tela com link próprio, e o botão
// "voltar" do navegador e o "‹ Voltar" do cabeçalho sobem um nível.

import { useEffect, useState } from 'react';

const ler = () => window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);

export function useRota() {
  const [partes, setPartes] = useState(ler);
  useEffect(() => {
    const aoMudar = () => {
      setPartes(ler());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', aoMudar);
    return () => window.removeEventListener('hashchange', aoMudar);
  }, []);
  return { modulo: partes[0] || '', tela: partes[1] || '', sub: partes[2] || '' };
}

export function irPara(...partes) {
  window.location.hash = '/' + partes.filter(Boolean).map(encodeURIComponent).join('/');
}
