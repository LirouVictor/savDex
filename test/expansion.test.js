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

const TABLES = { imperium: IMPERIUM, journey: JOURNEY };
const load = (bytes, id) => loadSave(bytes, T, G, null, null, null, TABLES[id]).data;
const trainer = { name: 'Aaaaaaa', tid: 25354, sid: 55030 };
const otId = ((trainer.sid << 16) | trainer.tid) >>> 0;
const PID = 0x50B05B11;
const MOVES = [[33, 35], [45, 40], [22, 25], [10, 35]];
// Nv. 50 pela exp, IVs 30/18/1/3/2/2 (HP, Ataque, Defesa, Velocidade, Sp. Atk, Sp. Def)
const pidgey = o => ({ pid: PID, otId, species: 16, exp: 125000, moves: MOVES, ivs: [30, 18, 1, 3, 2, 2], nickname: 'Testemonabcd', otName: trainer.name, ...o });
const stats = m => ['hp', 'atk', 'def', 'spa', 'spd', 'spe'].map(k => m.stats[k]);

// Os números esperados aqui são os que cada jogo mostrou, no emulador, para um save com estes mesmos Pokémon no PC.
suite.each(['imperium', 'journey'])('%s: leitura', id => {
  const save = o => makeExpansionSave(id, { trainer, ...o });
  const box = (mons, o) => load(save({ pc: Object.fromEntries(mons.map((m, k) => [k, m])), ...o }), id).pc.boxes[0].slots;

  it('é reconhecido, e os vizinhos continuam o que são', () => {
    expect(expansionId(save({}))).toBe(id);
    expect(expansionId(makeGen3Save({ trainer, game: 'emerald', party: [] }))).toBe(null);
    expect(expansionId(makeSoulGoldSave({ trainer, party: [{ pid: 1, otId, species: 16, level: 5, exp: 135, ball: 1, moves: [[33, 35]], stats: [20, 10, 10, 10, 10, 10], hp: 20 }] }))).toBe('soulgold');
  });

  it('treinador, tempo, dinheiro, insígnias e Pokédex Nacional', () => {
    const d = load(save({ summary: { hours: 3, minutes: 4, seconds: 5, money: 12345, badges: 2, caught: [16, 906], seen: [16, 25, 906, 1025] } }), id);
    expect(d.game.id).toBe(id);
    expect(d.trainer).toMatchObject(trainer);
    expect(d.summary).toMatchObject({ playTime: { h: 3, m: 4, s: 5 }, money: { value: 12345 }, badges: { count: 2, total: 8 }, dex: { owned: 2, total: 1025, caught: [16, 906], seen: [16, 25, 906, 1025] } });
    expect(d.warnings).toEqual([]);
  });

  it('Pokémon do PC: apelido de 12 letras, golpes, bola, item e stats iguais aos do jogo', () => {
    const [m] = box([pidgey({ ball: 4, item: 2 })]);
    expect([m.species.name, m.nickname, m.level, m.nature.name, m.friendship]).toEqual(['Pidgey', 'Testemonabcd', 50, 'Naughty', 70]);
    expect([m.ball.name, m.item.name]).toEqual(['Master Ball', 'Great Ball']);
    expect(m.moves.map(x => [x.name, x.pp])).toEqual([['Tackle', 35], ['Growl', 40], ['Vine Whip', 25], ['Scratch', 35]]);
    expect(stats(m)).toEqual([115, 64, 45, 41, 36, 62]);
  });

  it('EVs, na ordem do jogo', () => {
    const [m] = box([pidgey({ evs: [4, 8, 12, 16, 20, 24] })]);
    expect(m.evs).toEqual({ hp: 4, atk: 8, def: 12, spe: 16, spa: 20, spd: 24 });
  });

  it('Hyper Training: cada stat conta como IV 31, e o IV mostrado é o do save', () => {
    const plain = stats(box([pidgey()])[0]);
    const up = { hp: [], atk: [1, 71], def: [2, 60], spa: [3, 55], spd: [4, 49], spe: [5, 76] };
    for (const [k, [i, v]] of Object.entries(up)) {
      const [m] = box([pidgey({ hyper: [k] })]);
      expect(m.ivs).toEqual({ hp: 30, atk: 18, def: 1, spe: 3, spa: 2, spd: 2 });
      expect([k, stats(m)]).toEqual([k, plain.map((x, j) => (j === i ? v : x))]);
    }
  });

  it('natureza mudada por Mint, shiny contra a fórmula, HP perdido e ovo', () => {
    const [mint, shiny, hurt, egg] = box([pidgey({ mint: 1 }), pidgey({ shinyFlip: true }), pidgey({ hpLost: 10 }), pidgey({ egg: true })]);
    expect([mint.nature.name, stats(mint)]).toEqual(['Bold', [115, 53, 49, 41, 41, 62]]);
    expect([mint, shiny].map(m => m.shiny)).toEqual([false, true]);
    expect([hurt.hp, hurt.stats.hp]).toEqual([105, 115]);
    expect([mint, egg].map(m => m.egg)).toEqual([false, true]);
  });

  it('a personalidade não muda a leitura (o Imperium embaralha as partes por ela; o Journey, não)', () => {
    const list = box(Array.from({ length: 24 }, (_, k) => pidgey({ pid: PID + k })));
    expect(list).toHaveLength(24);
    for (const m of list) expect([m.species.name, m.exp, m.moves.length, m.ivs.hp]).toEqual(['Pidgey', 125000, 4, 30]);
  });

  it('checksum errado: o Pokémon é ignorado, com aviso', () => {
    const u8 = save({ pc: { 0: pidgey(), 1: pidgey() } }), dv = new DataView(u8.buffer);
    const at = Array.from({ length: 28 }, (_, s) => s * 0x1000).find(s => dv.getUint32(s + 4, true) === PID && dv.getUint32(s + 8, true) === otId);
    u8[at + 4 + 40] ^= 1;
    const d = load(u8, id);
    expect(d.pc.boxes[0].slots.map(m => m.slot)).toEqual([2]);
    expect(d.warnings.join()).toMatch(/1 Pokémon com checksum inválido/);
  });

  it('equipe: nível e stats do save; stats que não batem com a fórmula viram aviso', () => {
    const sp = expansionSpecies(16, TABLES[id], T), ok = [115, 64, 45, 62, 41, 36];
    const d = load(save({ party: [pidgey({ level: 50, stats: ok, hp: 100 })] }), id);
    expect([d.party[0].level, d.party[0].hp, stats(d.party[0])]).toEqual([50, 100, [115, 64, 45, 41, 36, 62]]);
    expect(sp.baseStats).toEqual([40, 45, 40, 35, 35, 56]);
    expect(d.warnings).toEqual([]);
    expect(load(save({ party: [pidgey({ level: 50, stats: ok.map(v => v + 200) })] }), id).warnings.join()).toMatch(/não batem com a conta/);
  });
});

suite('O que só um dos dois tem', () => {
  const PC_END = 20 * 30 + 29; // última posição da caixa 21

  it('Imperium: Minimal Grinding ligado, o jogo ignora os EVs nos stats', () => {
    const o = { trainer, pc: { 0: pidgey({ pid: PID + 2, evs: [252, 0, 4, 0, 0, 252], abilityNum: 2 }) } };
    const mon = extra => load(makeExpansionSave('imperium', { ...o, ...extra }), 'imperium').pc.boxes[0].slots[0];
    expect(mon({})).toMatchObject({ nature: { name: 'Docile' }, ability: { name: 'No Guard', hidden: true } });
    expect(stats(mon({}))).toEqual([146, 59, 46, 41, 72, 62]);
    expect(stats(mon({ noEvs: true }))).toEqual([115, 59, 45, 41, 41, 62]);
    expect(mon({ noEvs: true }).evs.hp).toBe(252);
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

suite.each(['imperium', 'journey'])('%s: tabelas da ROM', id => {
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
    const { data, T: TS } = loadSave(makeExpansionSave(id, { trainer, pc }), T, G, null, null, null, D);
    expect(data.pc.boxes[0].slots.map(x => x.species.name)).toEqual(names);
    const teams = runBuilder(data.pc.boxes[0].slots, TS, '', expansionLearnDex(learn, TX.expansion, teach), { saveGame: data.game });
    expect(teams.length).toBeGreaterThan(0);
    expect(levelMoveNames(m, expansionLearnDex(learn, TX.expansion, teach), TX).slice(0, 3)).toEqual(['Tackle', 'Growl', { imperium: 'Leech Seed', journey: 'Vine Whip' }[id]]);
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
