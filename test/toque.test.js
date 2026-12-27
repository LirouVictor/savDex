// Cartões em que a área toda abre algo: o link se estica por cima da caixa com um ::after. Se o próprio link vira
// referência de posição durante o toque (filter, transform…), o ::after encolhe até o nome e o clique se perde no meio.
import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';

const css = ['src/styles/main.css', 'src/styles/redondo.css', 'site/src/estilo.css'].map(f => readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')).join('\n');
const regras = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, s, d]) => [s.trim(), d]);
const CAIXAS = ':is(.facts-grid dd, .lm, .usage-list li, .dex-tms li)';

describe('área de toque', () => {
  it('nada muda a caixa do link esticado enquanto o dedo está nele', () => {
    const prende = /(^|[;\s])(filter|backdrop-filter|transform|translate|scale|rotate|perspective|contain|will-change|position)\s*:/;
    const ruins = regras.filter(([s, d]) => /:(active|hover|focus)/.test(s) && prende.test(d) && /(^|[\s,(])(a|button|\.tip-btn)\b/.test(s)).map(([s]) => s)
      .filter(s => !s.includes(`:not(${CAIXAS} *)`) && !/\.(evo-node|pdx-row)\b/.test(s)); // estes são cartões inteiros, sem link esticado
    expect(ruins).toEqual([]);
  });

  it('estes são os lugares com link esticado; outro precisa entrar na regra do toque', () => {
    expect(regras.filter(([s, d]) => /::(after|before)$/.test(s) && /inset:\s*0\s*(;|$)/.test(d.trim())).map(([s]) => s)).toEqual([`${CAIXAS} :is(a, .tip-btn:first-child)::after`]);
  });
});
