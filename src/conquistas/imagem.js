// Imagem das conquistas (PNG) para compartilhar: desenhada num canvas, no próprio aparelho, no estilo escolhido e sempre
// clara. Carregada só quando a pessoa toca em "Compartilhar".

import { t } from '../i18n.js';
import { REDONDO, tracos } from './icones.js';

const W = 1080, PAD = 28, GAP = 16, COLS = 4, ALTO = 318, RODAPE = 92;
const COR = { fundo: '#f6eedf', cartao: '#fffcf5', zero: '#f0e6d3', tinta: '#1f2a44', forte: '#17233f', apagado: '#5a6178', topo: '#22345c', topoTinta: '#fffaf0', topoSub: '#c9d2ea', linha: '#d8352b', trilho: '#51639a' };
const ESTILO = {
  // As medidas de letra já contam o size-adjust de cada fonte (src/styles)
  pixel: { titulo: '400 64px Silkscreen', numero: '400 64px Silkscreen', sub: '400 31px "VT323 savDex"', nome: [400, 26, 'Silkscreen'], valor: '400 28px "VT323 savDex"', topo: 238 },
  redondo: { titulo: '600 54px "Fredoka savDex"', numero: '600 54px "Fredoka savDex"', sub: '400 28px "Fredoka savDex"', nome: [600, 25, '"Fredoka savDex"'], valor: '400 23px "Fredoka savDex"', topo: 196 },
};

const imagem = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
const svg = (lado, miolo) => imagem(`data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${lado * 8}" height="${lado * 8}" viewBox="0 0 ${lado} ${lado}">${miolo}</svg>`)}`);

/** O troféu vem do símbolo da página: é o mesmo desenho das telas. */
function trofeu(redondo) {
  const s = document.getElementById('trofeu'), lado = Number(s.getAttribute('viewBox').split(' ')[2]);
  const miolo = redondo ? s.querySelector('g').outerHTML : s.querySelector('path').outerHTML;
  return svg(lado, `<g color="${COR.forte}">${miolo.replace(/style="[^"]*"/, '')}</g>`);
}
function icone(c, g, a, redondo) {
  if (redondo) return svg(24, `<g color="${COR.topoTinta}">${REDONDO[c.id].replaceAll('var(--g)', g).replaceAll('var(--a)', a)}</g>`);
  return svg(16, `<g shape-rendering="crispEdges"><path fill="${COR.topoTinta}" d="${tracos(c.id, '#')}"/><path fill="${a}" d="${tracos(c.id, '+')}"/></g>`);
}

/** Contorno em degrau no Pixelado e redondo no Arredondado. */
function forma(ctx, x, y, w, h, redondo, raio = 36) {
  const p = new Path2D();
  if (redondo) { p.roundRect(x, y, w, h, raio); return p; }
  const k = 6;
  p.rect(x + 2 * k, y, w - 4 * k, h); p.rect(x + k, y + k, w - 2 * k, h - 2 * k); p.rect(x, y + 2 * k, w, h - 4 * k);
  return p;
}
const mistura = (cor, p, base) => `#${[1, 3, 5].map(i => Math.round(parseInt(cor.slice(i, i + 2), 16) * p + parseInt(base.slice(i, i + 2), 16) * (1 - p)).toString(16).padStart(2, '0')).join('')}`;

/** Escreve encolhendo a letra até caber; só corta se nem no menor tamanho couber. */
function escrever(ctx, texto, x, y, max, [peso, px, fonte]) {
  let n = px, s = texto;
  const mede = () => { ctx.font = `${peso} ${n}px ${fonte}`; return ctx.measureText(s).width; };
  while (mede() > max && n > px * 0.6) n -= 1;
  while (mede() > max && s.length > 2) s = `${s.slice(0, -2)}…`;
  ctx.fillText(s, x, y);
}
const partes = fonte => { const [, peso, px, nome] = fonte.match(/^(\d+) (\d+)px (.+)$/); return [Number(peso), Number(px), nome]; };

/** @returns {Promise<Blob>} */
export async function imagemDasConquistas(d, c) {
  const redondo = document.documentElement.dataset.estilo === 'redondo', E = ESTILO[redondo ? 'redondo' : 'pixel'];
  await Promise.all([E.titulo, E.sub, E.valor, `${E.nome[0]} ${E.nome[1]}px ${E.nome[2]}`].map(f => document.fonts.load(f))).catch(() => {});
  const { todas } = c, linhas = Math.ceil(todas.length / COLS), ALTURA = E.topo + PAD + linhas * (ALTO + GAP) + RODAPE;
  const cinza = { g: COR.apagado, a: '#d5d8e2' };
  const [taca, logo, ...icones] = await Promise.all([trofeu(redondo), imagem('./icons/icon-192.png'), ...todas.map(x => icone(x, x.ganhas ? x.cor : cinza.g, x.ganhas ? x.tom : cinza.a, redondo))]);
  const tela = document.createElement('canvas');
  tela.width = W; tela.height = ALTURA;
  const ctx = tela.getContext('2d'), maiusc = s => (redondo ? s : s.toUpperCase());
  ctx.imageSmoothingEnabled = redondo;
  ctx.fillStyle = COR.fundo; ctx.fillRect(0, 0, W, ALTURA);
  ctx.textBaseline = 'alphabetic';

  // Topo: treinador e jogo de um lado, troféus do outro, e a barra
  if (!redondo) { ctx.fillStyle = COR.topo; ctx.fillRect(0, 0, W, E.topo); ctx.fillStyle = COR.linha; ctx.fillRect(0, E.topo - 8, W, 8); }
  const forte = redondo ? COR.tinta : COR.topoTinta, sub = redondo ? COR.apagado : COR.topoSub, X = 32;
  const total = ` ${t('de {total}', { total: c.total })}`;
  ctx.textAlign = 'right'; ctx.fillStyle = sub; ctx.font = E.sub;
  ctx.fillText(t('Troféus'), W - X, 62);
  ctx.fillText(total, W - X, 122);
  const larg = ctx.measureText(total).width;
  ctx.fillStyle = forte; ctx.font = E.numero; ctx.fillText(String(c.ganhas), W - X - larg, 122);
  ctx.textAlign = 'left';
  escrever(ctx, maiusc(d.trainer.name || '—'), X, 84, 700, partes(E.titulo));
  ctx.fillStyle = sub;
  escrever(ctx, [d.game && d.game.name, `ID ${String(d.trainer.tid).padStart(5, '0')}`].filter(Boolean).join(' · '), X, 130, 680, partes(E.sub));
  const barra = (w, cor) => { ctx.fillStyle = cor; if (w > 0) ctx.fill(redondo ? forma(ctx, X, 160, Math.max(20, w), 20, true, 10) : (() => { const p = new Path2D(); p.rect(X, 176, w, 20); return p; })()); };
  barra(W - 2 * X, redondo ? '#e0d4bd' : COR.trilho); barra((W - 2 * X) * c.ganhas / c.total, redondo ? '#2456a6' : COR.topoTinta);

  // Cartões, 4 por linha; os da última dividem a largura, sem buraco
  const sobra = todas.length % COLS || COLS;
  ctx.textAlign = 'center';
  todas.forEach((x, i) => {
    const lin = Math.floor(i / COLS), n = lin === linhas - 1 ? sobra : COLS, w = (W - 2 * PAD - (n - 1) * GAP) / n;
    const cx = PAD + (i % COLS) * (w + GAP), cy = E.topo + PAD + lin * (ALTO + GAP), meio = Math.round(cx + w / 2);
    ctx.fillStyle = x.ganhas ? mistura(x.cor, 0.2, COR.cartao) : COR.zero;
    ctx.fill(forma(ctx, cx, cy, w, ALTO, redondo));
    ctx.globalAlpha = x.ganhas ? 1 : 0.6;
    ctx.fillStyle = x.ganhas ? x.cor : cinza.g;
    ctx.fill(forma(ctx, meio - 72, cy + 30, 144, 144, redondo, 72));
    const lado = redondo ? 92 : 112;
    if (icones[i]) ctx.drawImage(icones[i], meio - lado / 2, cy + 102 - lado / 2, lado, lado);
    ctx.globalAlpha = 1;
    ctx.fillStyle = COR.tinta;
    escrever(ctx, maiusc(x.nome), meio, cy + 214, w - 16, E.nome);
    escrever(ctx, x.conta, meio, cy + 250, w - 16, partes(E.valor));
    if (taca) x.metas.forEach((_, k) => {
      ctx.globalAlpha = k < x.ganhas ? 1 : 0.25;
      ctx.drawImage(taca, meio - (x.metas.length * 44 - 8) / 2 + k * 44, cy + 264, 36, 36);
    });
    ctx.globalAlpha = 1;
  });

  const fim = ALTURA - RODAPE / 2 - 4, frase = `${t('Feito com')} savDex · savdex.pages.dev`;
  ctx.font = E.sub; ctx.fillStyle = COR.apagado; ctx.textBaseline = 'middle';
  ctx.fillText(frase, W / 2 + 30, fim);
  if (logo) { ctx.imageSmoothingEnabled = true; ctx.drawImage(logo, W / 2 + 30 - ctx.measureText(frase).width / 2 - 66, fim - 26, 52, 52); }
  return new Promise((ok, erro) => tela.toBlob(b => (b ? ok(b) : erro(new Error('toBlob'))), 'image/png'));
}
