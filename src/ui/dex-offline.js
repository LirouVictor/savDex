// A Dex geral guardada inteira neste aparelho. Quem baixa é o service worker (src/sw-template.js), que também a atualiza.

const CACHE = 'qsv-dex-v1', LISTA = '/dex/offline.json'; // mesmos nomes do service worker

export const daParaGuardar = () => typeof navigator !== 'undefined' && 'serviceWorker' in navigator && 'caches' in window;

/** @returns {Promise<{ guardada: boolean, mb: number|null }>} `mb` = quanto se baixa; null sem internet */
export async function situacao() {
  const guardada = !!(await caches.match(LISTA, { cacheName: CACHE }));
  if (guardada) return { guardada, mb: null };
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
export const apagar = () => caches.delete(CACHE);
