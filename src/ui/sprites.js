// URLs de sprites e o que mostrar quando faltam. Os normais e os brilhantes ficam no próprio site (public/sprites, copiados
// do PokeAPI/sprites por tools/copiar-sprites.mjs), porque o GitHub recusa pedidos quando são muitos. Ele é a reserva deles,
// e a fonte dos ícones de menu, das insígnias e dos itens.

export const SPRITE_BASE = '/sprites/pokemon';
export const SPRITE_GITHUB = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';
const NOSSO_RE = /^(?:https?:\/\/[^/]+)?\/sprites\/pokemon\/((?:shiny\/)?[\w-]+\.png)$/;
/** O mesmo sprite no GitHub, para quando o do site falhar; `null` se a imagem não é um sprite do site. */
export const naReserva = url => { const m = NOSSO_RE.exec(url); return m ? `${SPRITE_GITHUB}/${m[1]}` : null; };

// Silhueta genérica original (pixel art 16×16), usada quando não há sprite correspondente.
export const SILHOUETTE = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">' +
  '<path fill="#7f879c" d="M6 2h4v1h1v1h1v3h1v4h-1v2h-1v1H5v-1H4v-2H3V7h1V4h1V3h1z"/>' +
  '<path fill="#fffaf0" d="M7 5h2v1h1v2H9v1H8V8h1V6H7v1H6V6h1zM8 10h1v1H8z"/></svg>');

export const spriteUrl = id => `${SPRITE_BASE}/${id}.png`;
/** Imagem de uma insígnia (sprites/badges/N.png no PokeAPI/sprites; números em parser/summary.js). */
export const badgeUrl = id => `${SPRITE_GITHUB.replace(/\/pokemon$/, '')}/badges/${id}.png`;
// Ícones de menu da Gen 8. O PokeAPI/sprites apagou a pasta generation-viii/icons em 2026-10-16 (commit 6e7928d,
// "remove stale sprites"; a nova sword-shield/icons não tem as espécies fora do Sword/Shield nem as megas): os ícones
// vêm do último commit que ainda tinha a pasta. Ícone que falhar cai no sprite grande (installImageFallback).
export const ICON_COMMIT = 'ba403973fdf9d0ac59175813861e6a1f8ed5020c';
export const iconUrl = id => `${SPRITE_GITHUB.replace('/master/', `/${ICON_COMMIT}/`)}/versions/generation-viii/icons/${id}.png`;
const ICON_RE = /\/versions\/generation-viii\/icons\/(\d+)\.png$/;

/** Sprite grande (96×96) para a espécie; silhueta se não houver correspondência. */
export function spriteSrc(sp, shiny = false) {
  if (!sp.spriteId) return SILHOUETTE;
  return shiny ? `${SPRITE_BASE}/shiny/${sp.spriteId}.png` : spriteUrl(sp.spriteId);
}

/** Ícone de menu para o PC: ícone da Gen 8 quando existe, senão o sprite reduzido. */
export function iconSrc(sp) {
  if (!sp.spriteId) return SILHOUETTE;
  return sp.hasIcon ? iconUrl(sp.spriteId) : spriteUrl(sp.spriteId);
}

const ESPERAS = [4, 8, 15, 30, 60, 60, 60, 60];
const RECUSAS = 3;
/**
 * Pede de novo os sprites que falharam. O GitHub, de onde eles vêm, recusa pedidos por um tempo (429) quando são muitos,
 * e a falha passa sozinha: sem isto, a silhueta ficava até recarregar a página. Um pedido por vez, com espera
 * crescente e parada depois de algumas recusas, para não prolongar o bloqueio.
 * @param {{ buscar?: typeof fetch, esperar?: (f: () => void, ms: number) => unknown }} [ambiente] trocado nos testes
 * @returns {(img: HTMLImageElement, url: string) => void} chame depois de pôr a silhueta em `img`
 */
export function criarRepetidor({ buscar = (...a) => fetch(...a), esperar = (f, ms) => setTimeout(f, ms) } = {}) {
  const fila = new Map(); // url → { imgs, vezes }
  const desistiu = new Set();
  const dono = new WeakMap(); // o Preact reaproveita a <img> para outro Pokémon: vale só o último pedido dela
  let marcado = false, rodada = 0;
  const vivas = (url, { imgs }) => [...imgs].filter(i => i.isConnected && dono.get(i) === url && i.src === SILHOUETTE);
  const marcar = () => {
    if (marcado || !fila.size) return;
    marcado = true;
    esperar(rodar, ESPERAS[Math.min(rodada, ESPERAS.length - 1)] * 1000);
  };
  async function rodar() {
    let recusas = 0, veio = false;
    for (const [url, item] of [...fila]) {
      if (recusas >= RECUSAS) break;
      if (!vivas(url, item).length) { fila.delete(url); continue; }
      let status = 0;
      // `reload`: o navegador pode ter guardado a recusa, que vem com validade de 5 minutos
      try { status = (await buscar(url, { cache: 'reload' })).status; } catch { /* sem internet */ }
      fila.delete(url);
      if (status === 200) { veio = true; desistiu.add(url); for (const i of vivas(url, item)) i.src = url; }
      else if (status === 404 || ++item.vezes >= ESPERAS.length) desistiu.add(url); // não existe, ou já se tentou bastante
      else { recusas++; fila.set(url, item); } // vai para o fim: na próxima, os outros têm a vez
    }
    rodada = veio ? 0 : rodada + 1;
    marcado = false;
    marcar();
  }
  return (img, url) => {
    dono.set(img, url);
    if (desistiu.has(url)) return;
    const item = fila.get(url) || { imgs: new Set(), vezes: 0 };
    item.imgs.add(img);
    fila.set(url, item);
    if (fila.size === 1 && !marcado) rodada = 0;
    marcar();
  };
}

/** Se uma imagem de sprite falhar (offline, 404), troca pela silhueta e tenta de novo depois; a de uma insígnia, por um losango. */
export function installImageFallback(root = document) {
  const repetir = criarRepetidor();
  root.addEventListener('error', e => {
    const img = e.target;
    if (img instanceof HTMLImageElement && img.classList.contains('bdg')) {
      const pin = document.createElement('i');
      pin.className = `bdg bdg-pin ${img.classList.contains('off') ? 'off' : 'got'}`;
      img.replaceWith(pin);
      return;
    }
    if (!(img instanceof HTMLImageElement) || !img.dataset.sprite) return;
    const reserva = naReserva(img.src);
    if (reserva) { img.src = reserva; return; }
    // Ícone que falta: tenta o sprite grande da mesma forma antes da silhueta (vale para todas as telas).
    const icon = !img.dataset.next && ICON_RE.exec(img.src);
    const next = img.dataset.next || (icon ? spriteUrl(icon[1]) : '');
    const falhou = img.src;
    if (next && next !== img.src) { img.dataset.next = icon ? SILHOUETTE : ''; img.classList.remove('ico'); img.src = next; }
    else if (img.src !== SILHOUETTE) img.src = SILHOUETTE;
    if (img.src === SILHOUETTE && falhou.startsWith('http')) repetir(img, falhou);
  }, true);
}

/**
 * A janela da imagem que centraliza o desenho: [esquerda, topo, largura, altura], na proporção `ratio`. Na
 * horizontal, o centro fica a meio caminho entre o do contorno e o do peso do desenho: só pelo contorno, um rabo ou uma
 * asa fina empurra o corpo para o lado (Rayquaza). Na vertical vale só o contorno: pelo peso, uma cabeça grande empurra os
 * pés para fora da moldura (Calyrex). O desenho cabe sempre inteiro. `null` se a imagem está vazia.
 * @param {Uint8ClampedArray} px pixels RGBA
 */
export function fitWindow(px, W, H, ratio, minW, minH) {
  let x0 = W, y0 = H, x1 = -1, y1 = -1, n = 0, sx = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (px[(y * W + x) * 4 + 3] < 16) continue;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    n++; sx += x + 0.5;
  }
  if (!n) return null;
  x1++; y1++;
  const cx = ((x0 + x1) / 2 + sx / n) / 2, cy = (y0 + y1) / 2;
  let w = Math.max(minW, 2 * Math.max(cx - x0, x1 - cx) + 2), h = Math.max(minH, y1 - y0 + 2);
  if (w / h > ratio) h = w / ratio; else w = h * ratio;
  return [cx - w / 2, cy - h / 2, w, h];
}

/**
 * Centraliza o Pokémon nas imagens marcadas com `data-fit` (lista da Pokédex, barra do detalhe): o ícone de menu e o
 * sprite grande deixam o desenho num canto, com muita sobra. Ao carregar, acha a área desenhada (pixels não
 * transparentes) e mostra só uma janela centrada nela (`object-view-box`), do mesmo tamanho para todos os ícones,
 * para o tamanho de cada Pokémon continuar comparável; o que não cabe na janela é reduzido inteiro.
 * Com `data-centro` (sprite grande da página do Pokémon), só desloca a imagem, sem mudar o tamanho.
 */
export function installIconFit(root = document) {
  let ctx = null;
  root.addEventListener('load', e => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement) || !(img.hasAttribute('data-fit') || img.hasAttribute('data-centro'))) return;
    img.style.objectViewBox = img.style.translate = '';
    if (img.src.startsWith('data:')) return;
    const W = img.naturalWidth, H = img.naturalHeight;
    if (!W || !H || W > 128 || H > 128) return;
    try {
      ctx ||= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      ctx.canvas.width = W; ctx.canvas.height = H;
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(img, 0, 0);
      const px = ctx.getImageData(0, 0, W, H).data;
      // Janela com a proporção da imagem na tela. O mínimo mantém o tamanho comparável: Pokémon pequeno não cresce até parecer grande
      const ratio = img.clientWidth && img.clientHeight ? img.clientWidth / img.clientHeight : 1.2;
      const j = img.classList.contains('ico') ? fitWindow(px, W, H, ratio, 48, 40) : fitWindow(px, W, H, ratio, 50, 44);
      if (!j) return;
      const [l, t, w, h] = j; // pode passar da borda da imagem (inset negativo = área transparente)
      if (img.hasAttribute('data-centro')) {
        // Em pixels inteiros do sprite, para continuar nítido
        img.style.translate = `${Math.round(W / 2 - l - w / 2) / W * 100}% ${Math.round(H / 2 - t - h / 2) / H * 100}%`;
        return;
      }
      img.style.objectViewBox = `inset(${t.toFixed(1)}px ${(W - l - w).toFixed(1)}px ${(H - t - h).toFixed(1)}px ${l.toFixed(1)}px)`;
    } catch { /* sem CORS ou sem canvas: fica o recorte fixo do CSS */ }
  }, true);
}
