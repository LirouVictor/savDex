// Imagem da equipe (PNG) para compartilhar: desenhada num canvas, no próprio aparelho, no estilo escolhido nas
// Configurações e sempre no tema claro. Carregada só quando o usuário toca em "Imagem da equipe". Sprites e insígnias do
// PokeAPI/sprites (CORS liberado); sem internet, quem não estiver no cache vira silhueta, e a insígnia, losango.

import { spriteSrc, badgeUrl, fitWindow, naReserva, SILHOUETTE } from './sprites.js';
import { nome, t } from '../i18n.js';

// Medidas numa folha de 1080 de largura, desenhada no dobro (ESCALA): assim cada pixel do sprite, ampliado 2,5 vezes,
// ocupa 5 pixels inteiros. Com 2,5 na imagem final, eles sairiam de larguras diferentes.
const W = 1080, ESCALA = 2, AMPLIA = 2.5;
const PAD = 28, GAP = 16, CARD_H = 268, FOTO = 250, GOLPE_X = 652, GOLPE_W = 356, FOOT = 92;
const C = { bg: '#f6eedf', win: '#fffcf5', ink: '#1f2a44', strong: '#17233f', muted: '#5a6178', shiny: '#7a5300', poke: '#d8352b' };

const ESTILOS = {
  pixelado: {
    titulo: 'Silkscreen, ui-monospace, monospace', corpo: '"VT323 savDex", ui-monospace, monospace', maiusculas: true,
    pesos: { titulo: 400, corpo: 400, golpe: 400, etiqueta: 400, rotulo: 400 },
    // Tamanhos na folha. As divisões por *Adj descontam o size-adjust das fontes do site, que o canvas também aplica
    px: { nome: 64, sub: 40, tempo: 44, insig: 40, mon: 38, nivel: 30, tipo: 24, dado: 40, golpe: 42, pe: 40 }, corpoAdj: 1.28, tituloAdj: 1,
    head: '#22345c', headInk: '#fffaf0', headSub: '#c9d2ea', headWarn: '#ffc08f', headH: 260,
  },
  redondo: {
    titulo: '"Fredoka savDex", system-ui, sans-serif', corpo: '"Fredoka savDex", system-ui, sans-serif', maiusculas: false,
    pesos: { titulo: 600, corpo: 400, golpe: 500, etiqueta: 500, rotulo: 600 },
    px: { nome: 64, sub: 32, tempo: 44, insig: 38, mon: 40, nivel: 30, tipo: 24, dado: 29, golpe: 32, pe: 32 }, corpoAdj: 1.19, tituloAdj: 1.19,
    head: C.bg, headInk: C.ink, headSub: C.muted, headWarn: '#8f4818', headH: 264,
  },
};

/** Cores de cada tipo, lidas do CSS: a do cartão, a do fundo do sprite, e a da etiqueta com a letra dela. */
function typeColors(type) {
  const el = document.createElement('span');
  el.className = `t-${type || 'none'}`;
  el.style.display = 'none';
  el.style.setProperty('--dark-t', 'initial'); // o tipo Dark do tema claro, porque a imagem é sempre clara
  document.body.appendChild(el);
  const cs = getComputedStyle(el), v = (n, padrao) => cs.getPropertyValue(n).trim() || padrao;
  const viva = v('--tc', '#d5c8b0');
  const out = { card: mistura(viva, C.win, 0.62), soft: mistura(viva, C.win, 0.24), bg: v('--t', '#787560'), ink: v('--tf', '#fff') };
  el.remove();
  return out;
}

/** O color-mix do CSS (em sRGB), para o canvas de navegadores que não o aceitam. */
export function mistura(a, b, p) {
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [rgb(a), rgb(b)];
  return '#' + x.map((n, i) => Math.round(n * p + y[i] * (1 - p)).toString(16).padStart(2, '0')).join('');
}

function loadImage(src) {
  return new Promise(resolve => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Sprite shiny → normal → silhueta, como na interface. */
async function sprite(m) {
  const sp = m.species;
  for (const src of [spriteSrc(sp, m.shiny), spriteSrc(sp), SILHOUETTE]) {
    const reserva = naReserva(src), img = await loadImage(src) || (reserva && await loadImage(reserva));
    if (img) return img;
  }
  return null;
}

/** Um símbolo da página (ícone ou logo) como imagem, no desenho do estilo e na cor pedida. */
function simbolo(id, redondo, cor, w, h) {
  const s = document.getElementById(id);
  if (!s) return null;
  const vars = `--ico-px:${redondo ? 'none' : 'inline'};--ico-rd:${redondo ? 'inline' : 'none'};--lg-o:transparent;--lg-k:${C.strong};--lg-c:#22345c;--lg-c2:#0f1a33;--top-name:#c62a21`;
  return loadImage('data:image/svg+xml,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${s.getAttribute('viewBox')}" width="${w * ESCALA}" height="${h * ESCALA}" style="color:${cor};${vars}">${s.innerHTML}</svg>`));
}

/** Meio pixel da folha é um pixel inteiro da imagem: fora dele, a fonte pixelada e o sprite saem borrados. */
const nitido = v => Math.round(v * ESCALA) / ESCALA;

function fit(ctx, text, max) {
  if (ctx.measureText(text).width <= max) return text;
  let s = text;
  while (s.length > 1 && ctx.measureText(s + '…').width > max) s = s.slice(0, -1);
  return s + '…';
}

/** O lápis de um estilo: texto, caixas e etiquetas. */
function lapis(ctx, E) {
  const redondo = E === ESTILOS.redondo;
  const fonte = (papel, px, peso) => {
    const corpo = papel === 'corpo';
    ctx.font = `${peso} ${px / (corpo ? E.corpoAdj : E.tituloAdj)}px ${corpo ? E.corpo : E.titulo}`;
  };
  /**
   * Escreve com o meio das maiúsculas em `cy` e devolve a largura. O que não cabe em `max` diminui até 70% e só
   * então é cortado.
   */
  const texto = (s, x, cy, { papel = 'corpo', px, peso, cor = C.ink, max = Infinity, alinha = 'left' }) => {
    // A VT323 junta "fi" num sinal só, ilegível em pixel (Infiltrator)
    if (papel === 'corpo' && !redondo) s = s.replace(/f(?=[fijl])/g, 'f\u200c');
    let p = px;
    fonte(papel, p, peso);
    while (ctx.measureText(s).width > max && p - 1 >= px * 0.7) fonte(papel, --p, peso);
    const s2 = fit(ctx, s, max);
    const m = ctx.measureText(s2);
    ctx.fillStyle = cor;
    ctx.fillText(s2, nitido(alinha === 'right' ? x - m.width : x), nitido(cy + ctx.measureText('H').actualBoundingBoxAscent / 2));
    return m.width;
  };
  const maius = s => (E.maiusculas ? s.toUpperCase() : s);
  /** Contorno do cartão: cantos em degrau de `k` no Pixelado, redondos no Arredondado. */
  const contorno = (x, y, w, h, k, raio, degraus = 2) => {
    ctx.beginPath();
    if (redondo) { arredondado(ctx, x, y, w, h, raio); return; }
    for (let i = 0; i <= degraus; i++) ctx.rect(x + (degraus - i) * k, y + i * k, w - 2 * (degraus - i) * k, h - 2 * i * k);
  };
  const etiqueta = (s, x, y, h, colors) => {
    const px = E.px.tipo, label = redondo ? s[0].toUpperCase() + s.slice(1) : s.toUpperCase(), lado = redondo ? 14 : 9;
    fonte('titulo', px, E.pesos.etiqueta);
    const w = nitido(ctx.measureText(label).width + 2 * lado);
    ctx.fillStyle = colors.bg;
    contorno(x, y, w, h, 4, h / 2, 1);
    ctx.fill();
    texto(label, x + lado, y + h / 2, { papel: 'titulo', px, peso: E.pesos.etiqueta, cor: colors.ink });
    return w;
  };
  return { redondo, texto, maius, contorno, etiqueta };
}

/** roundRect não existe em navegadores de antes de 2023. */
function arredondado(ctx, x, y, w, h, r) {
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Onde fica o canto do sprite (96×96) para o desenho sair centrado no quadro. */
export function posicaoDoSprite(px, W0, H0, w, h) {
  const j = fitWindow(px, W0, H0, w / h, 1, 1);
  // Janela maior que o quadro: centrar pelo peso do desenho cortaria uma ponta. Fica a imagem inteira
  const cabe = j && j[2] * AMPLIA <= w && j[3] * AMPLIA <= h;
  const cx = cabe ? j[0] + j[2] / 2 : W0 / 2, cy = cabe ? j[1] + j[3] / 2 : H0 / 2;
  return [w / 2 - cx * AMPLIA, h / 2 - cy * AMPLIA];
}

function foto(ctx, img, x, y) {
  if (!img) return;
  const w = img.naturalWidth, h = img.naturalHeight;
  if (img.src.startsWith('data:') || !w || w > 128) { ctx.drawImage(img, x + 45, y + (CARD_H - 160) / 2, 160, 160); return; }
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const cx = c.getContext('2d', { willReadFrequently: true });
  cx.drawImage(img, 0, 0);
  const [dx, dy] = posicaoDoSprite(cx.getImageData(0, 0, w, h).data, w, h, FOTO, CARD_H);
  ctx.drawImage(img, nitido(x + dx), nitido(y + dy), w * AMPLIA, h * AMPLIA);
}

function card(ctx, L, E, m, img, icones, y) {
  const sp = m.species, x = PAD, w = W - 2 * PAD, tc = typeColors(sp.types[0]);
  ctx.save();
  L.contorno(x, y, w, CARD_H, 6, 36);
  ctx.clip();
  ctx.fillStyle = tc.card;
  ctx.fillRect(x, y, w, CARD_H);
  ctx.fillStyle = tc.soft;
  if (L.redondo) {
    ctx.beginPath();
    ctx.rect(x, y, FOTO - CARD_H / 2, CARD_H);
    ctx.arc(x + FOTO - CARD_H / 2, y + CARD_H / 2, CARD_H / 2, -Math.PI / 2, Math.PI / 2);
    ctx.fill();
  } else ctx.fillRect(x, y, FOTO, CARD_H);
  foto(ctx, img, x, y);
  ctx.restore();

  const tx = x + FOTO + 22, tw = x + GOLPE_X - 12 - tx;
  L.texto(L.maius(m.hasNickname ? m.nickname : nome(sp.name)), tx, y + 36, { papel: 'titulo', px: E.px.mon, peso: E.pesos.titulo, max: tw });
  // Nível, gênero, shiny e, com apelido, a espécie
  let lx = tx;
  const ly = y + 79;
  if (m.level) lx += L.texto(L.maius(`${t('Nv.')} ${m.level}`), lx, ly, { papel: 'titulo', px: E.px.nivel, peso: E.pesos.etiqueta }) + 10;
  const marca = ico => { if (ico) { ctx.drawImage(ico, nitido(lx), ly - 13, 26, 26); lx += 36; } };
  if (m.gender?.symbol) marca(m.gender.symbol === '♀' ? icones.female : icones.male);
  if (m.shiny) marca(icones.star);
  if (m.hasNickname) L.texto(nome(sp.name), lx, ly, { px: E.px.dado, peso: E.pesos.corpo, max: tx + tw - lx });
  let ex = tx;
  for (const type of sp.types) ex += L.etiqueta(nome(type), ex, y + 101, 32, typeColors(type)) + 6;
  [m.item, m.ability, m.nature].filter(Boolean).forEach((f, i) =>
    L.texto(nome(f.name), tx, y + 157 + i * 34, { px: E.px.dado, peso: E.pesos.corpo, max: tw }));

  m.moves.slice(0, 4).forEach((mv, i) => {
    const gx = x + GOLPE_X, gy = y + 16 + i * 61, col = typeColors(mv.type), lado = L.redondo ? 22 : 16;
    ctx.fillStyle = col.bg;
    L.contorno(gx, gy, GOLPE_W, 53, 4, 26.5, 1);
    ctx.fill();
    L.texto(nome(mv.name), gx + lado, gy + 26.5, { px: E.px.golpe, peso: E.pesos.golpe, cor: col.ink, max: GOLPE_W - 2 * lado });
  });
}

/** Altura do cabeçalho: sem insígnias lidas, a linha delas some. */
const alturaDoTopo = (E, s) => E.headH - (s.badges ? 0 : 92);

/** Treinador e jogo, tempo de jogo e insígnias, só com o que foi lido. O dado provável é marcado também na imagem. */
function cabecalho(ctx, L, E, data, s, titulo, insignias) {
  const H = alturaDoTopo(E, s), x = L.redondo ? 36 : 32, dir = W - x;
  ctx.fillStyle = E.head;
  ctx.fillRect(0, 0, W, H);
  if (!L.redondo) { ctx.fillStyle = C.poke; ctx.fillRect(0, H, W, 8); }
  const provavel = f => (f.confidence === 'provável' ? ` (${t('provável')})` : '');
  const sub = { px: E.px.sub, peso: E.pesos.corpo, cor: E.headSub };
  let livre = dir - x;
  if (s.playTime) {
    const p = provavel(s.playTime);
    const a = L.texto(t('Tempo de jogo') + p, dir, 60, { ...sub, cor: p ? E.headWarn : E.headSub, alinha: 'right' });
    const b = L.texto(L.maius(`${s.playTime.h}h ${String(s.playTime.m).padStart(2, '0')}m`), dir, 106, { papel: 'titulo', px: E.px.tempo, peso: E.pesos.titulo, cor: E.headInk, alinha: 'right' });
    livre -= Math.max(a, b) + 24;
  }
  L.texto(L.maius(titulo), x, 66, { papel: 'titulo', px: E.px.nome, peso: E.pesos.titulo, cor: E.headInk, max: livre });
  L.texto([data.game ? data.game.name : '', `ID ${String(data.trainer.tid).padStart(5, '0')}`].filter(Boolean).join(' · '), x, 122, { ...sub, max: livre });
  if (!s.badges) return;

  const b = s.badges, cy = L.redondo ? 212 : 202, ix = L.redondo ? x + 28 : x, fim = L.redondo ? dir - 28 : dir;
  if (L.redondo) { ctx.fillStyle = C.win; ctx.beginPath(); arredondado(ctx, x, 164, dir - x, 96, 28); ctx.fill(); }
  const p = provavel(b);
  let bx = ix + L.texto(t('Insígnias') + p, ix, cy, { ...sub, cor: p ? E.headWarn : E.headSub }) + 16;
  bx += L.texto(`${b.count}/${b.total}`, bx, cy, { papel: 'titulo', px: E.px.insig, peso: E.pesos.rotulo, cor: E.headInk }) + 20;
  // Encolhem para caber: 16 no HG/SS, e o rótulo é mais comprido em português e com "provável"
  const passo = Math.min(86, (fim - bx) / b.total), lado = passo * 0.84;
  for (let i = 0; i < b.total; i++) {
    const tem = b.got ? b.got[i] : i < b.count, px = fim - lado - (b.total - 1 - i) * passo;
    ctx.globalAlpha = tem ? 1 : 0.25;
    const img = insignias[i];
    if (img) {
      ctx.imageSmoothingEnabled = true; // estas não são em pixel
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, px, cy - lado / 2, lado, lado);
      ctx.imageSmoothingEnabled = false;
    } else {
      const r = lado * 0.3;
      ctx.fillStyle = tem ? C.poke : E.headSub;
      ctx.beginPath();
      ctx.moveTo(px + lado / 2, cy - r); ctx.lineTo(px + lado / 2 + r, cy); ctx.lineTo(px + lado / 2, cy + r); ctx.lineTo(px + lado / 2 - r, cy);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

/** "Feito com", o logo e o endereço, centrados. No Arredondado, o nome é texto, como no topo do site. */
function rodape(ctx, L, E, logo, nome, H) {
  const cy = H - FOOT / 2, est = { px: E.px.pe, peso: E.pesos.corpo };
  const partes = [
    (x, cor) => L.texto(t('Feito com'), x, cy, { ...est, cor: cor || C.muted }),
    x => { if (logo) ctx.drawImage(logo, nitido(x), cy - 24, 64, 48); return 64; },
    x => {
      if (L.redondo) return L.texto('savDex', x - 6, cy, { papel: 'titulo', px: 36, peso: 600 }) - 6;
      if (nome) ctx.drawImage(nome, nitido(x), cy - 12, 168, 24);
      return 168;
    },
    x => L.texto('savdex.pages.dev', x, cy, est),
  ];
  const desenha = x => partes.reduce((a, f) => a + f(a) + 16, x) - x - 16;
  // Mede desenhando fora da folha
  desenha(nitido((W - desenha(-5000)) / 2));
}

/**
 * Desenha a imagem da equipe.
 * @param {object} data dados do save (describe)
 * @param {{ mons?: object[], title?: string }} [opts] outra lista de Pokémon (ex.: equipe sugerida pela IA)
 * @returns {Promise<Blob>}
 */
export async function teamImage(data, opts = {}) {
  const redondo = document.documentElement.dataset.estilo === 'redondo';
  const E = redondo ? ESTILOS.redondo : ESTILOS.pixelado;
  const mons = (opts.mons || data.party).slice(0, 6);
  const s = data.summary || {};
  const top = alturaDoTopo(E, s) + (redondo ? 0 : 8);
  const H = top + PAD + mons.length * (CARD_H + GAP) - GAP + FOOT;
  const canvas = document.createElement('canvas');
  canvas.width = W * ESCALA;
  canvas.height = H * ESCALA;
  const ctx = canvas.getContext('2d');
  ctx.scale(ESCALA, ESCALA);
  ctx.imageSmoothingEnabled = false;
  const fontes = redondo ? [400, 500, 600].map(p => `${p} 20px "Fredoka savDex"`) : ['20px Silkscreen', '20px "VT323 savDex"'];
  const ico = id => simbolo(id, redondo, id === 'star' ? C.shiny : C.strong, 26, 26);
  const [male, female, star, logo, nome, insignias, imgs] = await Promise.all([
    ico('male'), ico('female'), ico('star'), simbolo('logo', redondo, C.ink, 64, 48), simbolo('logo-nome', redondo, C.ink, 168, 24),
    Promise.all((s.badges?.icons || []).map(id => loadImage(badgeUrl(id)))), Promise.all(mons.map(sprite)),
    ...fontes.map(f => document.fonts.load(f).catch(() => {})),
  ]);

  const L = lapis(ctx, E);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  cabecalho(ctx, L, E, data, s, opts.title || data.trainer.name || '—', insignias);
  mons.forEach((m, i) => card(ctx, L, E, m, imgs[i], { male, female, star }, top + PAD + i * (CARD_H + GAP)));
  rodape(ctx, L, E, logo, nome, H);

  return new Promise((resolve, reject) => canvas.toBlob(b => (b ? resolve(b) : reject(new Error('toBlob'))), 'image/png'));
}
