// A ordem dos golpes por nível na Dex geral: a do jogo, não a do número do golpe.
import { describe, it, expect } from 'vitest';
import { emOrdemDoJogo } from '../site/tools/ordem-golpes.mjs';
import { ESPECIES, GOLPES, aprende } from '../site/src/dados/dex.js';
import MOVES from '../src/data/moves.json';
import QUETZAL from '../src/data/quetzal-learn.json';
import SOULGOLD from '../src/data/soulgold.json';
import SOULGOLD_LEARN from '../src/data/soulgold-learn.json';

const linha = (level, order, move_id) => ({ level: String(level), order: String(order), move_id: String(move_id) });
const ids = l => l.map(x => +x.move_id);
/** { nível: [golpes] } de uma lista [nível, golpe, nível, golpe, …] */
const porNivel = (l, golpe = v => v) => { const m = {}; for (let i = 0; i < l.length; i += 2) (m[l[i]] ||= []).push(golpe(l[i + 1])); return m; };
const nome = id => (typeof id === 'number' ? MOVES.moves[id]?.[0] : id);
/** Quantos níveis com dois ou mais golpes têm os mesmos golpes nas duas listas, e em quantos a ordem também bate. */
function comparar(pares) {
  let iguais = 0, total = 0;
  for (const [a, b] of pares) {
    for (const n of Object.keys(a)) {
      if (a[n].length < 2 || [...a[n]].sort().join() !== [...(b[n] || [])].sort().join()) continue;
      total++;
      if (a[n].join() === b[n].join()) iguais++;
    }
  }
  return { iguais, total };
}

describe('Ordem dos golpes por nível', () => {
  it('no mesmo nível vale a coluna de ordem, e o nível 10 vem depois do 9', () => {
    expect(ids(emOrdemDoJogo([linha(10, 1, 5), linha(1, 3, 6), linha(1, 1, 8), linha(9, 1, 4), linha(1, 2, 7), linha(0, 1, 9)]))).toEqual([9, 8, 7, 6, 4, 5]);
  });
  it('golpe sem ordem é o primeiro do nível', () => {
    expect(ids(emOrdemDoJogo([linha(37, 4, 255), linha(37, 3, 256), linha(37, '', 254)]))).toEqual([254, 256, 255]);
  });
  it('nível inteiro sem ordem usa a do outro jogo da geração', () => {
    const sem = [linha(1, '', 23), linha(1, '', 30)];
    expect(ids(emOrdemDoJogo(sem, [linha(1, 2, 23), linha(1, 1, 30)]))).toEqual([30, 23]);
    expect(ids(emOrdemDoJogo(sem))).toEqual([23, 30]);
  });

  it('geração 9: igual à ROM do SoulGold, que usa as listas de Scarlet/Violet', () => {
    const porSprite = new Map(ESPECIES.map(e => [+e.sp, e]));
    const pares = SOULGOLD.species.flatMap((s, id) => {
      const rom = SOULGOLD_LEARN.sets[SOULGOLD_LEARN.species[id]], e = s && porSprite.get(s[3] || s[2]); // s[3] = a forma (Sandshrew de Alola)
      const nosso = e && aprende(e, 9);
      if (!rom || nosso?.vg !== 25) return [];
      return [[porNivel(nosso.nivel.flat(), i => GOLPES[i].n), porNivel(rom, v => nome(SOULGOLD.moves[v]))]];
    });
    const { iguais, total } = comparar(pares);
    expect(total).toBeGreaterThan(100);
    expect(total - iguais).toBe(0);
  });
  it('geração 8: quase tudo igual à ROM do Quetzal, que muda alguns', () => {
    const pares = ESPECIES.filter(e => !e.f && e.num <= 898 && aprende(e, 8)?.vg === 20).flatMap(e => {
      const rom = QUETZAL.sets[QUETZAL.species[e.num]];
      return rom ? [[porNivel(aprende(e, 8).nivel.flat(), i => GOLPES[i].n), porNivel(rom, nome)]] : [];
    });
    const { iguais, total } = comparar(pares);
    expect(total).toBeGreaterThan(300);
    expect(iguais / total).toBeGreaterThan(0.9); // pelo número do golpe, dá menos de 0,5
  });
  it('Rhydon na geração 1: Yellow não traz a ordem, vale a de Red e Blue', () => {
    const { vg, nivel } = aprende(ESPECIES.find(e => e.n === 'Rhydon'), 1);
    expect(vg).toBe(2);
    expect(nivel.filter(([n]) => n === 1).map(([, m]) => GOLPES[m].n)).toEqual(['Horn Attack', 'Stomp', 'Tail Whip', 'Fury Attack']);
  });
});
