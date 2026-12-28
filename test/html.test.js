import { icones } from '../site/src/pecas/icones.js';
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const ler = p => readFileSync(new URL(`../site/src/${p}`, import.meta.url), 'utf8');
// A página inicial como ela sai: o cabeçalho e os ícones vêm do que as duas partes do site dividem
const html = ['layouts/Base.astro', 'pecas/Icones.astro', 'pages/index.astro'].map(ler).join('\n').replace(/^---[\s\S]*?^---$/gm, '');
const dex = ler('layouts/Dex.astro') + jsFiles(new URL('../site/src', import.meta.url).pathname).map(f => readFileSync(f, 'utf8')).join('\n');

/** Arquivos .js e .jsx de src/ (todos, inclusive subpastas). */
function jsFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = join(dir, e.name);
    return e.isDirectory() ? jsFiles(p) : /\.jsx?$/.test(e.name) ? [p] : [];
  });
}

describe('página inicial', () => {
  it('não repete id (um <use href="#x"> pegaria o primeiro elemento, não o ícone)', () => {
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
    const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
    expect(dup).toEqual([]);
  });

  it('todo ícone usado (<use href="#x">) é um <symbol> de Icones.astro', () => {
    const symbols = new Set([...html.matchAll(/<symbol id="([^"]+)"/g)].map(m => m[1]).concat(icones().map(([id]) => id)));
    const src = [html, dex, ...jsFiles(new URL('../src', import.meta.url).pathname).map(f => readFileSync(f, 'utf8'))].join('\n');
    const used = new Set([...src.matchAll(/<use href="#([\w-]+)"/g)].map(m => m[1]));
    // Também os nomes passados para as peças Desenho e Sinal (src/pecas/base.jsx)
    for (const m of src.matchAll(/<(?:Desenho|Sinal) id="([\w-]+)"/g)) used.add(m[1]);
    expect(used.size).toBeGreaterThan(8);
    expect([...used].filter(id => !symbols.has(id))).toEqual([]);
  });
});

describe('logo', () => {
  it('leva à tela inicial, e não ao save guardado, que "/" abriria', () => {
    const base = readFileSync(new URL('../site/src/layouts/Base.astro', import.meta.url), 'utf8');
    expect(base).toContain("const inicio = save ? '#inicio' : '/#inicio';");
    expect(base).toMatch(/<a class="brand[^>]*href=\{inicio\}/);
  });
});
