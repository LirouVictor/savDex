// DESIGN.md repete as cores de src/styles/main.css (as ferramentas de design leem de lá): as duas têm de bater.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const vars = block => Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map(m => [m[1], m[2].toLowerCase()]));
const css = read('src/styles/main.css');
const light = vars(css.match(/^:root \{([\s\S]*?)\n\}/m)[1]);
const dark = vars(css.match(/^:root\[data-theme="dark"\] \{([\s\S]*?)\n\}/m)[1]);
const colors = [...read('DESIGN.md').match(/^colors:\n([\s\S]*?)^typography:/m)[1].matchAll(/^ {2}([\w-]+): "(#[0-9a-f]{6})"/gim)];

describe('DESIGN.md', () => {
  it('as cores são as do CSS, no claro e no escuro', () => {
    expect(colors.length).toBeGreaterThan(40);
    const doc = Object.fromEntries(colors.map(m => [m[1], m[2].toLowerCase()]));
    const real = Object.fromEntries(Object.keys(doc).map(k => [k, k.endsWith('-dark') ? dark[k.slice(0, -5)] : light[k]]));
    expect(doc).toEqual(real);
  });
});

describe('Topo do Pokémon na Dex geral', () => {
  it('as regras do topo largo não pegam na janela do save, que usa a mesma peça', () => {
    const linhas = read('site/src/estilo.css').split('\n').filter(l => /^\s*[^/]*\.dex-(palco|roda|foto|nome)\b[^{]*\{/.test(l));
    expect(linhas.length).toBeGreaterThan(10);
    expect(linhas.filter(l => !l.trim().startsWith('.dex-main '))).toEqual([]);
  });
});

describe('Legibilidade no main.css', () => {
  it('nenhuma letra em rem fica abaixo de 11 px', () => {
    const small = [...css.matchAll(/font(?:-size)?:\s*[^;}]*?(?<![\d.])(\d*\.\d+)rem/g)].filter(m => Number(m[1]) * 16 < 11).map(m => m[0]);
    expect(small).toEqual([]);
  });

  it('etiqueta de tipo tem contraste de 4,5 ou mais com a letra', () => {
    const lum = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
    const types = [...css.matchAll(/^\.t-([\w-]+)\s*\{ --t: (#[0-9a-f]{6}); --tf: (#[0-9a-f]{3,6}); \}/gm)];
    expect(types.length).toBe(18); // os 19 menos Dark, que troca de cor com o tema
    const low = types.map(([, name, bg, ink]) => {
      const [hi, lo] = [lum(bg), lum(ink.length === 4 ? ink.replace(/\w/g, c => c + c) : ink)].sort((a, b) => b - a);
      return [name, (hi + 0.05) / (lo + 0.05)];
    }).filter(([, r]) => r < 4.5);
    expect(low).toEqual([]);
  });
});
