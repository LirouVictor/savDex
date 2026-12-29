// Service worker (gerado no build a partir de src/sw-template.js, por site/publicar.mjs).
// - App: na instalação, só o essencial (PRECACHE); navegação responde do cache e atualiza em segundo plano.
// - Pacotes sob demanda (LAZY: tabelas de cada jogo, IA, outros idiomas…): guardados na primeira vez que forem usados,
//   num cache que passa de uma versão para a outra (os nomes têm hash) e perde o que saiu do build.
// - Sprites (public/sprites e, de reserva, PokeAPI/sprites): cache-first, guardando os que já foram vistos para uso offline.
// - Dex geral (/dex/): a página vem da internet e fica guardada; sem internet, abre a que já foi vista. Quem toca em
//   "Guardar a Dex" (src/pecas/DexOffline.jsx) baixa os dados de todas num pacote, e aí qualquer página abre.
// - Compartilhar (share_target do manifest): recebe o .sav enviado por outro app, guarda e abre a página.

const VERSION = '__VERSION__';
const PRECACHE = __PRECACHE__;
const LAZY = __LAZY__;
const APP_CACHE = 'qsv-app-' + VERSION;
const LAZY_CACHE = 'qsv-lazy-v1';
const SPRITE_CACHE = 'qsv-sprites-v1';
const MAX_SPRITES = 1500;
// Páginas da Dex geral já abertas. Valem só nesta versão: elas pedem arquivos que a próxima pode não ter
const VISTAS_CACHE = 'qsv-dex-vistas-' + VERSION;
const MAX_VISTAS = 80;
// A Dex guardada inteira, com a lista do que está nela. Mesmos nomes de src/ui/dex-offline.js
const DEX_CACHE = 'qsv-dex-v1';
// Uma lista para cada idioma guardado; o que todos usam (nomes, golpes, imagens, códigos) está em todas
const DEX_LISTAS = { pt: '/dex/offline.json', en: '/dex/en/offline.json', es: '/dex/es/offline.json' };
const raizDe = pathname => /^\/dex\/(?:(?:en|es)\/)?/.exec(pathname)[0];
const idiomaDe = pathname => Object.keys(DEX_LISTAS).find(l => DEX_LISTAS[l] === `${raizDe(pathname)}offline.json`);
// Sprites e ícones da Dex guardada. À parte de SPRITE_CACHE, que descarta os mais antigos
const DEX_IMAGENS = 'qsv-dex-imagens-v1';
const ESPERA = 4000;
const SPRITES_DAQUI = '/sprites/';
const SPRITE_PREFIX = 'https://raw.githubusercontent.com/PokeAPI/sprites/';
// Mesmos nomes de src/main.js
const SHARE_CACHE = 'qsv-share';
const SHARE_KEY = './shared-save';

self.addEventListener('install', event => {
  event.waitUntil(caches.open(APP_CACHE).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if ((key.startsWith('qsv-app-') && key !== APP_CACHE) || (key.startsWith('qsv-dex-vistas-') && key !== VISTAS_CACHE)) await caches.delete(key);
    }
    // Pacotes sob demanda que não existem mais nesta versão
    const lazy = await caches.open(LAZY_CACHE);
    const keep = new Set(LAZY.map(f => new URL(f, self.registration.scope).href));
    for (const req of await lazy.keys()) if (!keep.has(req.url)) await lazy.delete(req);
    await self.clients.claim();
  })());
});

async function aparar(cache, max) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

// Para um arquivo que não existe, o Cloudflare pode responder a página inicial com 200: ela não pode ficar guardada como sprite
const ehImagem = res => (res.headers.get('content-type') || '').startsWith('image/');

async function spriteFirst(request) {
  const cache = await caches.open(SPRITE_CACHE);
  const hit = await cache.match(request) || await caches.match(request.url, { cacheName: DEX_IMAGENS });
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok && ehImagem(res)) {
    await cache.put(request, res.clone());
    aparar(cache, MAX_SPRITES);
  }
  return res;
}

async function appFirst(request, event) {
  const cache = await caches.open(APP_CACHE);
  const isNav = request.mode === 'navigate';
  const key = isNav ? './' : request;
  const hit = await cache.match(key, { ignoreSearch: isNav }) || (isNav ? null : await caches.match(request, { cacheName: LAZY_CACHE }) || await caches.match(request, { cacheName: DEX_CACHE }));
  // Fora do essencial (pacotes sob demanda): guardado no cache que passa de uma versão para a outra
  const target = isNav || PRECACHE.some(f => new URL(f, self.registration.scope).href === request.url) ? cache : await caches.open(LAZY_CACHE);
  const update = () => fetch(request).then(res => {
    if (res.ok) target.put(key, res.clone());
    return res;
  });
  if (hit) {
    // Arquivos do build têm hash no nome e não mudam; só a página é atualizada em segundo plano.
    if (isNav) event.waitUntil(update().catch(() => {}));
    return hit;
  }
  return update();
}

/** A lista do que está guardado num idioma, ou nada. */
const guardada = async lang => { const r = await caches.match(DEX_LISTAS[lang], { cacheName: DEX_CACHE }); return r && r.json(); };
/** Um arquivo da Dex guardada; só vale se a lista do idioma chegou inteira. As listas de nomes servem a todos. */
const daGuardada = async url => {
  const listas = /^\/dex\/dados\//.test(url) ? Object.keys(DEX_LISTAS) : [idiomaDe(url)];
  for (const l of listas) if (await caches.match(DEX_LISTAS[l], { cacheName: DEX_CACHE })) { const r = await caches.match(url, { cacheName: DEX_CACHE }); if (r) return r; }
  return null;
};

/** Página ou lista da Dex geral: da internet, ou o que houver guardado se ela falhar ou demorar. */
async function dex(request, event) {
  const { pathname } = new URL(request.url);
  const pagina = pathname.endsWith('/');
  const rede = fetch(request).then(res => {
    if (res.ok && res.type === 'basic') {
      const copia = res.clone();
      event.waitUntil(caches.open(VISTAS_CACHE).then(async c => { await c.put(pathname, copia); await aparar(c, MAX_VISTAS); }).catch(() => {}));
    }
    return res;
  });
  const daqui = async () => await caches.match(pathname, { cacheName: VISTAS_CACHE }) || await daGuardada(pathname)
    || (/^\/dex\/(?:(?:en|es)\/)?(pokemon|golpes|habilidades|itens)\/[^/]+\/$/.test(pathname) ? await daGuardada(`${raizDe(pathname)}avulsa/`) : null);
  try {
    const res = await Promise.race([rede, new Promise(ok => setTimeout(ok, ESPERA))]);
    if (res) return res;
    // Conexão lenta: o que já está aqui, se houver; senão, espera
    return await daqui() || await rede;
  } catch (e) {
    rede.catch(() => {});
    const r = await daqui() || (pagina && request.mode === 'navigate' ? await caches.match(`${raizDe(pathname)}sem-internet/`, { cacheName: APP_CACHE }) : null);
    if (r) return r;
    throw e;
  }
}

let guardando = null;
/** Baixa o que falta ou mudou da Dex inteira. A lista entra por último: sem ela, a Dex não conta como guardada. */
async function guardarDex(lang, avisar = () => {}) {
  await guardarDados(lang, (feito, total) => avisar({ feito, total: total * 2 }));
  await guardarImagens((feito, total) => avisar({ feito: total + feito, total: total * 2 }));
}
async function guardarDados(lang, avisar) {
  const lista = DEX_LISTAS[lang];
  const nova = await fetch(lista, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); });
  const velha = await guardada(lang);
  if (velha && velha.v === nova.v) return;
  const cache = await caches.open(DEX_CACHE), outras = await Promise.all(Object.keys(DEX_LISTAS).filter(l => l !== lang).map(guardada));
  const temNoutra = (f, v) => outras.some(o => o?.arquivos[f] && (!v || o.arquivos[f] === v));
  // As páginas ficam para o fim: se a internet cair no meio, as antigas ainda acham os arquivos delas
  const falta = Object.keys(nova.arquivos).filter(f => velha?.arquivos[f] !== nova.arquivos[f] && !temNoutra(f, nova.arquivos[f])).sort((a, b) => a.endsWith('/') - b.endsWith('/'));
  let feito = 0;
  const um = async f => {
    const res = await fetch(f, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`${f}: HTTP ${res.status}`);
    await cache.put(f, res);
    avisar(++feito, falta.length);
  };
  const paginas = falta.filter(f => f.endsWith('/')), resto = falta.filter(f => !f.endsWith('/'));
  for (const l of [resto, paginas]) for (let i = 0; i < l.length; i += 6) await Promise.all(l.slice(i, i + 6).map(um));
  await cache.put(lista, new Response(JSON.stringify(nova), { headers: { 'content-type': 'application/json' } }));
  for (const req of await cache.keys()) { const p = new URL(req.url).pathname; if (!Object.values(DEX_LISTAS).includes(p) && !nova.arquivos[p] && !temNoutra(p)) await cache.delete(req); }
}
/** Parte das imagens é de outro site: as que falharem ficam para a próxima, sem perder a Dex. */
async function guardarImagens(avisar) {
  const urls = (await (await caches.match('/dex/dados/imagens.json', { cacheName: DEX_CACHE })).json()).map(u => new URL(u, self.location.origin).href);
  const cache = await caches.open(DEX_IMAGENS), tenho = new Set((await cache.keys()).map(r => r.url));
  const falta = urls.filter(u => !tenho.has(u)).reverse(), total = falta.length;
  let feito = 0, seguidas = 0;
  const fila = async () => {
    // Muitas falhas seguidas: sem internet, ou o site recusou
    while (falta.length && seguidas < 20) {
      const u = falta.pop();
      try {
        const res = await fetch(u);
        // 404 também fica guardado: há ícone que o PokeAPI não tem, e a tela usa o sprite grande no lugar
        if (!res.ok && res.status !== 404) throw new Error(`HTTP ${res.status}`);
        if (res.ok && !ehImagem(res)) throw new Error('não é imagem');
        await cache.put(u, res);
        seguidas = 0;
      } catch { seguidas++; }
      avisar(++feito, total);
    }
  };
  await Promise.all(Array.from({ length: 12 }, fila));
  const vale = new Set(urls);
  for (const u of tenho) if (!vale.has(u)) await cache.delete(u);
}
const guardarUmaVez = (lang, avisar) => (guardando ||= guardarDex(lang, avisar).finally(() => { guardando = null; }));

self.addEventListener('message', event => {
  const porta = event.ports[0];
  // 'guardar-dex' é como pede a página de uma versão anterior, que só tinha português
  const lang = event.data === 'guardar-dex' ? 'pt' : event.data?.guardarDex;
  if (!DEX_LISTAS[lang] || !porta) return;
  event.waitUntil(guardarUmaVez(lang, m => porta.postMessage(m)).then(() => porta.postMessage({ pronto: true }), () => porta.postMessage({ erro: true })));
});

// Quem guardou a Dex recebe a versão nova dela, uma conferida a cada vez que o service worker acorda
let conferiu = false;
async function conferirDex() {
  if (conferiu) return;
  conferiu = true;
  for (const lang of Object.keys(DEX_LISTAS)) if (await guardada(lang)) await guardarUmaVez(lang);
}

// O arquivo compartilhado chega num POST multipart. Fica num cache só até a página abrir e ler.
async function receiveShare(request) {
  try {
    const file = (await request.formData()).get('save');
    if (file && typeof file !== 'string') {
      const cache = await caches.open(SHARE_CACHE);
      await cache.put(SHARE_KEY, new Response(file, { headers: { 'x-file-name': encodeURIComponent(file.name || 'save.sav') } }));
    }
  } catch { /* a página abre normalmente e mostra a tela inicial */ }
  return Response.redirect('./?shared=1', 303);
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method === 'POST' && new URL(request.url).pathname.endsWith('/share')) {
    event.respondWith(receiveShare(request));
    return;
  }
  if (request.method !== 'GET') return;
  if (request.url.startsWith(SPRITE_PREFIX)) { event.respondWith(spriteFirst(request)); return; }
  const { origin, pathname } = new URL(request.url);
  if (origin !== location.origin) return;
  if (pathname.startsWith(SPRITES_DAQUI)) { event.respondWith(spriteFirst(request)); return; }
  // A Dex geral são páginas de verdade: responder com a página inicial as esconderia
  if (pathname.startsWith('/dex/')) {
    if (Object.values(DEX_LISTAS).includes(pathname)) return;
    event.respondWith(dex(request, event));
    if (request.mode === 'navigate') event.waitUntil(conferirDex().catch(() => {}));
    return;
  }
  event.respondWith(appFirst(request, event));
});
