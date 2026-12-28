// Edição de save do Quetzal, vista por quem usa: muda um valor, o arquivo novo reabre no savDex com ele e o
// resto fica como estava. O mesmo é conferido dentro do jogo em test-jogo/ (docs/EDICAO.md).
import { describe as suite, it, expect } from 'vitest';
import { editQuetzal } from '../src/editor/quetzal.js';
import { parseSave, describe } from '../src/parser/index.js';
import { SaveError, SECTOR_SIZE } from '../src/parser/save.js';
import BASE from '../src/data/tables.js';
import Q from '../src/data/quetzal.json';
import { makeSave } from './helpers/make-save.js';

const T = { ...BASE, quetzal: Q };
const zero = { hp: 0, atk: 0, def: 0, spe: 0, spa: 0, spd: 0 };
const max = { hp: 31, atk: 31, def: 31, spe: 31, spa: 31, spd: 31 };

// Meowth: nível 100, Hardy, IVs 31 e sem EVs. Stats escritos à mão, pela fórmula dos jogos
// (HP = 2 × 40 + 31 + 110 = 221; os outros = 2 × base + 31 + 5).
const meowth = {
  pid: 0x3FA, nickname: 'Meowth', species: 52, level: 100, exp: 1000000, shiny: true, friendship: 70, item: 479,
  ivs: [31, 31, 31, 31, 31, 31], evs: [0, 0, 0, 0, 0, 0], stats: [221, 126, 106, 216, 116, 116], moves: [[10, 56]],
};
const pikachu = { pid: 15, nickname: 'Sparky', species: 25, level: 22, ivs: [31, 0, 15, 30, 1, 2], stats: [50, 40, 30, 60, 45, 35] };
const save = (mon = {}) => makeSave({
  trainer: { name: 'Ash', tid: 12345, sid: 54321 }, money: 5000, party: [{ ...meowth, ...mon }, pikachu],
  pc: { 0: { species: 66, nickname: 'SQSR', exp: 150, nature: 19 } },
  olderSlot: { trainer: { name: 'Old', tid: 1, sid: 2 }, money: 77 },
});
const read = bytes => describe(parseSave(bytes), T);
const changedSectors = (a, b) => {
  const out = new Set();
  a.forEach((v, i) => { if (v !== b[i]) out.add(Math.floor(i / SECTOR_SIZE)); });
  return [...out];
};

suite('editar o save do Quetzal', () => {
  it('Dado um save com ₽ 5 000, quando mudo o dinheiro, então ele reabre com o valor novo e sem aviso', () => {
    const d = read(editQuetzal(save(), { money: 1234567 }, T));
    expect(d.summary.money.value).toBe(1234567);
    expect(d.warnings).toEqual([]);
  });

  it('o arquivo aberto não é alterado: a edição devolve outro', () => {
    const original = save();
    const copy = original.slice();
    editQuetzal(original, { money: 1 }, T);
    expect(original).toEqual(copy);
  });

  it('só mexe na seção da equipe do save mais novo; o save anterior e o PC ficam iguais byte a byte', () => {
    const original = save();
    const edited = editQuetzal(original, { money: 1, party: [{ slot: 1, ivs: zero }] }, T);
    expect(changedSectors(original, edited)).toEqual([4]); // a seção 1, no quinto setor (make-save gira 3)
  });

  it('sem nenhuma mudança, o arquivo sai idêntico', () => {
    expect(editQuetzal(save(), {}, T)).toEqual(save());
  });

  it('mantém os bytes que o emulador guarda depois do save', () => {
    const extra = new Uint8Array(0x20000 + 16).fill(0xA5);
    extra.set(save());
    const edited = editQuetzal(extra, { money: 1 }, T);
    expect(edited.length).toBe(0x20000 + 16);
    expect([...edited.subarray(0x20000)]).toEqual(Array(16).fill(0xA5));
  });

  it('Dado um Meowth, quando mudo IVs e EVs, então os stats e o HP acompanham', () => {
    const ivs = { hp: 31, atk: 20, def: 10, spe: 31, spa: 5, spd: 15 };
    const evs = { hp: 4, atk: 252, def: 0, spe: 252, spa: 0, spd: 0 };
    const m = read(editQuetzal(save(), { party: [{ slot: 1, ivs, evs, nature: 'Jolly' }] }, T)).party[0];
    expect(m.ivs).toEqual(ivs);
    expect(m.evs).toEqual(evs);
    // Os números que o próprio jogo mostrou para esta edição
    expect(m.stats).toEqual({ hp: 222, atk: 178, def: 85, spe: 306, spa: 81, spd: 100 });
    expect(m.hp).toBe(222);
  });

  it('o resto do Pokémon e os outros da equipe ficam como estavam', () => {
    const [a, other] = read(save()).party;
    const [b, otherAfter] = read(editQuetzal(save(), { party: [{ slot: 1, ivs: zero }] }, T)).party;
    for (const k of ['nickname', 'level', 'exp', 'shiny', 'friendship', 'item', 'moves', 'nature', 'gender', 'ot', 'evs']) expect(b[k]).toEqual(a[k]);
    expect(otherAfter).toEqual(other);
  });

  it('Dado um Pokémon ferido, quando os stats mudam, então ele continua ferido; desmaiado continua desmaiado', () => {
    const hp = (before, iv) => read(editQuetzal(save({ hp: before }), { party: [{ slot: 1, ivs: { ...max, hp: iv } }] }, T)).party[0].hp;
    expect(hp(100, 0)).toBe(100);
    expect(hp(220, 0)).toBe(190); // o máximo novo é 190
    expect(hp(0, 0)).toBe(0);
  });

  // PID 0x3FA + 13 passa do byte baixo: o jogo mostrou Relaxed e fêmea. É ele que decide a natureza e o gênero.
  it('Dado um Meowth macho e shiny, quando mudo para qualquer natureza, então ele continua macho e shiny', () => {
    for (const nature of T_NATURES) {
      const m = read(editQuetzal(save(), { party: [{ slot: 1, nature }] }, T)).party[0];
      expect([m.nature.name, m.pidNature, m.gender.symbol, m.shiny]).toEqual([nature, null, '♂', true]);
    }
  });

  it('Dada uma fêmea, inclusive de espécie com poucas fêmeas, a natureza nova não muda o gênero', () => {
    for (const mon of [{ pid: 0x10F }, { pid: 5, species: 1 }]) { // Bulbasaur: 1 fêmea em 8
      for (const nature of T_NATURES) {
        const m = read(editQuetzal(save(mon), { party: [{ slot: 1, nature }] }, T)).party[0];
        expect([m.nature.name, m.pidNature, m.gender.symbol]).toEqual([nature, null, '♀']);
      }
    }
  });

  const refused = {
    'dinheiro negativo': { money: -1 },
    'dinheiro acima do que o jogo guarda': { money: 1000000000 },
    'dinheiro que não é número inteiro': { money: 1.5 },
    'IV acima de 31': { party: [{ slot: 1, ivs: { ...max, atk: 32 } }] },
    'IV faltando': { party: [{ slot: 1, ivs: { hp: 1 } }] },
    'EV acima de 252 num stat': { party: [{ slot: 1, evs: { ...zero, atk: 253 } }] },
    'EVs que somam mais de 508': { party: [{ slot: 1, evs: { ...zero, atk: 252, spe: 252, hp: 8 } }] },
    'natureza que não existe': { party: [{ slot: 1, nature: 'Feliz' }] },
    'posição vazia da equipe': { party: [{ slot: 3, ivs: zero }] },
    'campo que ainda não foi conferido no jogo': { party: [{ slot: 1, level: 50 }] },
    'campo do save que ainda não foi conferido no jogo': { badges: 8 },
  };
  for (const [name, changes] of Object.entries(refused)) {
    it(`recusa ${name}`, () => { expect(() => editQuetzal(save(), changes, T)).toThrow(SaveError); });
  }

  it('recusa um save com dados corrompidos, em vez de gravar por cima', () => {
    const bad = makeSave({ trainer: { name: 'Ash', tid: 1, sid: 2 }, party: [meowth] });
    bad[4 * SECTOR_SIZE + 0x700] ^= 0xFF;
    expect(() => editQuetzal(bad, { money: 1 }, T)).toThrow(SaveError);
  });
});

const T_NATURES = [
  'Hardy', 'Lonely', 'Brave', 'Adamant', 'Naughty', 'Bold', 'Docile', 'Relaxed', 'Impish', 'Lax', 'Timid', 'Hasty', 'Serious',
  'Jolly', 'Naive', 'Modest', 'Mild', 'Quiet', 'Bashful', 'Rash', 'Calm', 'Gentle', 'Sassy', 'Careful', 'Quirky',
];
