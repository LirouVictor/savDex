import { describe as suite, it, expect } from 'vitest';
import { h } from 'preact';
import desenhar from 'preact-render-to-string';
import { defenseMatchups } from '../src/analysis.js';
import { dexIds } from '../src/ui/dex.js';
import { Evolucao, GolpesQueAprende, evoArvore } from '../src/pokedex/Aprende.jsx';
import { LinhaEvolutiva } from '../src/pecas/Evolucao.jsx';
import T from '../src/data/tables.js';
import dex from '../src/data/dex.json';

const evolutionHtml = (m, dex, T) => desenhar(h(Evolucao, { m, dex, T }));
const learnsetHtml = (m, dex, T, abrir) => desenhar(h(GolpesQueAprende, { m, dex, T, abrir }));

const TT = { types: T.types, chart: T.typechart };
const mon = (o) => ({ species: { name: o.name, types: o.types || [], dexId: o.dexId }, level: o.lv ?? 50, moves: (o.moves || []).map(id => ({ id })) });

suite('Detalhe: dano recebido', () => {
  it('Dragonite: 4× Ice, imune a Ground', () => {
    const g = defenseMatchups(['dragon', 'flying'], TT);
    expect(g[4]).toEqual(['ice']);
    expect(g[0]).toEqual(['ground']);
    expect(g[2]).toEqual(expect.arrayContaining(['rock', 'dragon', 'fairy']));
    expect(g[0.25]).toEqual(expect.arrayContaining(['grass']));
  });
  it('sem tipos: nada', () => {
    expect(Object.values(defenseMatchups([], TT)).flat()).toEqual([]);
  });
});

suite('Detalhe: evolução e golpes (dados dos jogos oficiais)', () => {
  // Desenho mínimo: "id" ou "id:método", para conferir a ordem e o lugar do método
  const cartao = ({ n }, como) => `[${n[0]}${como ? `:${como}` : ''}]`;
  const como = n => n[2] || '';
  const texto = chain => desenhar(h(LinhaEvolutiva, { raizes: evoArvore(chain, como), cartao })).replace(/<i aria-hidden="true"><\/i>/g, '');
  it('linha reta: um cartão por estágio, com o método entre eles', () => {
    const html = texto([[4, 0, ''], [5, 4, 'Nv. 16'], [6, 5, 'Nv. 36']]);
    expect(html.replace(/<[^>]+>/g, ' ').trim().split(/\s{2,}/).join(' ')).toBe('[4] Nv. 16 [5] Nv. 36 [6]');
    expect(html).not.toContain('evo-ramos');
  });
  it('árvore com ramificação (Eevee): um ramo por evolução, com o método dentro do cartão', () => {
    const chain = dex.chains[dex.speciesChain[133]];
    const [raiz, ...outras] = evoArvore(chain);
    expect(outras).toEqual([]);
    expect(raiz.n[0]).toBe(133);
    expect(raiz.f.map(x => x.n[0])).toEqual(expect.arrayContaining([134, 135, 136, 196, 197, 470, 471, 700]));
    const html = texto(chain);
    expect(html.match(/class="evo-ramo"/g)).toHaveLength(raiz.f.length);
    expect(html).toContain(`${raiz.f.length} evoluções`);
    expect(html).toMatch(/\[134:[^\]]+\]/);
  });
  it('formas em ramos (Goomy → Sliggoo → Goodra e → Sliggoo de Hisui → Goodra de Hisui)', () => {
    const chain = [[704, 0], [705, 704], [10241, 704], [706, 705], [10242, 10241]];
    const [goomy] = evoArvore(chain);
    expect(goomy.f.map(x => [x.n[0], x.f.map(y => y.n[0])])).toEqual([[705, [706]], [10241, [10242]]]); // cada Goodra embaixo do seu Sliggoo
    expect(texto(chain).match(/class="evo-ramo"/g)).toHaveLength(2);
  });
  it('ramo que se divide de novo ocupa a fileira inteira; linha em círculo não trava', () => {
    const html = texto([[1, 0], [2, 1], [3, 1], [4, 3], [5, 3]]);
    expect(html.match(/class="evo-ramo largo"/g)).toHaveLength(1);
    expect(evoArvore([[1, 0], [2, 1], [1, 2]])[0].f[0].f).toEqual([]);
  });
  it('toda linha dos jogos oficiais mostra cada Pokémon uma vez', () => {
    for (const chain of dex.chains) {
      const ids = [...texto(chain).matchAll(/\[(\d+)/g)].map(m => +m[1]).sort((a, b) => a - b);
      expect(ids).toEqual(chain.map(n => n[0]).sort((a, b) => a - b));
    }
  });
  it('forma regional usa a espécie para a linha (Raichu de Alola → linha do Pikachu)', () => {
    expect(dexIds(mon({ dexId: 10100 }), dex)).toEqual({ pid: 10100, sid: 26 });
    const html = evolutionHtml(mon({ name: 'Raichu', dexId: 10100 }), dex, T);
    expect(html).toContain('Pichu');
    expect(html).toContain('Usar Thunder Stone');
    expect(html).toMatch(/t-electric here" aria-current="true">/);
  });
  it('linha com espécie acima de 905 (Annihilape)', () => {
    const html = evolutionHtml(mon({ name: 'Primeape', dexId: 57 }), dex, T);
    expect(html).toContain('Annihilape');
    expect(html).toContain('Usar Rage Fist 20 vezes');
  });
  it('golpes por nível marcam os que já conhece e os acima do nível', () => {
    const tackle = T.moves.findIndex(r => r && r[0] === 'Tackle');
    const html = learnsetHtml(mon({ name: 'Bulbasaur', dexId: 1, lv: 5, moves: [tackle] }), dex, T);
    expect(html).toContain('data-tip="m:33" aria-expanded="false">Tackle</button> <span class="known"');
    expect(html).toMatch(/class="lm( has)? future"/);
    expect(html).toContain('Nível atual: 5'); // divisória antes dos golpes acima do nível
    expect(html).toMatch(/<span class="learn-count">\d+<\/span>/);
  });
  it('sem ID (espécie não mapeada): nada', () => {
    expect(evolutionHtml(mon({ dexId: null }), dex, T)).toBe('');
    expect(learnsetHtml(mon({ dexId: null }), dex, T)).toBe('');
  });
});
