import { describe as suite, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { loadSave, expansionId } from '../src/parser/load.js';
import { EXPANSION_GAMES, expansionSpecies } from '../src/parser/expansion.js';
import { calcStats } from '../src/parser/stats.js';
import { EXPANSION_PACKS } from '../src/data/expansion-pacotes.js';
import { expansionChain } from '../src/ui/evo-rom.js';
import { expansionLearnDex } from '../src/ui/dex.js';
import { levelMoveNames } from '../src/ai/prompt.js';
import { makeExpansionSave } from './helpers/make-expansion.js';
import { makeSoulGoldSave } from './helpers/make-soulgold.js';
import { makeGen3Save } from './helpers/make-gen3.js';
import T from '../src/data/tables.js';
import { runBuilder } from '../src/builder/index.js';
import G from '../src/data/gen3.json';
import IMPERIUM from '../src/data/imperium.json';
import JOURNEY from '../src/data/journey.json';
import HEARTSOUL from '../src/data/heartsoul.json';
import GEN3EVOLVED from '../src/data/gen3evolved.json';
import SUPEREMERALD from '../src/data/superemerald.json';

const TABLES = { imperium: IMPERIUM, journey: JOURNEY, heartsoul: HEARTSOUL, gen3evolved: GEN3EVOLVED, superemerald: SUPEREMERALD };
const IDS = Object.keys(TABLES);
const load = (bytes, id) => loadSave(bytes, T, G, null, null, null, TABLES[id]).data;
const trainer = { name: 'Aaaaaaa', tid: 25354, sid: 55030 };
const otId = ((trainer.sid << 16) | trainer.tid) >>> 0;
const PID = 0x50B05B11;
const MOVES = [[33, 35], [45, 40], [22, 25], [10, 35]];
// Nv. 50 pela exp, IVs 30/18/1/3/2/2 (HP, Ataque, Defesa, Velocidade, Sp. Atk, Sp. Def)
const pidgey = o => ({ pid: PID, otId, species: 16, exp: 125000, moves: MOVES, ivs: [30, 18, 1, 3, 2, 2], nickname: 'Testemonabcd', otName: trainer.name, ...o });
// O Generation 3 Evolved trocou o Ataque pelo Sp. Atk no Pidgey: [stats base, ...stats de quem depende deles]
const PIDGEY = id => (id === 'gen3evolved'
  ? { base: [40, 36, 40, 45, 35, 56], atk: 55, spa: 51, atk31: 61, spa31: 65, bold: 45 }
  : { base: [40, 45, 40, 35, 35, 56], atk: 64, spa: 41, atk31: 71, spa31: 55, bold: 53 });
const starter = id => pidgey({ level: 50, hp: 100, stats: [115, PIDGEY(id).atk, 45, 62, PIDGEY(id).spa, 36] });
const stats = m => ['hp', 'atk', 'def', 'spa', 'spd', 'spe'].map(k => m.stats[k]);

// Os números esperados aqui são os que cada jogo mostrou, no emulador, para um save com estes mesmos Pokémon no PC.
suite.each(IDS)('%s: leitura', id => {
  // O Heart and Soul só é reconhecido com alguém na equipe
  const save = o => makeExpansionSave(id, { trainer, party: id === 'heartsoul' ? [starter(id)] : [], ...o });
  const P = PIDGEY(id);
  const box = (mons, o) => load(save({ pc: Object.fromEntries(mons.map((m, k) => [k, m])), ...o }), id).pc.boxes[0].slots;

  it('é reconhecido, e os vizinhos continuam o que são', () => {
    expect(expansionId(save({}))).toBe(id);
    expect(expansionId(makeGen3Save({ trainer, game: 'emerald', party: [] }))).toBe(null);
    expect(expansionId(makeSoulGoldSave({ trainer, party: [{ pid: 1, otId, species: 16, level: 5, exp: 135, ball: 1, moves: [[33, 35]], stats: [20, 10, 10, 10, 10, 10], hp: 20 }] }))).toBe('soulgold');
  });

  it('é reconhecido com os setores em qualquer giro: ele muda a cada vez que se salva', () => {
    const other = Array.from({ length: 28 }, (_, turn) => turn).filter(turn => expansionId(save({ turn })) !== id);
    expect(other).toEqual([]);
  });

  it('treinador, tempo, dinheiro, insígnias e Pokédex Nacional', () => {
    const d = load(save({ summary: { hours: 3, minutes: 4, seconds: 5, money: 12345, badges: 2, caught: [16, 906], seen: [16, 25, 906, 1025] } }), id);
    expect(d.game.id).toBe(id);
    expect(d.trainer).toMatchObject(trainer);
    expect(d.summary).toMatchObject({ playTime: { h: 3, m: 4, s: 5 }, money: { value: 12345 }, badges: { count: 2, total: ['heartsoul', 'superemerald'].includes(id) ? 16 : 8 }, dex: { owned: 2, total: 1025, caught: [16, 906], seen: [16, 25, 906, 1025] } });
    expect(d.warnings).toEqual([]);
  });

  it('Pokémon do PC: apelido de 12 letras, golpes, bola, item e stats iguais aos do jogo', () => {
    const [m] = box([pidgey({ ball: 4, item: 2 })]);
    expect([m.species.name, m.nickname, m.level, m.nature.name, m.friendship]).toEqual(['Pidgey', 'Testemonabcd', 50, 'Naughty', 70]);
    expect([m.ball.name, m.item.name]).toEqual(['Master Ball', 'Great Ball']);
    expect(m.moves.map(x => [x.name, x.pp])).toEqual([['Tackle', 35], ['Growl', 40], ['Vine Whip', 25], ['Scratch', 35]]);
    expect(stats(m)).toEqual([115, P.atk, 45, P.spa, 36, 62]);
  });

  it('EVs, na ordem do jogo', () => {
    const [m] = box([pidgey({ evs: [4, 8, 12, 16, 20, 24] })]);
    expect(m.evs).toEqual({ hp: 4, atk: 8, def: 12, spe: 16, spa: 20, spd: 24 });
  });

  it('Hyper Training: cada stat conta como IV 31, e o IV mostrado é o do save', () => {
    const plain = stats(box([pidgey()])[0]);
    const up = { hp: [], atk: [1, P.atk31], def: [2, 60], spa: [3, P.spa31], spd: [4, 49], spe: [5, 76] };
    for (const [k, [i, v]] of Object.entries(up)) {
      const [m] = box([pidgey({ hyper: [k] })]);
      expect(m.ivs).toEqual({ hp: 30, atk: 18, def: 1, spe: 3, spa: 2, spd: 2 });
      expect([k, stats(m)]).toEqual([k, plain.map((x, j) => (j === i ? v : x))]);
    }
  });

  it('natureza mudada por Mint, shiny contra a fórmula, HP perdido e ovo', () => {
    const [mint, shiny, hurt, egg] = box([pidgey({ mint: 1 }), pidgey({ shinyFlip: true }), pidgey({ hpLost: 10 }), pidgey({ egg: true })]);
    expect([mint.nature.name, stats(mint)]).toEqual(['Bold', [115, P.bold, 49, P.spa, 41, 62]]);
    expect([mint, shiny].map(m => m.shiny)).toEqual([false, true]);
    expect([hurt.hp, hurt.stats.hp]).toEqual([105, 115]);
    expect([mint, egg].map(m => m.egg)).toEqual([false, true]);
  });

  it('a personalidade não muda a leitura (ela embaralha as partes, menos no Journey)', () => {
    const list = box(Array.from({ length: 24 }, (_, k) => pidgey({ pid: PID + k })));
    expect(list).toHaveLength(24);
    for (const m of list) expect([m.species.name, m.exp, m.moves.length, m.ivs.hp]).toEqual(['Pidgey', 125000, 4, 30]);
  });

  // O PC do Super Emerald não tem checksum por Pokémon
  it.skipIf(id === 'superemerald')('checksum errado: o Pokémon é ignorado, com aviso', () => {
    const u8 = save({ pc: { 0: pidgey(), 1: pidgey() } }), dv = new DataView(u8.buffer);
    const at = Array.from({ length: 28 }, (_, s) => s * 0x1000).find(s => dv.getUint32(s + 4, true) === PID && dv.getUint32(s + 8, true) === otId);
    u8[at + 4 + 40] ^= 1;
    const d = load(u8, id);
    expect(d.pc.boxes[0].slots.map(m => m.slot)).toEqual([2]);
    expect(d.warnings.join()).toMatch(/1 Pokémon com checksum inválido/);
  });

  it('equipe: nível e stats do save; stats que não batem com a fórmula viram aviso', () => {
    const sp = expansionSpecies(16, TABLES[id], T), ok = starter(id).stats;
    const d = load(save({ party: [pidgey({ level: 50, stats: ok, hp: 100 })] }), id);
    expect([d.party[0].level, d.party[0].hp, stats(d.party[0])]).toEqual([50, 100, [115, P.atk, 45, P.spa, 36, 62]]);
    expect(sp.baseStats).toEqual(P.base);
    expect(d.warnings).toEqual([]);
    expect(load(save({ party: [pidgey({ level: 50, stats: ok.map(v => v + 200) })] }), id).warnings.join()).toMatch(/não batem com a conta/);
  });
});

suite('O que só um deles tem', () => {
  const PC_END = 20 * 30 + 29; // última posição da caixa 21

  it('Imperium: Minimal Grinding ligado, o jogo ignora os EVs nos stats', () => {
    const o = { trainer, pc: { 0: pidgey({ pid: PID + 2, evs: [252, 0, 4, 0, 0, 252], abilityNum: 2 }) } };
    const mon = extra => load(makeExpansionSave('imperium', { ...o, ...extra }), 'imperium').pc.boxes[0].slots[0];
    expect(mon({})).toMatchObject({ nature: { name: 'Docile' }, ability: { name: 'No Guard', hidden: true } });
    expect(stats(mon({}))).toEqual([146, 59, 46, 41, 72, 62]);
    expect(stats(mon({ noEvs: true }))).toEqual([115, 59, 45, 41, 41, 62]);
    expect(mon({ noEvs: true }).evs.hp).toBe(252);
  });

  it('Heart and Soul e Super Emerald: insígnias de duas regiões', () => {
    const badges = (id, flags) => load(makeExpansionSave(id, { trainer, party: [starter(id)], flags }), id).summary.badges;
    const hs = badges('heartsoul', [0x880, 0x882, 0x888, 0x88D]);
    // Em Kanto, a 5ª e a 6ª posição do cartão estão trocadas nas flags
    expect([hs.count, hs.got.flatMap((v, k) => (v ? [k] : []))]).toEqual([4, [0, 2, 8, 12]]);
    expect(badges('superemerald', [0x867, 0x869, 0xDF0]).count).toBe(3);
  });

  it('Heart and Soul: sem ninguém na equipe, não dá para saber que é ele', () => {
    expect(expansionId(makeExpansionSave('heartsoul', { trainer, party: [] }))).toBe(null);
  });

  it('caixas até a última: 18 no Generation 3 Evolved, 15 no Super Emerald', () => {
    for (const [id, n] of [['gen3evolved', 18], ['superemerald', 15]]) {
      const d = load(makeExpansionSave(id, { trainer: { ...trainer }, pc: { [n * 30 - 1]: pidgey() }, boxNames: { [n - 1]: 'Aaa' } }), id);
      expect([id, d.pc.boxes.length, d.pc.boxes.at(-1).name, d.pc.boxes.at(-1).slots.map(m => m.slot)]).toEqual([id, n, 'Aaa', [30]]);
    }
  });

  it('Generation 3 Evolved: a condição 37 é própria: vira a 39, sem texto que a explique', () => {
    expect(GEN3EVOLVED.evolutions[1391]).toEqual([[1, 0, 1393, [[39, 9999, 0]]]]);
    const TX = { ...T, expansion: { ...GEN3EVOLVED, game: EXPANSION_GAMES.gen3evolved } };
    expect(JSON.stringify(expansionChain(1391, TX))).toMatch(/condição nº 39/);
  });

  it('Journey: 21 caixas, com o fim do PC em setores à parte', () => {
    const o = { trainer, pc: { 0: pidgey({ abilityNum: 1 }), [PC_END]: pidgey({ abilityNum: 2 }) }, boxNames: { 20: 'Aaa' } };
    const d = load(makeExpansionSave('journey', o), 'journey');
    expect(d.pc.boxes).toHaveLength(21);
    expect(d.pc.boxes[0].slots[0].ability.name).toBe('Tangled Feet');
    expect(d.pc.boxes[20]).toMatchObject({ name: 'Aaa', partial: false, slots: [{ slot: 30, ability: { name: 'Big Pecks', hidden: true } }] });
    const cut = load(makeExpansionSave('journey', { ...o, semExtra: true }), 'journey');
    expect(cut.warnings.join()).toMatch(/últimas caixas do PC \(da 18 em diante\)/);
    expect(cut.pc.boxes.filter(b => b.partial).map(b => b.index)).toEqual([17, 18, 19, 20]);
    expect(cut.pc.boxes[0].slots).toHaveLength(1);
  });
});

suite.each(IDS)('%s: tabelas da ROM', id => {
  const D = TABLES[id], TX = { ...T, expansion: { ...D, game: EXPANSION_GAMES[id] } };
  const sid = name => D.species.findIndex(r => r && r[0] === name && !r[1]);
  it('Pokédex Nacional inteira; a partir da 906 o número interno é outro', () => {
    expect(D.dex).toHaveLength(1025);
    expect([sid('Pidgey'), sid('Sprigatito')]).toEqual([16, 1289]);
    expect(D.species[1289][2]).toBe(906);
  });
  it('evolução, golpes por nível e equipe montada', async () => {
    expect(expansionChain(1, TX).map(n => D.species[n[0]][0])).toEqual(['Bulbasaur', 'Ivysaur', 'Venusaur']);
    const learn = (await EXPANSION_PACKS[id].learn()).default, teach = (await EXPANSION_PACKS[id].teach()).default;
    const m = { speciesId: 1, level: 20, species: expansionSpecies(1, D, TX), moves: [] };
    const names = ['Gyarados', 'Garchomp', 'Gengar', 'Scizor', 'Blissey', 'Arcanine', 'Kingambit', 'Skarmory'];
    const pc = Object.fromEntries(names.map((n, k) => [k, pidgey({ pid: PID + k, species: sid(n), ivs: [31, 31, 31, 31, 31, 31] })]));
    const { data, T: TS } = loadSave(makeExpansionSave(id, { trainer, party: [starter(id)], pc }), T, G, null, null, null, D);
    expect(data.pc.boxes[0].slots.map(x => x.species.name)).toEqual(names);
    const teams = runBuilder(data.pc.boxes[0].slots, TS, '', expansionLearnDex(learn, TX.expansion, teach), { saveGame: data.game });
    expect(teams.length).toBeGreaterThan(0);
    expect(levelMoveNames(m, expansionLearnDex(learn, TX.expansion, teach), TX).slice(0, 3)).toEqual(['Tackle', 'Growl', ['imperium', 'heartsoul'].includes(id) ? 'Leech Seed' : 'Vine Whip']);
  });
});

// Saves feitos por nós no emulador, jogando o começo de cada um (fixtures/, fora do git): conferidos com a tela do jogo.
suite.skipIf(!existsSync('fixtures/journey-b.sav'))('Journey 1.0.5: save gravado pelo próprio jogo', () => {
  it('Bulbasaur inicial, dinheiro e um Pokémon na caixa 21', () => {
    const d = load(readFileSync('fixtures/journey-b.sav'), 'journey');
    expect(d.trainer).toMatchObject({ name: 'Aaaaaaa', tid: 40749 });
    expect(d.summary).toMatchObject({ playTime: { h: 0, m: 4 }, money: { value: 5000 }, badges: { count: 0 }, dex: { owned: 1 } });
    const [m] = d.party;
    expect([m.species.name, m.level, m.nature.name, m.gender.symbol, m.ability.name, m.hp]).toEqual(['Bulbasaur', 5, 'Naughty', '♀', 'Overgrow', 21]);
    expect(stats(m)).toEqual([21, 11, 9, 11, 9, 9]);
    expect(calcStats(m.species.baseStats, m.ivs, m.evs, m.level, m.nature)).toEqual(m.stats);
    expect(m.moves.map(x => [x.name, x.pp])).toEqual([['Tackle', 35], ['Growl', 40], ['Vine Whip', 25]]);
    expect(d.pc.boxes[20]).toMatchObject({ name: 'Aaa', slots: [{ slot: 19, species: { name: 'Pidgey' } }] });
    expect(d.warnings).toEqual([]);
  });
});
suite.skipIf(!existsSync('fixtures/imperium-a.sav'))('Imperium 1.3.1: save gravado pelo próprio jogo', () => {
  it('começo do jogo, antes do primeiro Pokémon', () => {
    const d = load(readFileSync('fixtures/imperium-a.sav'), 'imperium');
    expect(d.trainer).toMatchObject({ name: 'Aaaaaaa', tid: 25354 });
    expect(d.summary).toMatchObject({ playTime: { h: 0, m: 5 }, money: { value: 3000 }, badges: { count: 0 }, dex: { owned: 0 } });
    expect(d.party).toEqual([]);
    expect(d.pc.boxes.map(b => b.name).slice(0, 2)).toEqual(['Box1', 'Box2']);
    expect(d.warnings).toEqual([]);
  });
});
suite.skipIf(!existsSync('fixtures/superemerald-b.sav'))('Heart and Soul 2.0.6, Generation 3 Evolved 1.1.7 e Super Emerald 1.9.13: saves gravados pelo próprio jogo', () => {
  it.each([
    ['heartsoul', 'Chikorita', 'Naughty', 'Overgrow', ['Tackle', 'Growl'], [20, 11, 12, 10, 9, 9], 19409, [0, 7, 51]],
    ['gen3evolved', 'Bulbasaur', 'Adamant', 'Effect Spore', ['Tackle', 'Growl', 'Vine Whip'], [20, 11, 11, 9, 12, 10], 5384, [0, 6, 57]],
    ['superemerald', 'Torchic', 'Mild', 'Blaze', ['Scratch', 'Growl', 'Ember'], [19, 12, 8, 14, 11, 10], 16205, [0, 15, 55]],
  ])('%s: o Pokémon inicial', (id, name, nature, ability, moves, st, tid, [h, m, s]) => {
    const d = load(readFileSync(`fixtures/${id}-a.sav`), id), [mon] = d.party;
    expect(d.trainer.tid).toBe(tid);
    expect(d.summary).toMatchObject({ playTime: { h, m, s }, money: { value: 3000 }, badges: { count: 0 }, dex: { owned: 1 } });
    expect([mon.species.name, mon.level, mon.nature.name, mon.gender.symbol, mon.ability.name, stats(mon)]).toEqual([name, 5, nature, '♂', ability, st]);
    expect(mon.moves.map(x => x.name)).toEqual(moves);
    expect(d.warnings).toEqual([]);
  });
  it('Generation 3 Evolved salvo mais vezes não vira Quetzal', () => {
    const d = load(readFileSync('fixtures/gen3evolved-b.sav'), 'gen3evolved');
    expect([d.game.id, d.trainer.tid, d.summary.money.value]).toEqual(['gen3evolved', 5384, 3000]);
  });
  it('Super Emerald: cinco Pokémon depositados pelo jogo', () => {
    expect(load(readFileSync('fixtures/superemerald-b.sav'), 'superemerald').pc.boxes[0].slots).toHaveLength(5);
  });
});
