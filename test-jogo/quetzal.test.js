// A edição conferida no próprio Quetzal: o jogo abre o save editado, mostra os valores, salva por cima e o savDex
// lê o resultado. Precisa da ROM, do save e do mGBA (docs/EDICAO.md): `npm run test:jogo`.
import { describe as suite, it, expect } from 'vitest';
import { editQuetzal } from '../src/editor/quetzal.js';
import { describe, parseSave, NATURES } from '../src/parser/index.js';
import BASE from '../src/data/tables.js';
import Q from '../src/data/quetzal.json';
import { findRom, findSave, play } from './emulador.js';
import { readScreens, SCRIPT } from './quetzal.js';

const T = { ...BASE, quetzal: Q };
const rom = findRom(/quetzal.*\.gba$/i, 'QUETZAL_ROM');
const original = findSave('quetzal-meowth.sav', 'QUETZAL_SAVE_JOGO');

/** O que o savDex lê, no mesmo formato do que é lido da tela. */
function readSave(bytes) {
  const d = describe(parseSave(bytes), T), m = d.party[0];
  return { money: d.summary.money.value, stats: m.stats, evs: m.evs, ivs: m.ivs, nature: m.nature.name, gender: m.gender.symbol, shiny: m.shiny };
}
const seconds = bytes => { const p = parseSave(bytes).summary.playTime; return p.h * 3600 + p.m * 60 + p.s; };

/** Abre no jogo e confere as três leituras: a tela, o savDex antes e o savDex depois de o jogo salvar. */
async function confirm(bytes, expected, label) {
  const { screens, save } = await play(rom, bytes, SCRIPT, `quetzal-${label}`);
  expect(readScreens(screens), 'tela do jogo').toEqual(expected);
  expect(readSave(bytes), 'savDex, antes de o jogo salvar').toEqual(expected);
  expect(seconds(save), 'o jogo salvou').toBeGreaterThan(seconds(bytes));
  expect(readSave(save), 'savDex, depois de o jogo salvar').toEqual(expected);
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
});
