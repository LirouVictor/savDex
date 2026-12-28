// Edição de save do Unbound, vista por quem usa. O mesmo é conferido dentro do jogo em test-jogo/ (docs/EDICAO.md).
import { describe as suite, it, expect } from 'vitest';
import { editUnbound } from '../src/editor/unbound.js';
import { loadSave } from '../src/parser/load.js';
import { NATURES } from '../src/parser/index.js';
import { SaveError } from '../src/parser/save.js';
import { unboundMoveId } from '../src/parser/unbound.js';
import BASE from '../src/data/tables.js';
import G3 from '../src/data/gen3.json';
import U from '../src/data/unbound.json';
import { makeUnboundSave } from './helpers/make-unbound.js';

const T = { ...BASE, unbound: U };
const zero = { hp: 0, atk: 0, def: 0, spe: 0, spa: 0, spd: 0 };
const max = { hp: 31, atk: 31, def: 31, spe: 31, spa: 31, spd: 31 };
const trainer = { name: 'Aaaaaaa', tid: 38642, sid: 64120 };
const otId = ((trainer.sid << 16) | trainer.tid) >>> 0;
const shinyPid = lo => (((trainer.tid ^ trainer.sid ^ lo) << 16) | lo) >>> 0;
const CHARIZARD = 6, EEVEE = 133, UNOWN = 201, SHEDINJA = 303;
const TACKLE = 33, GROWL = 45, FLAMETHROWER = 53, THUNDERBOLT = 85, LEECH_FANG = -355;

// O Charizard que o próprio jogo mostrou no emulador, com estes stats (PID 0x1234567: Bashful, macho)
const charizard = {
  pid: 0x1234567, otId, nickname: 'Charizard', species: CHARIZARD, level: 50, exp: 117360, item: 68, friendship: 90,
  ivs: [31, 20, 10, 31, 5, 15], evs: [4, 252, 0, 252, 0, 0], stats: [154, 130, 88, 152, 116, 97], moves: [[TACKLE, 56], [GROWL, 40]],
};
const eevee = { pid: 0x120, otId, nickname: 'Vee', species: EEVEE, level: 20, exp: 8000, moves: [[TACKLE, 35]] };
const save = (mon = {}, extra = {}) => makeUnboundSave({
  trainer, party: [{ ...charizard, ...mon }, eevee], pc: { 0: { pid: 0x11, otId, species: EEVEE, exp: 125 } }, ...extra,
});
const read = bytes => loadSave(bytes, BASE, G3, U).data;
const edit = (mon, change) => read(editUnbound(save(mon), { party: [{ slot: 1, ...change }] }, T)).party[0];
const changedSectors = (a, b) => [...new Set([...a.keys()].filter(i => a[i] !== b[i]).map(i => i >> 12))];
/** O byte dos PP Ups (2 bits por golpe) do primeiro da equipe, que o leitor não mostra. */
const PP_UPS = 0x1000 + 0x38 + 40;
function withPpUps(bytes, ups) {
  bytes[PP_UPS] = ups;
  const dv = new DataView(bytes.buffer);
  let sum = 0;
  for (let k = 0; k < 0xFF0; k += 4) sum = (sum + dv.getUint32(0x1000 + k, true)) >>> 0;
  dv.setUint16(0x1FF6, ((sum >>> 16) + (sum & 0xFFFF)) & 0xFFFF, true);
  return bytes;
}

suite('editar o save do Unbound', () => {
  it('Dado um save, quando mudo o dinheiro, então ele reabre com o valor novo e sem aviso', () => {
    const d = read(editUnbound(save(), { money: 7654321 }, T));
    expect(d.summary.money.value).toBe(7654321);
    expect(d.warnings).toEqual([]);
  });

  it('o arquivo aberto não é alterado, e só a seção da equipe muda no novo', () => {
    const original = save(), copy = original.slice();
    const edited = editUnbound(original, { money: 1, party: [{ slot: 1, ivs: zero }] }, T);
    expect(original).toEqual(copy);
    expect(changedSectors(original, edited)).toEqual([1]);
    expect(editUnbound(original, {}, T)).toEqual(copy);
  });

  it('mantém os bytes que o emulador guarda depois do save', () => {
    const extra = new Uint8Array(0x20000 + 16).fill(0xA5);
    extra.set(save());
    const edited = editUnbound(extra, { money: 1 }, T);
    expect([...edited.subarray(0x20000)]).toEqual(Array(16).fill(0xA5));
  });

  // 156/133/89/154/118/99 é o que o jogo mostrou ao subir este Charizard para o 51 com Rare Candy
  it('Dado um Charizard de nível 50, quando mudo para o 51, então os stats são os que o jogo calcula', () => {
    const m = edit({}, { level: 51 });
    expect(m.stats).toEqual({ hp: 156, atk: 133, def: 89, spe: 154, spa: 118, spd: 99 });
    expect([m.level, m.exp, m.hp]).toEqual([51, 125126, 156]);
  });

  // No nível 1 a tabela da ROM pede 1 de experiência: com 0, o jogo baixaria para o nível 0
  it('a experiência do nível é a da tabela da ROM, na curva da espécie', () => {
    expect([1, 2, 50, 100].map(level => edit({}, { level }).exp)).toEqual([1, 9, 117360, 1059860]); // Medium Slow
    expect(edit({ species: EEVEE }, { level: 30 }).exp).toBe(27000); // Medium Fast
    expect(edit({ species: SHEDINJA }, { level: 100 }).exp).toBe(600000); // Erratic
    // Pela fórmula seriam 276 458, e o jogo pede 276 915: ele o trataria como nível 69
    expect(edit({ species: SHEDINJA }, { level: 70 }).exp).toBe(276915);
  });

  it('mandar o nível que ele já tem não apaga a experiência ganha dentro do nível', () => {
    expect(edit({ exp: 120000 }, { level: 50 }).exp).toBe(120000);
  });

  it('Dados IVs e EVs novos, então os stats e o HP acompanham, e o resto fica como estava', () => {
    const [a, other] = read(save()).party;
    const edited = read(editUnbound(save(), { party: [{ slot: 1, ivs: max, evs: { ...zero, hp: 252, def: 252, spd: 6 } }] }, T));
    const [b, otherAfter] = edited.party;
    expect(b.stats).toEqual({ hp: 185, atk: 104, def: 130, spe: 120, spa: 129, spd: 106 });
    expect(b.hp).toBe(185);
    for (const k of ['pid', 'nickname', 'level', 'exp', 'item', 'moves', 'nature', 'gender', 'shiny', 'ability', 'ot', 'friendship']) expect(b[k], k).toEqual(a[k]);
    expect(otherAfter).toEqual(other);
  });

  it('mudar os IVs não apaga a marca de habilidade oculta', () => {
    expect(edit({ hidden: true }, { ivs: zero }).ability.name).toBe('Solar Power');
  });

  it('Dado um Pokémon ferido, então ele continua ferido; desmaiado continua desmaiado', () => {
    const hp = before => {
      const bytes = save({ stats: [before, 130, 88, 152, 116, 97] });
      new DataView(bytes.buffer).setUint16(0x1000 + 0x38 + 88, 154, true); // o HP máximo, com o atual em `before`
      return read(editUnbound(withPpUps(bytes, 0), { party: [{ slot: 1, level: 10 }] }, T)).party[0].hp;
    };
    expect([hp(12), hp(0)]).toEqual([12, 0]);
    expect(hp(150)).toBe(38); // o máximo no nível 10: (2 × 78 + 31 + 1) / 10 + 20
  });

  // A natureza, o gênero, o brilho e a 1ª ou 2ª habilidade saem todos do mesmo número (PID)
  for (const [who, mon] of Object.entries({
    'macho': {},
    'fêmea de espécie com 1 fêmea em 8': { pid: 0x1234604 },
    'macho shiny': { pid: shinyPid(0x4567) },
    'fêmea shiny': { pid: shinyPid(0x4604) },
    'Eevee com a 2ª habilidade': { species: EEVEE, pid: 0x1235 },
    'Eevee shiny com a 1ª habilidade': { species: EEVEE, pid: shinyPid(0x12F0) },
    'com a habilidade oculta': { hidden: true },
  })) {
    it(`Dado um Pokémon ${who}, quando mudo para qualquer natureza, então só ela muda`, () => {
      const [before] = read(save(mon)).party;
      for (const nature of NATURES) {
        const m = edit(mon, { nature });
        expect([m.nature.name, m.gender.symbol, m.shiny, m.ability.name]).toEqual([nature, before.gender.symbol, before.shiny, before.ability.name]);
      }
    });
  }

  it('Dado um Charizard Bashful, quando ele vira Adamant, então o ataque sobe e o ataque especial desce', () => {
    expect(edit({}, { nature: 'Adamant' }).stats).toEqual({ hp: 154, atk: 143, def: 88, spe: 152, spa: 104, spd: 97 });
  });

  // A letra do Unown sai de 2 bits de cada byte do PID
  it('a natureza nova não troca a letra do Unown', () => {
    const letter = p => (((p >>> 18) & 0xC0) | ((p >>> 12) & 0x30) | ((p >>> 6) & 0xC) | (p & 3)) % 28;
    for (const pid of [0x1234567, shinyPid(0x4567)]) {
      for (const nature of NATURES) expect(letter(edit({ species: UNOWN, pid }, { nature }).pid)).toBe(letter(pid));
    }
  });

  it('Dada outra habilidade da espécie, então só ela muda', () => {
    for (const pid of [0x1234, 0x1235, shinyPid(0x12F0)]) {
      for (const hidden of [false, true]) {
        const [before] = read(save({ species: EEVEE, pid, hidden })).party;
        ['Run Away', 'Adaptability', 'Anticipation'].forEach((name, ability) => {
          const m = edit({ species: EEVEE, pid, hidden }, { ability });
          expect([m.ability.name, m.nature, m.gender, m.shiny, m.ivs, m.stats]).toEqual([name, before.nature, before.gender, before.shiny, before.ivs, before.stats]);
        });
      }
    }
  });

  it('natureza e habilidade mudam juntas', () => {
    const m = edit({ species: EEVEE, pid: 0x1234 }, { nature: 'Jolly', ability: 1 });
    expect([m.nature.name, m.ability.name]).toEqual(['Jolly', 'Adaptability']);
  });

  it('Dada a habilidade de agora mandada de novo, então o PID não muda', () => {
    expect(edit({}, { ability: 0, nature: 'Bashful' }).pid).toBe(0x1234567);
  });

  it('Dados golpes novos, então entram com o PP cheio, e o que ele já sabia leva o PP e os PP Ups que tinha', () => {
    const bytes = withPpUps(save({ moves: [[TACKLE, 50], [GROWL, 7]] }), 0b0111); // Tackle com 3 PP Ups, Growl com 1
    const edited = editUnbound(bytes, { party: [{ slot: 1, moves: [FLAMETHROWER, GROWL, LEECH_FANG, TACKLE] }] }, T);
    expect(read(edited).party[0].moves.map(m => [m.name, m.pp])).toEqual([['Flamethrower', 15], ['Growl', 7], ['Leech Fang', 10], ['Tackle', 50]]);
    expect(edited[PP_UPS]).toBe(0b11000100);
  });

  it('tirar golpes limpa o lugar deles', () => {
    const edited = editUnbound(withPpUps(save(), 0b1111), { party: [{ slot: 1, moves: [THUNDERBOLT] }] }, T);
    expect(read(edited).party[0].moves.map(m => m.name)).toEqual(['Thunderbolt']);
    expect(edited[PP_UPS]).toBe(0);
  });

  it('trocar golpes ou habilidade não mexe nos stats, mesmo que os salvos estejam desatualizados', () => {
    expect(edit({ stats: [99, 1, 2, 3, 4, 5] }, { moves: [GROWL], ability: 2 }).stats).toEqual({ hp: 99, atk: 1, def: 2, spe: 3, spa: 4, spd: 5 });
  });

  const maxStrike = -821;
  const refused = {
    'dinheiro acima do que o jogo mostra': { money: 1000000000 },
    'IV acima de 31': { party: [{ slot: 1, ivs: { ...max, atk: 32 } }] },
    'EVs que somam mais de 510': { party: [{ slot: 1, evs: { ...zero, atk: 252, spe: 252, hp: 7 } }] },
    'natureza que não existe': { party: [{ slot: 1, nature: 'Feliz' }] },
    'posição vazia da equipe': { party: [{ slot: 3, ivs: zero }] },
    'nível 0': { party: [{ slot: 1, level: 0 }] },
    'golpe repetido': { party: [{ slot: 1, moves: [TACKLE, TACKLE] }] },
    'golpe que o Unbound não tem': { party: [{ slot: 1, moves: [99999] }] },
    'golpe de Dynamax': { party: [{ slot: 1, moves: [maxStrike] }] },
    'habilidade que a espécie não tem': { party: [{ slot: 1, ability: 1 }] },
    'campo que ainda não foi conferido no jogo': { party: [{ slot: 1, item: 1 }] },
  };
  for (const [name, changes] of Object.entries(refused)) {
    it(`recusa ${name}`, () => { expect(() => editUnbound(save(), changes, T)).toThrow(SaveError); });
  }
  it('o golpe de Dynamax usado na recusa existe mesmo na tabela', () => { expect(U.moves[unboundMoveId(maxStrike, U)]).toBe('Max Strike P'); });

  it('recusa um save com dados corrompidos', () => {
    const bad = save();
    bad[0x1700] ^= 0xFF;
    expect(() => editUnbound(bad, { money: 1 }, T)).toThrow(SaveError);
  });

  it('recusa a versão mais nova do Unbound, que não foi conferida', () => {
    expect(() => editUnbound(save({}, { signature: 0x01122000 }), { money: 1 }, T)).toThrow(SaveError);
  });
});
