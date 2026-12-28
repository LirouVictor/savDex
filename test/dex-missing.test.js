// Pokédex: o que falta capturar (src/dex/missing.js), com dados sintéticos e com os saves reais
import { describe as suite, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { loadSave } from '../src/parser/load.js';
import { dexSummary } from '../src/parser/summary.js';
import { missingDex, dexNamer, genOf, porGeracao } from '../src/dex/missing.js';
import { condicao, evolucoes } from '../src/dex/evoluir.js';
import { pokedexEntries } from '../src/pokedex/entries.js';
import { OQueFalta } from '../src/dex/Falta.jsx';
import { semAcento } from '../src/pecas/base.jsx';
import { h } from 'preact';
import desenhar from 'preact-render-to-string';
import BASE from '../src/data/tables.js';
import G3 from '../src/data/gen3.json';
import Q from '../src/data/quetzal.json';
import U from '../src/data/unbound.json';
import SG from '../src/data/soulgold.json';
import { EXPANSION_GAMES } from '../src/parser/expansion.js';
import N from '../src/data/nds.json';
import DEX from '../src/data/dex.json';

const mon = (dexNo, name, extra = {}) => ({ dexNo, speciesId: dexNo, species: { name }, ...extra });

suite('Pokédex: o que falta (sintético)', () => {
  // Jogo oficial: Bulbasaur e Charmander capturados; só o Bulbasaur está com o jogador
  const data = { summary: { dex: dexSummary([1, 4], 386) }, party: [mon(1, 'Bulbasaur')], pc: { boxes: [{ slots: [mon(133, 'Eevee', { egg: true })] }] } };
  const info = missingDex(data, BASE, DEX);

  it('lista o que falta e quem dá para conseguir evoluindo (sem ovos)', () => {
    expect(info.missing).toHaveLength(384);
    expect(info.missing.slice(0, 3)).toEqual([2, 3, 5]);
    expect([...info.evolve]).toEqual([[2, ['Bulbasaur']], [3, ['Bulbasaur']]]);
    expect(info.seen).toBeNull();
  });

  it('nomes pela Dex Nacional (Gen 9 pelo dex.json) e gerações', () => {
    const name = dexNamer(BASE, DEX);
    expect([25, 906].map(name)).toEqual(['Pikachu', 'Sprigatito']);
    expect([1, 151, 152, 386, 387, 905, 906, 1025].map(genOf)).toEqual([1, 1, 2, 3, 4, 8, 9, 9]);
  });

  const tela = (info, inicio, extra = {}) => desenhar(h(OQueFalta, { data, info, T: BASE, official: DEX, entradas: pokedexEntries({ ...BASE, gen3: G3 }, { id: 'emerald' }), nome: dexNamer(BASE, DEX), jogo: 'emerald', inicio, ...extra }));

  it('tela: o que falta em cada geração, Evoluir com quem já tem, e a lista com o filtro de geração', () => {
    expect(porGeracao(info)).toEqual([[1, 2, 151], [2, 0, 100], [3, 0, 135]]);
    const evo = tela(info, {});
    expect(evo).toContain('Ivysaur');
    expect(evo).not.toContain('Charmeleon');
    expect(evo).not.toContain('Por lugar'); // sem encontros lidos fora do Quetzal
    const todos = tela(info, { aba: 'todos', filtros: { gen: 2 } });
    expect(todos).toContain('Chikorita');
    expect(todos).not.toContain('Ivysaur');
    expect(todos).not.toContain('Já vistos');
  });

  it('jogo que guarda os vistos: a lista marca e filtra', () => {
    const v = { ...info, seen: new Set([1, 4, 7]) };
    const html = tela(v, { aba: 'todos', filtros: { visto: true } });
    expect(html).toContain('Squirtle');
    expect(html).toContain('Já visto<');
    expect(html).not.toContain('Wartortle');
  });

  it('Pokédex completa', () => {
    const full = missingDex({ summary: { dex: dexSummary([1, 2, 3], 3) }, party: [], pc: { boxes: [] } }, BASE, DEX);
    expect(tela(full, {})).toContain('Pokédex completa!');
  });
});

suite('O que falta: Evoluir', () => {
  const TQ = { ...BASE, quetzal: Q };
  const evo = (mons, T, falta, official = null) => evolucoes({ party: mons, pc: { boxes: [] } }, { missing: falta }, T, official);
  const id = (T, nome) => T.species.findIndex(r => r && r[0] === nome);

  it('Quetzal: já tem o nível, faltam níveis, com item e depois de outra', () => {
    const l = evo([mon(1, 'Bulbasaur', { level: 14 }), mon(4, 'Charmander', { level: 16 }), mon(133, 'Eevee', { level: 5 })], TQ, [2, 3, 5, 134]);
    expect(l.map(x => [x.nat, x.grupo, x.falta])).toEqual([[5, 'nivel-ok', 0], [2, 'nivel', 2], [134, 'item', null], [3, 'depois', expect.any(Number)]]);
    expect(l.find(x => x.nat === 134).como).toBe('Water Stone');
    expect(l.find(x => x.nat === 3).natDe).toBe(2);
  });

  it('entre vários do save, vale o que está mais perto', () => {
    const l = evo([mon(1, 'Bulbasaur', { level: 5 }), mon(1, 'Bulbasaur', { level: 15 }), mon(2, 'Ivysaur', { level: 20 })], TQ, [2, 3]);
    expect(l.map(x => [x.nat, x.mon.level, x.falta])).toEqual([[2, 15, 1], [3, 20, 12]]);
  });

  it('gênero errado e nível 100 não prometem a evolução', () => {
    const vespiquen = id(BASE, 'Vespiquen'), combee = id(BASE, 'Combee');
    const de = (symbol, level) => evo([mon(combee, 'Combee', { level, gender: { symbol } })], TQ, [vespiquen])[0].grupo;
    expect([de('♀', 30), de('♂', 30), de('♀', 100)]).toEqual(['nivel-ok', 'outro', 'outro']);
  });

  it('jogos oficiais: nível e pedra pelo texto; dois jeitos ficam em "de outro jeito"', () => {
    const l = evo([mon(1, 'Bulbasaur', { level: 14 }), mon(61, 'Poliwhirl', { level: 30 }), mon(64, 'Kadabra', { level: 30 })], BASE, [2, 62, 65], DEX);
    expect(l.map(x => [x.nat, x.grupo])).toEqual([[2, 'nivel'], [62, 'item'], [65, 'outro']]);
  });

  it('Unbound e SoulGold: o nível vem da ROM de cada um', () => {
    for (const [k, D] of [['unbound', U], ['expansion', { ...SG, game: EXPANSION_GAMES.soulgold }]]) {
      const n = D.species.findIndex(r => r && r[2] === 1);
      const [x] = evo([{ speciesId: n, species: { name: 'Bulbasaur' }, level: 10 }], { ...BASE, [k]: D }, [2]);
      expect([k, x.nat, x.grupo, x.falta]).toEqual([k, 2, 'nivel', 6]);
    }
  });

  it('as espécies são as mesmas do resumo (missingDex)', () => {
    const data = { summary: { dex: dexSummary([1, 4, 133, 280], 1025) }, party: [1, 4, 133, 280].map(n => mon(n, String(n), { level: 20 })), pc: { boxes: [] } };
    const info = missingDex(data, TQ);
    expect(evolucoes(data, info, TQ).map(x => x.nat).sort((a, b) => a - b)).toEqual([...info.evolve.keys()].sort((a, b) => a - b));
  });

  it('a condição depois do nível', () => {
    expect(['Nv. 30', 'Nv. 30, à noite', 'Nv. 7 (aleatório)', 'Lv. 20, at night'].map(condicao)).toEqual(['', 'à noite', '(aleatório)', 'at night']);
  });
});

const open = f => loadSave(new Uint8Array(readFileSync(f)), BASE, G3, U, N, Q, SG);
const fx = f => new URL('../fixtures/' + f, import.meta.url).pathname;

suite.skipIf(!existsSync(fx('unbound-c.sav')))('Pokédex do Unbound (fixtures/unbound-c.sav)', () => {
  it('vistos e não capturados: os 2 da tela do jogo (153 vistos, 151 capturados)', () => {
    const { data, T } = open(fx('unbound-c.sav'));
    const info = missingDex(data, T);
    const name = dexNamer(T);
    expect([info.owned, info.total, info.seen.size]).toEqual([151, 809, 153]);
    expect(info.missing.filter(n => info.seen.has(n)).map(name)).toEqual(['Skorupi', 'Inkay']);
    expect(info.evolve.get(155 + 1)).toEqual(['Cyndaquil']); // Quilava
  });
});

suite.skipIf(!existsSync(fx('soulgold-b.sav')))('Pokédex do SoulGold (fixtures/soulgold-b.sav)', () => {
  it('Pokédex de Johto: 13 vistos e 7 capturados, como no jogo', () => {
    const { data, T } = open(fx('soulgold-b.sav'));
    const info = missingDex(data, T);
    const name = dexNamer(T);
    expect([info.owned, info.total, info.missing.length, info.seen.size]).toEqual([7, 702, 695, 13]);
    expect(info.list).toBe(SG.dex);
    expect(info.missing.filter(n => info.seen.has(n)).map(name)).toEqual(['Weedle', 'Chikorita', 'Hoothoot', 'Marill', 'Phanpy', 'Budew']);
    expect(info.evolve.get(658)).toEqual(['Froakie']); // Greninja
    expect(info.evolve.get(475)).toEqual(['Ralts']); // Gallade
  });
});

suite.skipIf(!existsSync(fx('quetzal-60h.sav')))('Pokédex do Quetzal (fixtures/quetzal-60h.sav)', () => {
  it('67 capturados de 1025; evoluções pela ROM do Quetzal', () => {
    const { data, T } = open(fx('quetzal-60h.sav'));
    const info = missingDex(data, T);
    expect([info.owned, info.total, info.missing.length]).toEqual([67, 1025, 958]);
    expect(info.evolve.get(68)).toEqual(['Machop']); // Machamp
    expect(info.seen).toBeNull();
  });
});

suite.skipIf(!existsSync(fx('quetzal-en.sav')))('Pokédex do Quetzal em inglês (fixtures/quetzal-en.sav)', () => {
  it('nomes da Gen 9 pela ROM (Palafin só existe com forma)', () => {
    const { data, T } = open(fx('quetzal-en.sav'));
    const info = missingDex(data, T);
    expect(info.owned).toBe(445);
    expect(dexNamer(T)(964)).toBe('Palafin');
    expect(info.evolve.get(964)).toEqual(['Finizen']);
  });
});

suite('Pokédex: o que falta, por lugar (Quetzal)', async () => {
  const { huntPlaces, melhorLugar, natDe } = await import('../src/dex/hunt.js');
  const PL = await import('../src/dex/PorLugar.jsx'), { PorLugar } = PL;
  const W = (await import('../src/data/quetzal-wild.json')).default;
  const info = { missing: [2, 26, 979, 1000], evolve: new Map([[2, ['Bulbasaur']]]) };
  const hunt = huntPlaces(info, Q);
  const all = [...hunt.regions.values()].flat();
  const mons = all.flatMap(p => p.mons);

  it('quem aparece na natureza entra direto (Annihilape, nº 1308 do Quetzal)', () => {
    const a = mons.filter(m => m.nat === 979);
    expect(a.length).toBe(W.wild[1308].length > 0 ? new Set(W.wild[1308].map(r => r[0])).size : 0);
    expect(a.every(m => m.id === 1308 && m.via === null)).toBe(true);
  });

  it('quem não aparece entra pela pré-evolução mais próxima (Ivysaur pelo Bulbasaur, Raichu pelo Pikachu)', () => {
    expect(mons.filter(m => m.nat === 2).every(m => m.via === 1)).toBe(true);
    expect(new Set(mons.filter(m => m.nat === 2).map(m => m.id))).toEqual(new Set([2]));
    const raichu = mons.filter(m => m.nat === 26);
    expect(raichu.length).toBeGreaterThan(0);
    expect(raichu.every(m => m.via === 25)).toBe(true);
    expect(hunt.found.has(26)).toBe(true);
  });

  it('o que não aparece nem pela pré-evolução fica à parte; os lugares vêm do que tem mais espécies', () => {
    expect(hunt.none).toEqual(info.missing.filter(n => !hunt.found.has(n)));
    for (const list of hunt.regions.values()) for (let i = 1; i < list.length; i++) expect(list[i - 1].count).toBeGreaterThanOrEqual(list[i].count);
  });

  const TQ = { ...BASE, quetzal: Q }, entradas = pokedexEntries(TQ, { id: 'quetzal' });
  const entrada = (nat, id) => entradas.find(e => e.id === id) || entradas.find(e => e.nat === nat);
  const porLugar = p => desenhar(h(PorLugar, { hunt, entrada, natDe: id => natDe(id, Q), passa: () => true, ...p }));

  it('espécie do 899 em diante também entra pela pré-evolução (Meowscarada, Kingambit, Tinkaton)', () => {
    const h9 = huntPlaces({ missing: [908, 959, 983] }, Q);
    expect(h9.none).toEqual([]);
    expect(natDe([...h9.regions.values()].flat().flatMap(p => p.mons).find(m => m.nat === 908).via, Q)).toBe(906);
  });

  it('de todas as 1025, só 15 não têm encontro na ROM: Phione e os paradoxos', () => {
    const { none } = huntPlaces({ missing: Array.from({ length: 1025 }, (_, i) => i + 1) }, Q);
    expect(none).toEqual([489, 984, 985, 986, 987, 988, 989, 990, 991, 992, 993, 994, 995, 1005, 1006]);
  });

  it('o melhor lugar: primeiro a região do jogador; com o filtro, só a região escolhida', () => {
    const regiaoDe = x => [...hunt.regions].find(([, l]) => l.includes(x.place))[0];
    for (const r of [...hunt.regions.keys()].filter(r => hunt.regions.get(r).some(p => p.mons.some(m => m.nat === 26)))) {
      expect(regiaoDe(melhorLugar(hunt, { casa: r }).get(26))).toBe(r);
      expect(regiaoDe(melhorLugar(hunt, { regiao: r }).get(26))).toBe(r);
    }
    const x = melhorLugar(hunt).get(26);
    expect(x.lugares).toBe(new Set(all.filter(p => p.mons.some(m => m.nat === 26)).map(p => p.place)).size);
  });

  it('tela por lugar: abre na região do jogador, só desenha o lugar aberto e acha o lugar pelo nome', () => {
    const html = porLugar({ casa: 'kanto' });
    expect(html).toMatch(/aria-pressed="true">Kanto/);
    expect(html).not.toContain('falta-card');
    const p = hunt.regions.get('kanto').find(x => x.mons.some(m => m.via != null));
    expect(porLugar({ casa: 'kanto', inicio: p.place })).toMatch(/Capture <strong>\w+<\/strong> e evolua/);
    const nomes = porLugar({ casa: 'kanto', termo: semAcento(p.name), passa: (e, comBusca) => !comBusca });
    expect(nomes).toContain(p.name);
  });

  it('o mapa só marca o lugar aberto, e avisa quando o jogo não dá a posição dele', () => {
    const marcas = html => html.split('wild-pin').length - 1, naoMostra = 'O jogo não mostra este lugar no mapa.';
    const lugar = nome => W.places.findIndex(p => p[0] === nome && p[2] === 'hoenn');
    const todos = { regions: new Map([['hoenn', ['Route 102', 'Marine Cave'].map(n => ({ place: lugar(n), region: 'hoenn', name: n, mons: mons.slice(0, 1) }))]]) };
    const ver = inicio => porLugar({ casa: 'hoenn', hunt: todos, inicio });
    expect(marcas(ver(-1))).toBe(0);
    expect(marcas(ver(lugar('Route 102')))).toBe(1);
    expect(ver(lugar('Route 102'))).not.toContain(naoMostra);
    expect(marcas(ver(lugar('Marine Cave')))).toBe(0);
    expect(ver(lugar('Marine Cave'))).toContain(naoMostra);
    expect(W.places.filter(p => !p[3] && !p[4]).map(p => p[0]).sort()).toEqual(['Birth Island', 'Faraway Island', 'Marine Cave', 'Navel Rock', 'Terra Cave']);
  });

  it('tela Capturar: o lugar no card, e os 15 à parte', () => {
    const falta = missingDex({ summary: { dex: dexSummary([1], 1025) }, party: [], pc: { boxes: [] } }, TQ);
    const html = filtros => desenhar(h(OQueFalta, { data: { party: [], pc: { boxes: [] } }, info: falta, T: TQ, entradas, nome: String, jogo: 'quetzal', casa: 'hoenn', baixarLugares: () => {},
      inicio: { aba: 'capturar', filtros, lugares: PL } }));
    expect(html({ q: 'metapod' })).toMatch(/Capture <strong>Caterpie/);
    expect(html({ q: 'great tusk' })).toContain('Sem lugar conhecido');
    expect(html({ q: 'metapod', direto: true })).toContain('Nenhum Pokémon com esses filtros.');
  });
});
