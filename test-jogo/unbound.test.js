// A edição conferida no próprio Unbound: o jogo abre o save editado, mostra os valores, salva por cima e o savDex lê o
// resultado. Só precisa da ROM e do mGBA (docs/EDICAO.md): o save de base é um jogo novo. `npm run test:jogo`.
import { beforeAll, describe as suite, it, expect } from 'vitest';
import { editUnbound } from '../src/editor/unbound.js';
import { loadSave } from '../src/parser/load.js';
import { NATURES } from '../src/parser/index.js';
import { parseUnbound, unboundExp, unboundMoveId } from '../src/parser/unbound.js';
import BASE from '../src/data/tables.js';
import G3 from '../src/data/gen3.json';
import U from '../src/data/unbound.json';
import { findRom, play } from './emulador.js';
import { newGame, readScreens, script, withParty } from './unbound.js';

const T = { ...BASE, unbound: U };
const rom = findRom(/unbound.*\.gba$/i, 'UNBOUND_ROM');
const TACKLE = 33, GROWL = 45, FLAMETHROWER = 53, THUNDERBOLT = 85, LEECH_FANG = -355;
const TAKE_HEART = U.moves[766]; // o último golpe que um Pokémon pode ter

const charizard = {
  pid: 0x1234567, nickname: 'Charizard', species: 6, level: 50, exp: 120000, ivs: [31, 20, 10, 31, 5, 15], evs: [4, 252, 0, 252, 0, 0],
  stats: [154, 130, 88, 152, 116, 97], moves: [[TACKLE, 50], [GROWL, 7], [FLAMETHROWER, 15]], ppUps: 0b000111,
};
// Fêmea, shiny e com a 2ª habilidade: tudo isso sai do mesmo número que a natureza
const eevee = ({ tid, sid }) => ({
  pid: (((tid ^ sid ^ 0x1205) << 16) | 0x1205) >>> 0, nickname: 'Eevee', species: 133, level: 20, exp: 8000,
  ivs: [0, 1, 2, 3, 4, 5], stats: [52, 27, 25, 27, 23, 32], moves: [[TACKLE, 35]],
});
// Um HP só, em qualquer nível, e a curva de experiência mais irregular
const shedinja = { pid: 0x19, nickname: 'Shedinja', species: 303, level: 40, exp: 76800, stats: [1, 77, 41, 37, 29, 29], moves: [[TACKLE, 35]] };

let base, original;
beforeAll(async () => {
  base = (await play(rom, new Uint8Array(0x20000).fill(0xFF), newGame, 'unbound-jogo-novo')).save;
  original = withParty(base, trainer => [charizard, eevee(trainer)]);
}, 120000);

const read = bytes => loadSave(bytes, BASE, G3, U).data;
/** O que o savDex lê, no mesmo formato do que é lido da tela. */
function readSave(bytes, slot = 1) {
  const d = read(bytes), m = d.party[slot - 1], ups = parseInt(parseUnbound(bytes).party[slot - 1].raw.slice(80, 82), 16);
  return {
    money: d.summary.money.value, level: m.level, toNext: m.level === 100 ? 0 : unboundExp(m.species.growth, m.level + 1) - m.exp,
    ability: m.ability.name, hp: m.hp,
    moves: m.moves.map((g, i) => ({ name: g.name, pp: g.pp, maxPp: Math.floor((U.moveData[unboundMoveId(g.id, U)][3] * (5 + ((ups >> (2 * i)) & 3))) / 5) })),
    stats: m.stats, evs: m.evs, ivs: m.ivs, nature: m.nature.name, gender: m.gender.symbol, shiny: m.shiny,
  };
}
const seconds = bytes => { const p = read(bytes).summary.playTime; return p.h * 3600 + p.m * 60 + p.s; };

/** Abre no jogo e confere as três leituras: a tela, o savDex antes e o savDex depois de o jogo salvar. */
async function confirm(bytes, expected, label, slot = 1) {
  const { screens, save } = await play(rom, bytes, script(slot), `unbound-${label}`);
  expect(readScreens(screens), 'tela do jogo').toEqual(expected);
  expect(readSave(bytes, slot), 'savDex, antes de o jogo salvar').toEqual(expected);
  expect(seconds(save), 'o jogo salvou').toBeGreaterThan(seconds(bytes));
  expect(readSave(save, slot), 'savDex, depois de o jogo salvar').toEqual(expected);
}
const edit = (slot, change) => editUnbound(original, { party: [{ slot, ...change }] }, T);

suite('Unbound: o save editado dentro do jogo', () => {
  it.concurrent.each([1, 2])('sem edição, o jogo mostra o que o savDex lê (posição %i)', slot => confirm(original, readSave(original, slot), `original-${slot}`, slot));

  it.concurrent.each([0, 1234567, 999999999])('Dado o dinheiro mudado para %i, o jogo mostra e guarda esse valor', money => (
    confirm(editUnbound(original, { money }, T), { ...readSave(original), money }, `dinheiro-${money}`)));

  it.concurrent('Dados IVs e EVs novos, com 510 EVs no total, o jogo mostra os dois e os stats que saem deles', () => {
    const ivs = { hp: 31, atk: 31, def: 31, spe: 31, spa: 31, spd: 31 };
    const evs = { hp: 252, atk: 0, def: 252, spe: 0, spa: 0, spd: 6 };
    const stats = { hp: 185, atk: 104, def: 130, spe: 120, spa: 129, spd: 106 };
    return confirm(edit(1, { ivs, evs }), { ...readSave(original), ivs, evs, stats, hp: 185 }, 'ivs-evs');
  });

  it.concurrent.each(NATURES)('Dada a natureza mudada para %s, o jogo a mostra e o Pokémon continua macho, sem ser shiny', nature => {
    const edited = edit(1, { nature });
    return confirm(edited, { ...readSave(original), nature, stats: readSave(edited).stats }, `natureza-${nature}`);
  });
  it.concurrent.each(NATURES)('Dada a natureza de uma fêmea shiny mudada para %s, ela continua fêmea, shiny e com a 2ª habilidade', nature => {
    const edited = edit(2, { nature });
    return confirm(edited, { ...readSave(original, 2), nature, stats: readSave(edited, 2).stats }, `natureza-shiny-${nature}`, 2);
  });

  // Os stats e a experiência que falta saem da ROM: a tela mostra os dela, e não os da nossa conta
  it.concurrent.each([[1, 1], [1, 51], [1, 99], [1, 100], [2, 1], [2, 60]])('Dado o Pokémon %i no nível %i, o jogo mostra o nível, os stats e a experiência que falta', (slot, level) => {
    const edited = edit(slot, { level });
    const { stats, toNext, hp } = readSave(edited, slot);
    return confirm(edited, { ...readSave(original, slot), level, stats, toNext, hp }, `nivel-${slot}-${level}`, slot);
  });

  it.concurrent('Dado um Shedinja, ele continua com 1 de HP em outro nível', () => {
    const alone = withParty(base, () => [shedinja]), edited = editUnbound(alone, { party: [{ slot: 1, level: 70 }] }, T);
    const { stats, toNext } = readSave(edited);
    expect(stats.hp).toBe(1);
    return confirm(edited, { ...readSave(alone), level: 70, stats, toNext }, 'shedinja');
  });

  it.concurrent.each([[1, 0, 'Blaze'], [1, 2, 'Solar Power'], [2, 0, 'Run Away'], [2, 1, 'Adaptability'], [2, 2, 'Anticipation']])('Dada ao Pokémon %i a habilidade %i, o jogo mostra %s, e só ela muda', (slot, ability, name) => (
    confirm(edit(slot, { ability }), { ...readSave(original, slot), ability: name }, `habilidade-${name}`, slot)));

  it.concurrent('Dados golpes trocados de lugar, os que ele já sabia mantêm o PP e os PP Ups, e os novos entram cheios', () => (
    confirm(edit(1, { moves: [LEECH_FANG, GROWL, THUNDERBOLT, TACKLE] }), {
      ...readSave(original),
      moves: [{ name: 'Leech Fang', pp: 10, maxPp: 10 }, { name: 'Growl', pp: 7, maxPp: 48 }, { name: 'Thunderbolt', pp: 15, maxPp: 15 }, { name: 'Tackle', pp: 50, maxPp: 56 }],
    }, 'golpes-4')));
  it.concurrent('Dado um golpe só, o último da ROM, os outros lugares ficam vazios', () => (
    confirm(edit(1, { moves: [TAKE_HEART] }), { ...readSave(original), moves: [{ name: 'Take Heart', pp: 20, maxPp: 20 }] }, 'golpes-1')));

  it.concurrent('Dadas mudanças em tudo de uma vez, o jogo mostra todas, e o outro Pokémon fica como estava', async () => {
    const all = { nature: 'Jolly', ability: 2, level: 70, moves: [THUNDERBOLT], ivs: { hp: 30, atk: 29, def: 28, spe: 27, spa: 26, spd: 25 } };
    const edited = editUnbound(original, { money: 42, party: [{ slot: 2, ...all }] }, T);
    const before = readSave(original, 2), { stats, toNext, hp } = readSave(edited, 2);
    await confirm(edited, { ...before, ...all, money: 42, ability: 'Anticipation', moves: [{ name: 'Thunderbolt', pp: 15, maxPp: 15 }], stats, toNext, hp }, 'tudo', 2);
    await confirm(edited, { ...readSave(original), money: 42 }, 'tudo-primeiro');
  });
});
