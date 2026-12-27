// A Dex geral guardada inteira neste aparelho. Quem baixa é o service worker (src/sw-template.js), que também a atualiza.

const CACHE = 'qsv-dex-v1', LISTA = '/dex/offline.json', IMAGENS = 'qsv-dex-imagens-v1'; // mesmos nomes do service worker

export const daParaGuardar = () => typeof navigator !== 'undefined' && 'serviceWorker' in navigator && 'caches' in window;

/** @returns {Promise<{ guardada: boolean, mb: number|null, faltam?: number }>} `mb` = quanto se baixa; null sem internet. `faltam` = imagens ainda não guardadas */
export async function situacao() {
  const guardada = !!(await caches.match(LISTA, { cacheName: CACHE }));
  if (guardada) {
    const lista = await caches.match('/dex/dados/imagens.json', { cacheName: CACHE });
    const [todas, tenho] = await Promise.all([lista ? lista.json() : [], caches.open(IMAGENS).then(c => c.keys())]);
    return { guardada, mb: null, faltam: Math.max(0, todas.length - tenho.length) };
  }
  const mb = await fetch(LISTA).then(r => (r.ok ? r.json() : null)).then(l => (l ? l.mb : null)).catch(() => null);
  return { guardada, mb };
}

/** @param {(parte: number) => void} avisar de 0 a 1 */
export async function guardar(avisar) {
  const { active } = await navigator.serviceWorker.ready;
  await new Promise((ok, falhou) => {
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = ({ data }) => {
      if (data.pronto) ok(); else if (data.erro) falhou(new Error('a Dex não foi guardada inteira')); else avisar(data.feito / data.total);
    };
    active.postMessage('guardar-dex', [port2]);
  });
}
export const apagar = () => Promise.all([caches.delete(CACHE), caches.delete(IMAGENS)]);
