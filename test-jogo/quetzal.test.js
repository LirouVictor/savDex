// A edição conferida no próprio Quetzal: o jogo abre o save editado, mostra os valores, salva por cima e o savDex
// lê o resultado. Precisa da ROM, do save e do mGBA (docs/EDICAO.md): `npm run test:jogo`.
import { describe as suite, it, expect } from 'vitest';
import { editQuetzal } from '../src/editor/quetzal.js';
import { describe, mediumSlow, parseSave, NATURES } from '../src/parser/index.js';
import { activeSlot, FOOTER, PARTY, sectorChecksum } from '../src/parser/save.js';
import BASE from '../src/data/tables.js';
import Q from '../src/data/quetzal.json';
import { findRom, findSave, play } from './emulador.js';
import { readScreens, script } from './quetzal.js';

const T = { ...BASE, quetzal: Q };
const rom = findRom(/quetzal.*\.gba$/i, 'QUETZAL_ROM');
const original = findSave('quetzal-meowth.sav', 'QUETZAL_SAVE_JOGO');

/** O que o savDex lê, no mesmo formato do que é lido da tela. */
function readSave(bytes, slot = 1) {
  const raw = parseSave(bytes), d = describe(raw, T), m = d.party[slot - 1];
  return {
    money: d.summary.money.value, level: m.level, toNext: m.level === 100 ? 0 : mediumSlow(m.level + 1) - m.exp, ability: m.ability.name,
    // O máximo é o base × 1,6 (3 PP Ups), a regra que o jogo confirma na tela
    moves: m.moves.map((g, i) => ({ name: g.name, pp: raw.party[slot - 1].moves[i].pp, maxPp: Math.floor((g.pp * 8) / 5) })),
    stats: m.stats, evs: m.evs, ivs: m.ivs, nature: m.nature.name, gender: m.gender.symbol, shiny: m.shiny,
  };
}
const seconds = bytes => { const p = parseSave(bytes).summary.playTime; return p.h * 3600 + p.m * 60 + p.s; };

/** Abre no jogo e confere as três leituras: a tela, o savDex antes e o savDex depois de o jogo salvar. */
async function confirm(bytes, expected, label, slot = 1) {
  const { screens, save } = await play(rom, bytes, script(slot), `quetzal-${label}`);
  expect(readScreens(screens), 'tela do jogo').toEqual(expected);
  expect(readSave(bytes, slot), 'savDex, antes de o jogo salvar').toEqual(expected);
  expect(seconds(save), 'o jogo salvou').toBeGreaterThan(seconds(bytes));
  expect(readSave(save, slot), 'savDex, depois de o jogo salvar').toEqual(expected);
}

/** O save com um segundo Meowth na equipe, fêmea: não há save real assim nos arquivos do projeto. */
function withSecond(bytes) {
  const u8 = new Uint8Array(bytes), dv = new DataView(u8.buffer), s1 = activeSlot(dv).sections[1];
  const second = s1 + PARTY.start + PARTY.size;
  u8.copyWithin(second, second - PARTY.size, second);
  dv.setUint32(second + PARTY.pid, 0x100, true); // byte baixo 0: fêmea e Hardy
  u8[s1 + PARTY.count] = 2;
  dv.setUint16(s1 + FOOTER.checksum, sectorChecksum(dv, s1), true);
  return u8;
}

suite('Quetzal: o save editado dentro do jogo', () => {
  const before = readSave(original);

  it.concurrent('sem edição, o jogo mostra o que o savDex lê', () => confirm(original, before, 'original'));

  it.concurrent.each([0, 1234567, 987654321])('Dado o dinheiro mudado para %i, o jogo mostra e guarda esse valor', money => {
    return confirm(editQuetzal(original, { money }, T), { ...before, money }, `dinheiro-${money}`);
  });

  it.concurrent('Dados IVs e EVs novos, o jogo mostra os dois e os stats que saem deles', () => {
    const ivs = { hp: 31, atk: 20, def: 10, spe: 31, spa: 5, spd: 15 };
    const evs = { hp: 4, atk: 252, def: 0, spe: 252, spa: 0, spd: 0 };
    const stats = { hp: 222, atk: 178, def: 85, spe: 279, spa: 90, spd: 100 };
    return confirm(editQuetzal(original, { party: [{ slot: 1, ivs, evs }] }, T), { ...before, ivs, evs, stats }, 'ivs-evs');
  });

  // Todas: foi uma delas (Jolly) que, somada direto no PID, virou Relaxed e trocou o gênero
  it.concurrent.each(NATURES)('Dada a natureza mudada para %s, o jogo a mostra e o Pokémon continua macho e shiny', nature => {
    const edited = editQuetzal(original, { party: [{ slot: 1, nature }] }, T);
    return confirm(edited, { ...before, nature, stats: readSave(edited).stats }, `natureza-${nature}`);
  });

  // Os stats e a experiência que falta saem da ROM: a tela mostra os dela, e não os da nossa conta
  it.concurrent.each([1, 7, 50, 99])('Dado o nível mudado para %i, o jogo mostra o nível, os stats e a experiência que falta', level => {
    const edited = editQuetzal(original, { party: [{ slot: 1, level }] }, T);
    const { stats, toNext } = readSave(edited);
    return confirm(edited, { ...before, level, stats, toNext }, `nivel-${level}`);
  });

  it.concurrent.each([[0, 'Pickup'], [1, 'Technician'], [2, 'Unnerve']])('Dada a habilidade %i, o jogo mostra %s', (ability, name) => (
    confirm(editQuetzal(original, { party: [{ slot: 1, ability }] }, T), { ...before, ability: name }, `habilidade-${name}`)));

  it.concurrent.each([
    ['um golpe só', [33], [['Tackle', 56]]],
    ['três golpes', [10, 45, 85], [['Scratch', 56], ['Growl', 64], ['Thunderbolt', 24]]],
    ['quatro golpes, com o último da ROM', [848, 188, 14, 247], [['Nihil Light', 16], ['Sludge Bomb', 16], ['Swords Dance', 32], ['Shadow Ball', 24]]],
  ])('Dados %s, o jogo mostra os nomes e o PP cheio', (_, moves, shown) => (
    confirm(editQuetzal(original, { party: [{ slot: 1, moves }] }, T),
      { ...before, moves: shown.map(([name, pp]) => ({ name, pp, maxPp: pp })) }, `golpes-${moves.length}`)));

  it.concurrent('Dada uma fêmea na segunda posição, ela muda e continua fêmea, e o primeiro fica como estava', async () => {
    const two = withSecond(original);
    const edited = editQuetzal(two, { party: [{ slot: 2, nature: 'Jolly', level: 50, moves: [85], ability: 1 }] }, T);
    const { stats, toNext } = readSave(edited, 2);
    const expected = { ...readSave(two, 2), nature: 'Jolly', gender: '♀', level: 50, stats, toNext, ability: 'Technician', moves: [{ name: 'Thunderbolt', pp: 24, maxPp: 24 }] };
    await confirm(edited, expected, 'segunda', 2);
    await confirm(edited, before, 'primeiro-com-segunda');
  });
});
