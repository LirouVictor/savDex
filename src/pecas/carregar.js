import { useEffect, useState } from 'preact/hooks';

/**
 * O que um pedaço da tela baixa ao aparecer. `demora` só vale depois de um instante: o que já estava baixado entra sem
 * piscar "Carregando…".
 * @returns {{ dados: any, erro: boolean, demora: boolean }}
 */
export function useCarregar(baixar) {
  const [r, setR] = useState({ dados: null, erro: false, demora: false });
  useEffect(() => {
    if (!baixar) return;
    let vale = true;
    const relogio = setTimeout(() => setR(x => ({ ...x, demora: true })), 150);
    const fim = x => { clearTimeout(relogio); if (vale) setR({ dados: null, erro: false, demora: false, ...x }); };
    Promise.resolve().then(baixar).then(dados => fim({ dados }), e => { console.error(e); fim({ erro: true }); });
    return () => { vale = false; clearTimeout(relogio); };
  }, []);
  return r;
}
