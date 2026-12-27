// Os ícones têm um desenho para cada estilo, e nenhuma tela escreve um ícone como letra: a letra sai na fonte do aparelho.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { PIXELADO, REDONDO, icones } from '../site/src/pecas/icones.js';

const arquivos = d => readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? arquivos(`${d}/${e.name}`) : /\.(jsx|astro)$/.test(e.name) ? [`${d}/${e.name}`] : []));
const semComentario = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

describe('ícones', () => {
  it('cada um tem os dois desenhos', () => {
    expect(Object.keys(PIXELADO).sort()).toEqual(Object.keys(REDONDO).sort());
  });

  it('o de pixel é um quadrado de 12, 16 ou 24, só com # e ponto', () => {
    const tortos = Object.entries(PIXELADO).filter(([, a]) => { const l = a.trim().split('\n'); return ![12, 16, 24].includes(l.length) || l.some(x => x.length !== l.length || /[^#.]/.test(x)); });
    expect(tortos.map(([id]) => id)).toEqual([]);
    for (const [id, , px, rd] of icones()) { expect(px, id).toMatch(/^M\d+ \d+h/); expect(rd, id).toContain('currentColor'); expect(rd, id).not.toMatch(/undefined|NaN/); }
  });

  it('os dois estilos ligam desenhos opostos', () => {
    expect(readFileSync('src/styles/main.css', 'utf8')).toContain('--ico-px: inline; --ico-rd: none;');
    expect(readFileSync('src/styles/redondo.css', 'utf8')).toContain('--ico-px: none; --ico-rd: inline;');
  });

  it('nenhuma tela escreve ícone como letra', () => {
    // Em frase de t(), ✓ e ↑ só passam por comSinais; ♀ e ♂ são valores do save, comparados e não mostrados
    const ruins = [...arquivos('src'), ...arquivos('site/src')].flatMap(f => semComentario(readFileSync(f, 'utf8')).split('\n')
      .filter(l => /[✕★✦‹›◀▶▸▾⚠]/.test(l) || (/>\s*[✓↑♂♀]/.test(l))).map(l => `${f}: ${l.trim().slice(0, 80)}`));
    expect(ruins).toEqual([]);
  });
});
