// As mudanças juntadas antes de salvar: o que a revisão mostra e o que vai para o editor do save.
import { describe as suite, it, expect } from 'vitest';
import { buildDemoSave } from '../src/demo/demo.js';
import { loadSave } from '../src/parser/load.js';
import { editQuetzal } from '../src/editor/quetzal.js';
import { camposDe, comDinheiro, comPokemon, golpesDaEspecie, habilidadesDe, mudancaDe, resumoDe, statsCom } from '../src/editor/mudancas.js';
import { moveInfo } from '../src/parser/describe.js';
import { quetzalLearnDex } from '../src/ui/dex.js';
import BASE from '../src/data/tables.js';
import G3 from '../src/data/gen3.json';
import Q from '../src/data/quetzal.json';
import L from '../src/data/quetzal-learn.json';
import TC from '../src/data/quetzal-teach.json';

const bytes = buildDemoSave(BASE);
const { data, T } = loadSave(bytes, BASE, G3, null, null, Q);
const gyarados = data.party.find(m => m.species.name === 'Gyarados');
const golpe = nome => Q.moveData.findIndex((_, id) => moveInfo(id, T).name === nome);

suite('mudanças antes de salvar', () => {
  it('Dado o Gyarados aberto, quando não mudo nada, então não há mudança', () => {
    expect(mudancaDe(gyarados, camposDe(gyarados))).toBe(null);
    expect(comPokemon(null, gyarados.slot, null)).toBe(null);
  });

  it('quando mudo e volto ao valor do save, a mudança some', () => {
    const nova = comPokemon(null, 4, mudancaDe(gyarados, { ...camposDe(gyarados), level: 70 }));
    expect(nova).toEqual({ party: [{ slot: 4, level: 70 }] });
    expect(comPokemon(nova, 4, mudancaDe(gyarados, camposDe(gyarados)))).toBe(null);
    expect(comDinheiro(comDinheiro(null, 124560, 5), 124560, 124560)).toBe(null);
  });

  it('a revisão conta uma linha por campo, stat ou golpe trocado', () => {
    const c = camposDe(gyarados);
    const campos = { ...c, level: 70, nature: 'Jolly', ability: 2, moves: [c.moves[0], c.moves[1], golpe('Crunch'), c.moves[3]], evs: { ...c.evs, def: 4, hp: 0 } };
    const r = resumoDe(data, comDinheiro(comPokemon(null, 4, mudancaDe(gyarados, campos)), 124560, 500000), T);
    expect(r.dinheiro).toEqual([124560, 500000]);
    expect(r.pokemon[0].linhas).toEqual([['Nv. 59', 'Nv. 70'], ['Adamant', 'Jolly'], ['Intimidate', 'Moxie (oculta)'], ['EV HP 4', '0'], ['EV Def 0', '4'], ['Ice Fang', 'Crunch']]);
    expect(r.n).toBe(7);
  });

  it('os stats da prévia são os que ficam no save editado', () => {
    const campos = { ...camposDe(gyarados), level: 70, nature: 'Jolly' };
    const novo = editQuetzal(new Uint8Array(bytes), { party: [mudancaDe(gyarados, campos)] }, T);
    expect(statsCom(gyarados, campos)).toEqual(loadSave(novo, BASE, G3, null, null, Q).data.party[3].stats);
    expect(statsCom(gyarados, { ...camposDe(gyarados), ability: 2 })).toBe(gyarados.stats);
  });

  it('a habilidade é uma das três da espécie, sem repetir', () => {
    expect(habilidadesDe(gyarados)).toEqual([[0, 'Intimidate'], [2, 'Moxie (oculta)']]);
  });

  it('os golpes da espécie incluem os de quem evoluiu para ela; os outros ficam de fora', () => {
    const g = golpesDaEspecie(130, quetzalLearnDex(L, TC), T);
    for (const nome of ['Crunch', 'Dragon Dance', 'Splash']) expect(g.has(golpe(nome)), nome).toBe(true);
    expect(g.has(golpe('Crabhammer'))).toBe(false);
  });
});
