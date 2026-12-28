// Monta saves sintéticos dos hacks do pokeemerald-expansion (formato em docs/formatos/expansion.md), para testes que não
// dependem de um save real. Os números de posição estão escritos aqui de novo, de propósito: se o leitor mudar sem querer,
// o teste acusa.
import { encodeText } from '../../src/parser/charset.js';

const ORDERS = ['GAEM', 'GAME', 'GEAM', 'GEMA', 'GMAE', 'GMEA', 'AGEM', 'AGME', 'AEGM', 'AEMG', 'AMGE', 'AMEG',
  'EGAM', 'EGMA', 'EAGM', 'EAMG', 'EMGA', 'EMAG', 'MGAE', 'MGEA', 'MAGE', 'MAEG', 'MEGA', 'MEAG'];

// Posições comuns a quase todos; cada jogo muda o que é dele
const COMMON = { signature: 0x08012025, pcHead: 4, name: 7, tid: 0x0A, time: 0x0E, party: 0x234, money: 0x490 };
const LAYOUT = {
  imperium: { ...COMMON, sectors: 28, data: 0xFF4, pc: 17, mon: 80, boxes: 14, key: 0x44, flags: 0x19C4, badges: 0x867, seen: 0x2F58, caught: 0x2FD9, noEvs: 0x31A },
  journey: { ...COMMON, signature: 0x21325842, sectors: 14, data: 0xF80, pc: 5, mon: 68, boxes: 21, key: 0xAC, flags: 0x1270, badges: 0x820, seen: 0x358C, caught: 0x360D },
  heartsoul: { ...COMMON, sectors: 14, data: 0xF80, pc: 5, mon: 80, boxes: 14, key: 0xAC, party: 0x238, money: 0x494, flags: 0x198C, badges: 0x880, seen: 0x39C0, caught: 0x3A7F },
  gen3evolved: { ...COMMON, sectors: 18, data: 0xF80, pc: 6, mon: 80, boxes: 18, key: 0xB0, name: 12, tid: 0x0F, time: 0x14, flags: 0x1760, badges: 0x820, seen: 0x2BD4, caught: 0x2C55 },
  superemerald: { ...COMMON, sectors: 14, data: 0xF80, pc: 5, pcSignature: 0x08015025, pcHead: 1, mon: 78, boxes: 15, key: 0xAC, flags: 0x1270, badges: 0x867, seen: 0x33AC, caught: 0x342D },
};

const ivWord = m => (m.ivs || [0, 0, 0, 0, 0, 0]).reduce((w, v, j) => w | (v << (5 * j)), 0);
const HYPER = ['hp', 'atk', 'def', 'spe', 'spa', 'spd'];

/** As partes dos dados, já nas palavras de 32 bits que o jogo criptografa. */
function words(game, m) {
  const nick = encodeText(m.nickname ?? '', 12), extra = [10, 11].map(k => (nick[k] === 0xFF ? 0 : nick[k]));
  const moves = [0, 1, 2, 3].map(j => m.moves?.[j] ?? [0, 0]), evs = m.evs || [0, 0, 0, 0, 0, 0];
  const hyper = k => ((m.hyper || []).includes(HYPER[k]) ? 1 : 0);
  if (game === 'journey') return [
    m.species | ((m.item ?? 0) << 16) | ((m.ball ?? 1) << 26),
    (m.exp ?? 0) | (extra[0] << 21) | ((m.abilityNum ?? 0) << 29),
    ((m.friendship ?? 70) << 8) | (extra[1] << 16) | (0x58 << 24),
    moves[0][0] | (moves[1][0] << 16),
    moves[2][0] | (moves[3][0] << 11) | (5 << 22),
    moves.reduce((w, [, pp], j) => w | (pp << (7 * j)), 0),
    evs[0] | (evs[1] << 8) | (evs[2] << 16) | (evs[3] << 24),
    evs[4] | (evs[5] << 8) | [0, 1, 2, 3].reduce((w, k) => w | (hyper(k) << (28 + k)), 0),
    ivWord(m) | (hyper(4) << 30) | (hyper(5) << 31),
  ];
  const b = new Uint8Array(48), dv = new DataView(b.buffer);
  dv.setUint32(0, m.species | ((m.item ?? 0) << 16), true);
  dv.setUint32(4, (m.exp ?? 0) | (extra[0] << 21), true);
  b[9] = m.friendship ?? 70;
  dv.setUint16(10, (m.ball ?? 1) | (extra[1] << 6), true);
  moves.forEach(([id, pp], j) => { dv.setUint16(12 + 2 * j, id | (j === 3 ? (hyper(0) << 14) | (hyper(1) << 15) : 0), true); b[20 + j] = pp | (hyper(2 + j) << 7); });
  b.set(evs, 24);
  dv.setUint32(40, ivWord(m) | (m.egg ? 1 << 30 : 0), true);
  dv.setUint32(44, (m.abilityNum ?? 0) << 29, true);
  return [...ORDERS[(m.pid >>> 0) % 24]].flatMap(c => [0, 4, 8].map(k => dv.getUint32('GAEM'.indexOf(c) * 12 + k, true)));
}

/**
 * Pokémon de 80 bytes, 68 (Journey) ou 78 (PC do Super Emerald: sem os 2 do checksum); na equipe, 100 em todos.
 * @param {{pid:number, otId:number, species:number, item?:number, ball?:number, exp?:number, friendship?:number, hpLost?:number,
 *   moves?:Array<[number,number]>, evs?:number[], ivs?:number[], hyper?:string[], egg?:boolean, nickname?:string, otName?:string,
 *   abilityNum?:number, mint?:number, shinyFlip?:boolean, level?:number, hp?:number, stats?:number[]}} m `evs`, `ivs` e `stats`
 *   na ordem do jogo: HP, Ataque, Defesa, Velocidade, Sp. Atk, Sp. Def; `mint` = natureza da personalidade XOR a mudada
 */
export function encodeMon(game, m, party = false) {
  const out = new Uint8Array(party ? 100 : Math.max(LAYOUT[game].mon, game === 'journey' ? 68 : 80)), dv = new DataView(out.buffer);
  dv.setUint32(0, m.pid >>> 0, true);
  dv.setUint32(4, m.otId >>> 0, true);
  out.set(encodeText(m.nickname ?? '', 12).subarray(0, 10), 8);
  out[0x12] = 2 | ((m.mint ?? 0) << 3);
  out[0x13] = 2 | (m.egg ? 4 : 0);
  out.set(encodeText(m.otName ?? 'ASH', 7), 0x14);
  const data = words(game, m).map(w => w >>> 0);
  dv.setUint16(0x1C, data.reduce((a, w) => a + (w & 0xFFFF) + (w >>> 16), 0) & 0xFFFF, true);
  dv.setUint16(0x1E, (m.hpLost ?? 0) | (m.shinyFlip ? 1 << 14 : 0), true);
  data.forEach((w, k) => dv.setUint32(32 + 4 * k, (w ^ m.pid ^ m.otId) >>> 0, true));
  if (party) {
    out[84] = m.level ?? 1;
    dv.setUint16(86, m.hp ?? m.stats?.[0] ?? 1, true);
    (m.stats || [1, 1, 1, 1, 1, 1]).forEach((v, j) => dv.setUint16(88 + 2 * j, v, true));
  }
  return !party && LAYOUT[game].mon === 78 ? Uint8Array.from([...out.subarray(0, 28), ...out.subarray(30)]) : out;
}

/**
 * Save inteiro. `pc`: { posição: pokémon }, com 30 posições por caixa; `noEvs` liga o Minimal Grinding do Imperium; `flags`, outras flags;
 * `turn`, quantos setores o save está girado; `semExtra` deixa vazios os setores em que o Journey guarda o fim do PC.
 */
export function makeExpansionSave(game, o) {
  const L = LAYOUT[game], u8 = new Uint8Array(0x20000).fill(0xFF), dv = new DataView(u8.buffer);
  const blocks = new Uint8Array(L.data * L.sectors), b = new DataView(blocks.buffer), sb1 = L.data;
  const S = { hours: 1, minutes: 2, seconds: 3, money: 3000, badges: 0, caught: [], seen: [], ...o.summary }, key = 0x12345678;
  const bit = (at, n) => { blocks[at + (n >> 3)] |= 1 << (n & 7); };
  blocks.set(encodeText(o.trainer.name, L.name), 0);
  b.setUint16(L.tid, o.trainer.tid, true);
  b.setUint16(L.tid + 2, o.trainer.sid, true);
  b.setUint16(L.time, S.hours, true);
  blocks[L.time + 2] = S.minutes;
  blocks[L.time + 3] = S.seconds;
  b.setUint32(L.key, key, true);
  const party = o.party || [];
  blocks[sb1 + L.party] = party.length;
  party.forEach((m, i) => blocks.set(encodeMon(game, m, true), sb1 + L.party + 4 + i * 100));
  b.setUint32(sb1 + L.money, (S.money ^ key) >>> 0, true);
  for (let i = 0; i < S.badges; i++) bit(sb1 + L.flags, L.badges + i);
  for (const n of o.flags || []) bit(sb1 + L.flags, n);
  if (o.noEvs) bit(sb1 + L.flags, L.noEvs);
  for (const n of S.seen) bit(sb1 + L.seen, n - 1);
  for (const n of S.caught) bit(sb1 + L.caught, n - 1);

  const pc = new Uint8Array(L.data * 11), names = L.pcHead + L.boxes * 30 * L.mon;
  for (const [i, m] of Object.entries(o.pc || {})) pc.set(encodeMon(game, m), L.pcHead + Number(i) * L.mon);
  for (let k = 0; k < L.boxes; k++) pc.set(encodeText(o.boxNames?.[k] ?? `Box${k + 1}`, 9), names + k * 9);
  const inSlot = (L.sectors - L.pc) * L.data;
  blocks.set(pc.subarray(0, inSlot), L.pc * L.data);

  const sum = (at, size) => { let s = 0; for (let k = 0; k < size; k += 4) s = (s + dv.getUint32(at + k, true)) >>> 0; return ((s >>> 16) + (s & 0xFFFF)) & 0xFFFF; };
  for (let id = 0; id < L.sectors; id++) {
    const at = ((id + (o.turn ?? 3)) % L.sectors) * 0x1000; // o jogo grava os setores girados, um a mais a cada vez que salva
    u8.set(blocks.subarray(id * L.data, (id + 1) * L.data), at);
    dv.setUint16(at + 0xFF4, id, true);
    dv.setUint16(at + 0xFF6, sum(at, L.data), true);
    dv.setUint32(at + 0xFF8, (id >= L.pc && L.pcSignature) || L.signature, true);
    dv.setUint32(at + 0xFFC, 3, true);
  }
  if (game === 'journey' && !o.semExtra) [30, 31].forEach((sector, k) => {
    const at = sector * 0x1000;
    u8.fill(0, at, at + 0x1000);
    u8.set(pc.subarray(inSlot + k * L.data, inSlot + (k + 1) * L.data), at);
    dv.setUint16(at + 0xFF4, sum(at, L.data), true);
    dv.setUint32(at + 0xFF8, L.signature, true);
  });
  return u8;
}
