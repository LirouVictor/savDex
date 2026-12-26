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
