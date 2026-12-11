// Navegação por endereço (#/modulo/tela): cada menu é uma tela com link próprio e o botão
// "voltar" do celular funciona.

import { useEffect, useState } from 'react';

const ler = () => window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);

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
  return { modulo: partes[0] || '', tela: partes[1] || '' };
}

export function irPara(modulo = '', tela = '') {
  window.location.hash = '/' + [modulo, tela].filter(Boolean).join('/');
}
