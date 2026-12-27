#!/usr/bin/env node
// Gera os ícones do app (pixel art original: "sD" de savDex com uma esfera dentro do D) em PNG e SVG, e o logo do cabeçalho.
// Uso: node tools/make-icons.mjs   → public/icons/* e os símbolos "logo" e "logo-nome" de site/src/pecas/Icones.astro
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public/icons');
mkdirSync(OUT, { recursive: true });

// Símbolo 32×24 e nome 84×12, na mesma grade: no cabeçalho, um quadrado do desenho é um pixel da tela, por isso fica nítido.
// As cores que mudam com o estilo e o tema vêm de --lg-* (src/styles/main.css).
const COLORS = {
  O: [0x0f, 0x1a, 0x33], // contorno
  K: [0x0f, 0x1a, 0x33], // faixa e aro do botão
  C: [0xff, 0xfa, 0xf0], c: [0xc9, 0xcf, 0xde], // letras (creme) e a sombra na base delas
  G: [0xe0, 0x39, 0x2f], g: [0xb8, 0x26, 0x1d], // metade de cima da esfera e a sombra dela
  L: [0xff, 0xff, 0xff], l: [0xdf, 0xe3, 0xee], // metade de baixo e a sombra dela
  H: [0xff, 0xfa, 0xf0], // brilho
  W: [0xff, 0xff, 0xff], // botão
  D: [0xff, 0x7d, 0x70], // "DEX"
};
const BG = [0x22, 0x34, 0x5c];
const VAR = { O: '--lg-o', K: '--lg-k', C: '--lg-c', c: '--lg-c2', D: '--top-name' };

const S = [
  '.#########.',
  '###########',
  '###.....###',
  '###........',
  '###........',
  '##########.',
  '.##########',
  '........###',
  '........###',
  '###.....###',
  '###########',
  '.#########.',
];
// Largura do "D" em cada linha, de cima até o meio; a metade de baixo é o espelho
const MEIO_D = [11, 13, 15, 16, 16, 17, 17, 18, 18, 18, 18];
const LARGURAS_D = [...MEIO_D, ...MEIO_D.toReversed()];
// Aba do navegador: desenho próprio em 16×16, o tamanho real dela. O símbolo de 32 reduzido à metade perde pedaços do contorno e do "s".
const ABA = [
  '................',
  '................',
  '......CCCCCC....',
  '......CGGGGGC...',
  '......CGHGGGGC..',
  '......CGGGGGGGC.',
  '......CGKKKGGGC.',
  '......CKKWKKKKC.',
  '.CCCC.CLKKKLLLC.',
  '.C....CLLLLLLLC.',
  '.CCCC.CLLLLLLC..',
  '....C.CLLLLLC...',
  '.CCCC.CCCCCC....',
  '................',
  '................',
  '................',
].map(r => [...r]);
// Cada quadrado das letras do nome ocupa 2×2
const NOME = {
  S: ['.#####', '##....', '.####.', '....##', '#####.'],
  A: ['.####.', '##..##', '######', '##..##', '##..##'],
  V: ['##..##', '##..##', '##..##', '.####.', '..##..'],
  D: ['#####.', '##..##', '##..##', '##..##', '#####.'],
  E: ['######', '##....', '#####.', '##....', '######'],
  X: ['##..##', '.####.', '..##..', '.####.', '##..##'],
};

const vazia = (w, h) => Array.from({ length: h }, () => Array(w).fill('.'));
/** Contorno de 1 pixel em volta do que já está desenhado. */
const contornar = g => g.map((r, y) => r.map((c, x) => {
  if (c !== '.') return c;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if ((g[y + j]?.[x + i] ?? '.') !== '.') return 'O';
  return '.';
}));

/** Símbolo "sD", com sombra na base das letras e na beira da esfera. */
function marca() {
  const g = vazia(32, 24);
  S.forEach((r, y) => [...r].forEach((c, x) => { if (c === '#') g[y + 11][x + 1] = 'C'; }));
  const noD = (x, y) => y >= 0 && y < LARGURAS_D.length && x >= 0 && x < LARGURAS_D[y];
  const naBorda = (x, y) => [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1]].some(([i, j]) => !noD(x + i, y + j));
  LARGURAS_D.forEach((w, y) => {
    for (let x = 0; x < w; x++) {
      // O botão fica um pouco à esquerda do meio, de propósito
      const ax = Math.abs(x - 7.5), ay = Math.abs(y - 10.5);
      let c;
      if (naBorda(x, y)) c = 'C';
      else if (ax < 2 && ay < 2 && !(ax > 1 && ay > 1)) c = 'W';
      else if (ax < 3 && ay < 3 && !(ax > 2 && ay > 2)) c = 'K';
      else if (ay < 1) c = 'K';
      else if (x >= 3 && x <= 4 && y >= 3 && y <= 4) c = 'H';
      else c = y < 10 ? 'G' : 'L';
      g[y + 1][x + 13] = c;
    }
  });
  return contornar(g.map((r, y) => r.map((c, x) => {
    const baixo = g[y + 1]?.[x] ?? '.', direita = r[x + 1];
    if (c === 'C' && baixo === '.') return 'c';
    if (c === 'L' && (baixo === 'C' || direita === 'C')) return 'l';
    if (c === 'G' && direita === 'C') return 'g';
    return c;
  })));
}
function nome() {
  const g = vazia(84, 12);
  [...'SAVDEX'].forEach((l, i) => NOME[l].forEach((r, y) => [...r].forEach((c, x) => {
    if (c === '#') for (const a of [0, 1]) for (const b of [0, 1]) g[1 + y * 2 + a][1 + i * 14 + x * 2 + b] = i < 3 ? 'C' : 'D';
  })));
  return contornar(g);
}
const MARCA = marca();
const LADO = MARCA[0].length, ALTO = MARCA.length;

function crc32(buf) {
  let c, crc = 0xFFFFFFFF;
  for (const b of buf) {
    c = (crc ^ b) & 0xFF;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size, contentRatio) {
  const cell = Math.floor((size * contentRatio) / LADO);
  const offX = Math.floor((size - cell * LADO) / 2), offY = Math.floor((size - cell * ALTO) / 2);
  const rows = [];
  for (let y = 0; y < size; y++) {
    const row = Buffer.alloc(1 + size * 4);
    for (let x = 0; x < size; x++) {
      const gx = Math.floor((x - offX) / cell), gy = Math.floor((y - offY) / cell);
      const [r, g, b] = COLORS[MARCA[gy]?.[gx]] || BG;
      row.set([r, g, b, 255], 1 + x * 4);
    }
    rows.push(row);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]),
    chunk('IHDR', ihdr), chunk('IDAT', deflateSync(Buffer.concat(rows), { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]);
}
const hex = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
/** Um <path> por cor, com os pixels vizinhos da linha juntos. `cor` devolve o atributo de preenchimento. */
function paths(grade, cor) {
  return Object.keys(COLORS).map(k => {
    let d = '';
    grade.forEach((r, y) => {
      for (const { index: x, 0: { length: n } } of r.join('').matchAll(new RegExp(`${k}+`, 'g'))) d += `M${x} ${y}h${n}v1h-${n}z`;
    });
    return d && `<path ${cor(k)} d="${d}"/>`;
  }).filter(Boolean);
}
const fixa = k => `fill="${hex(COLORS[k])}"`;
function svg(grade) {
  const n = LADO + 4;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="${hex(BG)}"/><g transform="translate(2 ${(n - ALTO) / 2})">${paths(grade, fixa).join('')}</g></svg>\n`;
}
/** Sem fundo: o contorno separa o desenho da aba, clara ou escura. */
const svgAba = grade => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${grade[0].length} ${grade.length}" shape-rendering="crispEdges">${paths(grade, fixa).join('')}</svg>\n`;

writeFileSync(path.join(OUT, 'icon-192.png'), png(192, 0.84));
writeFileSync(path.join(OUT, 'icon-512.png'), png(512, 0.84));
writeFileSync(path.join(OUT, 'maskable-512.png'), png(512, 0.66));
writeFileSync(path.join(OUT, 'icon.svg'), svg(MARCA));
writeFileSync(path.join(OUT, 'aba.svg'), svgAba(contornar(ABA)));

const ICONES = path.resolve(OUT, '../../site/src/pecas/Icones.astro');
let astro = readFileSync(ICONES, 'utf8');
for (const [id, grade] of [['logo', MARCA], ['logo-nome', nome()]]) {
  const antigo = new RegExp(`<symbol id="${id}"[^]*?</symbol>`);
  if (!antigo.test(astro)) throw new Error(`Falta <symbol id="${id}"> em ${ICONES}`);
  const linhas = paths(grade, k => (VAR[k] ? `style="fill:var(${VAR[k]})"` : fixa(k)));
  astro = astro.replace(antigo, `<symbol id="${id}" viewBox="0 0 ${grade[0].length} ${grade.length}">\n      ${linhas.join('\n      ')}\n    </symbol>`);
}
writeFileSync(ICONES, astro);
