// Hacks feitos sobre o pokeemerald-expansion: um leitor só, com as posições de cada jogo em EXPANSION_GAMES.
//
// O registro do Pokémon (readMon) é o da Gen 3 (80 bytes no PC, 100 na equipe, com a mesma criptografia), mas o expansion guarda
// mais coisas nos bits que sobravam: espécie e golpes de 11 bits, item de 10, exp de 21, a Poké Ball num campo de 6, a 2ª
// parte do apelido (12 letras), a natureza mudada por Mint, o Hyper Training e a habilidade em 2 bits. O Journey tem um registro só
// dele, mais curto (readJourneyMon), e o PC do Super Emerald guarda o comum sem o checksum (readShortMon).
//
// As posições do save vêm do cabeçalho da própria ROM (tools/build-expansion.mjs confere) e do que o jogo mostra:
// docs/formatos/expansion.md diz o que foi conferido em cada um.

import { t } from '../i18n.js';
import { decodeText } from './charset.js';
import { natureFromId } from './natures.js';
import { calcStats, hiddenPowerType } from './stats.js';
import { SaveError, STAT_ORDER } from './save.js';
import { levelForExp, unpackMon } from './gen3.js';
import { dexBits, dexSummary, playTime, summary, bitList, badgeSummary } from './summary.js';

/**
 * Jogos da família. `id` é o de data.game.id; `dexNome`, a Pokédex que o jogo usa quando não é a Nacional.
 * `save` (o SoulGold tem leitor próprio, soulgold.js, e não usa): `sectors` por slot e `slots`; `data` = bytes de dados por
 * setor; `pc` = 1º setor do PC, com `boxes` caixas de Pokémon de `mon` bytes; `extra` = setores, fora dos slots, onde o PC
 * continua quando não cabe; `sb2`/`sb1` = tamanho dos blocos; o resto são posições neles; `badges` = por região, a 1ª flag
 * das insígnias (e a ordem delas, quando não é a dos ginásios), e `noEvs` = flag do modo em que o jogo ignora os EVs nos
 * stats (Minimal Grinding, do Imperium).
 * Só em quem difere do comum: `nameLen`, `tid` e `time` (o nome de 12 letras empurra o resto), `pcSignature` (os setores do PC
 * têm outra assinatura), `pcHead` (bytes antes do 1º Pokémon do PC), `dexBytes` (tamanho da lista de vistos) e `byParty`
 * (setores iguais aos do Emerald oficial: só a equipe no lugar certo diz que o save é dele).
 */
export const EXPANSION_GAMES = {
  soulgold: { id: 'soulgold', name: 'Pokémon SoulGold', short: 'SoulGold', dexNome: 'Johto' },
  imperium: {
    id: 'imperium', name: 'Pokémon Emerald Imperium', short: 'Emerald Imperium', code: 'BPEE',
    save: { signature: 0x08012025, sectors: 28, slots: 1, data: 0xFF4, pc: 17, boxes: 14, mon: 80, sb2: 0xA0C, sb1: 0x3844, key: 0x44,
      partyCount: 0x234, party: 0x238, money: 0x490, flags: 0x19C4, badges: [['hoenn', 0x867]], noEvs: 0x31A, seen: 0x2F58, caught: 0x2FD9, dexBits: 1025 },
  },
  journey: {
    id: 'journey', name: 'Pokémon Journey', short: 'Journey', code: 'BPRE',
    save: { signature: 0x21325842, sectors: 14, slots: 2, data: 0xF80, pc: 5, boxes: 21, mon: 68, extra: [30, 31], sb2: 0xF80, sb1: 0x3DFC, key: 0xAC,
      partyCount: 0x234, party: 0x238, money: 0x490, flags: 0x1270, badges: [['kanto', 0x820]], seen: 0x358C, caught: 0x360D, dexBits: 1025 },
  },
  heartsoul: {
    id: 'heartsoul', name: 'Pokémon Heart and Soul', short: 'Heart and Soul', code: 'BPEE',
    save: { signature: 0x08012025, sectors: 14, slots: 2, data: 0xF80, pc: 5, boxes: 14, mon: 80, sb2: 0xF34, sb1: 0x3D90, key: 0xAC,
      partyCount: 0x238, party: 0x23C, money: 0x494, flags: 0x198C, badges: [['johto', 0x880], ['kanto', 0x888, [0, 1, 2, 3, 5, 4, 6, 7]]],
      seen: 0x39C0, caught: 0x3A7F, dexBits: 1025, dexBytes: 191, byParty: true },
  },
  gen3evolved: {
    id: 'gen3evolved', name: 'Pokémon Generation 3 Evolved', short: 'Generation 3 Evolved', code: 'BPRE',
    save: { signature: 0x08012025, sectors: 18, slots: 1, data: 0xF80, pc: 6, boxes: 18, mon: 80, sb2: 0xA5C, sb1: 0x4568, key: 0xB0, nameLen: 12, tid: 0x0F, time: 0x14,
      partyCount: 0x234, party: 0x238, money: 0x490, flags: 0x1760, badges: [['kanto', 0x820]], seen: 0x2BD4, caught: 0x2C55, dexBits: 1025 },
  },
  superemerald: {
    id: 'superemerald', name: 'Pokémon Super Emerald', short: 'Super Emerald', code: 'BPEE',
    save: { signature: 0x08012025, sectors: 14, slots: 2, data: 0xF80, pc: 5, pcSignature: 0x08015025, pcHead: 1, boxes: 15, mon: 78,
      sb2: 0xF2C, sb1: 0x3D9C, key: 0xAC,
      partyCount: 0x234, party: 0x238, money: 0x490, flags: 0x1270, badges: [['hoenn', 0x867], ['kanto', 0xDF0]],
      seen: 0x33AC, caught: 0x342D, dexBits: 1025 },
  },
};

/** Hacks com tabelas tiradas da ROM (golpes, evoluções e números do próprio jogo). */
export const HACKS = ['quetzal', 'unbound', ...Object.keys(EXPANSION_GAMES)];

const PER_BOX = 30, PARTY_MON = 100, BOX_NAME = 9;
const pcHead = L => L.pcHead ?? 4;
const boxNames = L => pcHead(L) + L.boxes * PER_BOX * L.mon;
const pcSize = L => boxNames(L) + L.boxes * BOX_NAME;
const NO_EVS = Object.fromEntries(STAT_ORDER.map(k => [k, 0]));
const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');

function checksum(dv, o, size) {
  let sum = 0;
  for (let k = 0; k < size; k += 4) sum = (sum + dv.getUint32(o + k, true)) >>> 0;
  return ((sum >>> 16) + (sum & 0xFFFF)) & 0xFFFF;
}

/** Bytes usados de cada setor: só até onde o bloco vai (o checksum do jogo cobre isso). */
function sectionSize(L, id) {
  const piece = (total, k) => Math.max(0, Math.min(L.data, total - k * L.data));
  if (id === 0) return Math.min(L.data, L.sb2);
  return id < L.pc ? piece(L.sb1, id - 1) : L.data;
}

/** Slots completos do jogo, do melhor para o pior: checksums certos primeiro, depois o mais novo. */
function slots(u8, L) {
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  return Array.from({ length: L.slots }, (_, slot) => {
    const sections = {}, bad = [];
    let index = -1;
    for (let i = slot * L.sectors; i < (slot + 1) * L.sectors; i++) {
      const o = i * 0x1000, id = dv.getUint16(o + 0xFF4, true);
      if (id >= L.sectors || dv.getUint32(o + 0xFF8, true) !== ((id >= L.pc && L.pcSignature) || L.signature) || sections[id] !== undefined) return null;
      sections[id] = o;
      index = Math.max(index, dv.getUint32(o + 0xFFC, true));
      const size = sectionSize(L, id);
      if (size && id < L.pc + Math.ceil(pcSize(L) / L.data) && checksum(dv, o, size) !== dv.getUint16(o + 0xFF6, true) && checksum(dv, o, L.data) !== dv.getUint16(o + 0xFF6, true)) bad.push(id);
    }
    return { sections, index, bad };
  }).filter(Boolean).sort((a, b) => a.bad.length - b.bad.length || b.index - a.index);
}

/** O bloco principal do slot (SaveBlock1), com os setores em ordem. */
function mainBlock(u8, L, { sections }) {
  const out = new Uint8Array(L.sb1);
  for (let k = 0; k * L.data < L.sb1; k++) out.set(u8.subarray(sections[k + 1], sections[k + 1] + Math.min(L.data, L.sb1 - k * L.data)), k * L.data);
  return out;
}

/** Há Pokémon na equipe, e todos conferem? (só para `byParty`) */
function partyFits(u8, L, slot) {
  const sb1 = mainBlock(u8, L, slot), count = sb1[L.partyCount];
  return count > 0 && count <= 6 && Array.from({ length: count }, (_, i) => readMon(sb1, L.party + i * PARTY_MON)).every(m => m?.checksumOk);
}

/**
 * O jogo da família que gravou este save, ou null. O Imperium usa os 28 setores num slot só; o Generation 3 Evolved, 18; o
 * Journey tem assinatura própria, e o Super Emerald, outra nos setores do PC. O Heart and Soul se reconhece pela equipe.
 */
export function expansionGame(u8) {
  if (u8.length < 0x20000) return null;
  return Object.values(EXPANSION_GAMES).find(({ save }) => {
    const [slot] = save ? slots(u8, save) : [];
    return slot && (!save.byParty || partyFits(u8, save, slot));
  })?.id ?? null;
}

/** Pokémon do expansion no registro de 80 bytes (o começo do de 100 da equipe). */
function readMon(u8, o) {
  const p = unpackMon(u8, o);
  if (!p) return null;
  const { data, dv } = p;
  const growth = data.getUint32(0, true), species = growth & 0x7FF;
  if (!species) return null;
  const expWord = data.getUint32(4, true), ballWord = data.getUint16(10, true);
  const attacks = [0, 1, 2, 3].map(j => data.getUint16(12 + 2 * j, true)), pps = [0, 1, 2, 3].map(j => data.getUint8(20 + j));
  const ivWord = data.getUint32(40, true), last = data.getUint32(44, true), hpWord = dv.getUint16(0x1E, true);
  // As letras 11 e 12 do apelido ficam no bloco Growth, entre a exp e a Poké Ball; 0 = sem letra
  const more = [(expWord >>> 21) & 0xFF, (ballWord >> 6) & 0xFF];
  const nick = Uint8Array.from([...u8.subarray(o + 8, o + 18), ...more.map(c => c || 0xFF)]);
  // Hyper Training: HP e Ataque nos bits de cima do 4º golpe; Defesa, Velocidade, Sp. Atk e Sp. Def no bit 7 dos PP
  const hyper = [(attacks[3] >> 14) & 1, attacks[3] >> 15, ...pps.map(v => v >> 7)];
  return {
    pid: p.pid, otId: p.otId, checksumOk: p.checksumOk,
    nickname: decodeText(nick, 0, 12), otName: decodeText(u8, o + 0x14, 7),
    hiddenNature: u8[o + 0x12] >> 3,
    speciesId: species, itemId: (growth >>> 16) & 0x3FF, exp: expWord & 0x1FFFFF,
    friendship: data.getUint8(9), ballId: ballWord & 0x3F,
    moves: attacks.map((v, j) => ({ id: v & 0x7FF, pp: pps[j] & 0x7F })).filter(m => m.id),
    evs: Object.fromEntries(STAT_ORDER.map((k, j) => [k, data.getUint8(24 + j)])),
    ivs: Object.fromEntries(STAT_ORDER.map((k, j) => [k, (ivWord >>> (5 * j)) & 31])),
    hyper: STAT_ORDER.filter((k, j) => hyper[j]),
    isEgg: !!((ivWord >>> 30) & 1),
    metLocation: data.getUint8(37), metLevel: data.getUint16(38, true) & 0x7F,
    abilityNum: (last >>> 29) & 3,
    hpLost: hpWord & 0x3FFF, shinyFlip: (hpWord >>> 14) & 1,
    raw: hex(u8.subarray(o, o + 80)),
  };
}

/** Pokémon do PC do Super Emerald: o de 80 bytes sem os 2 do checksum. Sem ele, só dá para conferir se faz sentido. */
function readShortMon(u8, o) {
  const full = new Uint8Array(80);
  full.set(u8.subarray(o, o + 28));
  full.set(u8.subarray(o + 28, o + 78), 30);
  const m = readMon(full, 0);
  return m && { ...m, checksumOk: m.moves.length > 0 && m.metLevel <= 100, raw: hex(u8.subarray(o, o + 78)) };
}

/**
 * Pokémon do Journey: 68 bytes. O cabeçalho é o da Gen 3, mas os dados são 9 palavras sempre na mesma ordem (a
 * personalidade não as embaralha), com os golpes e PP em campos de bits e os EVs dentro da parte com checksum.
 */
function readJourneyMon(u8, o) {
  const dv = new DataView(u8.buffer, u8.byteOffset + o, 68);
  const pid = dv.getUint32(0, true), otId = dv.getUint32(4, true);
  if (!pid && !otId) return null;
  const w = Array.from({ length: 9 }, (_, k) => (dv.getUint32(32 + 4 * k, true) ^ pid ^ otId) >>> 0);
  const bits = (k, at, n) => (w[k] >>> at) & ((1 << n) - 1);
  if (!bits(0, 0, 11)) return null;
  const sum = w.reduce((a, v) => a + (v & 0xFFFF) + (v >>> 16), 0) & 0xFFFF;
  const nick = Uint8Array.from([...u8.subarray(o + 8, o + 18), bits(1, 21, 8) || 0xFF, bits(2, 16, 8) || 0xFF]);
  const attacks = [bits(3, 0, 11), bits(3, 16, 11), bits(4, 0, 11), bits(4, 11, 11)];
  const evs = [bits(6, 0, 8), bits(6, 8, 8), bits(6, 16, 8), bits(6, 24, 8), bits(7, 0, 8), bits(7, 8, 8)];
  const hyper = [28, 29, 30, 31].map(b => bits(7, b, 1)).concat(bits(8, 30, 1), bits(8, 31, 1));
  const hpWord = dv.getUint16(0x1E, true);
  return {
    pid, otId, checksumOk: sum === dv.getUint16(0x1C, true),
    nickname: decodeText(nick, 0, 12), otName: decodeText(u8, o + 0x14, 7),
    hiddenNature: u8[o + 0x12] >> 3,
    speciesId: bits(0, 0, 11), itemId: bits(0, 16, 10), exp: bits(1, 0, 21),
    friendship: bits(2, 8, 8), ballId: bits(0, 26, 6),
    moves: attacks.map((id, j) => ({ id, pp: bits(5, 7 * j, 7) })).filter(m => m.id),
    evs: Object.fromEntries(STAT_ORDER.map((k, j) => [k, evs[j]])),
    ivs: Object.fromEntries(STAT_ORDER.map((k, j) => [k, bits(8, 5 * j, 5)])),
    hyper: STAT_ORDER.filter((k, j) => hyper[j]),
    isEgg: !!(u8[o + 0x13] & 4),
    metLocation: bits(2, 24, 8), metLevel: bits(4, 22, 7),
    abilityNum: bits(1, 29, 2),
    hpLost: hpWord & 0x3FFF, shinyFlip: (hpWord >>> 14) & 1,
    raw: hex(u8.subarray(o, o + 68)),
  };
}

const BOX_READERS = { 68: readJourneyMon, 78: readShortMon, 80: readMon };

export function parseExpansion(u8, id) {
  const L = EXPANSION_GAMES[id].save;
  const [slot] = slots(u8, L);
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const S = slot.sections, warnings = [];
  if (slot.bad.length) warnings.push(t('Checksum inválido nos setores {list}; os dados podem estar corrompidos.', { list: slot.bad.join(', ') }));
  const join = (from, size) => {
    const out = new Uint8Array(size);
    for (let o = 0; o < size; o += L.data) out.set(u8.subarray(S[from + o / L.data], S[from + o / L.data] + Math.min(L.data, size - o)), o);
    return out;
  };
  const readBox = BOX_READERS[L.mon], read = L.mon === 68 ? readJourneyMon : readMon;
  const s0 = S[0], sb1 = mainBlock(u8, L, slot), v1 = new DataView(sb1.buffer);

  const count = sb1[L.partyCount];
  if (count > 6) throw new SaveError(t('Este save parece ser do {game}, mas a equipe não faz sentido. Pode ser de outra versão do jogo.', { game: EXPANSION_GAMES[id].name }));
  let lost = 0;
  const party = [];
  for (let i = 0; i < count; i++) {
    const o = L.party + i * PARTY_MON, m = read(sb1, o);
    if (!m) continue;
    if (!m.checksumOk) { lost++; continue; }
    party.push({ ...m, slot: i + 1, level: sb1[o + 84], hp: v1.getUint16(o + 86, true),
      stats: Object.fromEntries(STAT_ORDER.map((k, j) => [k, v1.getUint16(o + 88 + 2 * j, true)])), raw: hex(sb1.subarray(o, o + PARTY_MON)) });
  }
  if (count && !party.length) throw new SaveError(t('Este save parece ser do {game}, mas a equipe não faz sentido. Pode ser de outra versão do jogo.', { game: EXPANSION_GAMES[id].name }));

  // O PC do Journey não cabe no slot: o resto vai para setores fixos, um por pedaço, com a mesma assinatura e o checksum no
  // lugar do número. Um pedaço que não confere fica zerado, e o aviso diz isso.
  const inSlot = Math.min(pcSize(L), (L.sectors - L.pc) * L.data);
  const pc = new Uint8Array(pcSize(L));
  pc.set(join(L.pc, inSlot));
  let missing = false;
  (L.extra || []).forEach((sector, k) => {
    const o = sector * 0x1000, at = inSlot + k * L.data;
    if (o + 0x1000 <= u8.length && dv.getUint32(o + 0xFF8, true) === L.signature && checksum(dv, o, L.data) === dv.getUint16(o + 0xFF4, true))
      pc.set(u8.subarray(o, o + Math.min(L.data, pc.length - at)), at);
    else missing = true;
  });
  const names = boxNames(L), wholeBoxes = missing ? Math.floor((inSlot - pcHead(L)) / (PER_BOX * L.mon)) : L.boxes;
  if (missing) warnings.push(t('Não deu para ler as últimas caixas do PC (da {n} em diante).', { n: wholeBoxes + 1 }));
  const boxes = Array.from({ length: L.boxes }, (_, b) => {
    const list = [];
    for (let k = 0; k < PER_BOX; k++) {
      const m = readBox(pc, pcHead(L) + (b * PER_BOX + k) * L.mon);
      if (m && !m.checksumOk) lost++;
      else if (m) list.push({ ...m, slot: k + 1 });
    }
    return { index: b, name: decodeText(pc, names + b * BOX_NAME, BOX_NAME) || `Box ${b + 1}`, slots: list, partial: b >= wholeBoxes };
  });
  if (lost) warnings.push(t('{n} Pokémon com checksum inválido (dados corrompidos) foram ignorados.', { n: lost }));

  const key = dv.getUint32(s0 + L.key, true), id0 = s0 + (L.tid ?? 0x0A), time = s0 + (L.time ?? 0x0E);
  const badges = L.badges.flatMap(([, first, order]) => { const got = bitList(sb1, L.flags, 8, first); return order ? order.map(k => got[k]) : got; });
  return {
    id, warnings, party, noEvs: !!L.noEvs && bitList(sb1, L.flags, 1, L.noEvs)[0],
    trainer: { name: decodeText(u8, s0, L.nameLen ?? 7), tid: dv.getUint16(id0, true), sid: dv.getUint16(id0 + 2, true), saveIndex: slot.index },
    summary: {
      playTime: playTime(dv.getUint16(time, true), u8[time + 2], u8[time + 3], 'confirmado'),
      money: { value: (v1.getUint32(L.money, true) ^ key) >>> 0, confidence: 'confirmado' },
      badges: badgeSummary(badges, L.badges.map(([region]) => region)),
    },
    seen: dexBits(sb1, L.seen, L.dexBits), caught: dexBits(sb1, L.caught, L.dexBits),
    pc: { currentBox: pc[0], boxCount: L.boxes, capacity: L.boxes * PER_BOX, boxes },
  };
}

/** Espécie pela numeração do jogo (soulgold.json, imperium.json, journey.json), no formato do app. */
export function expansionSpecies(id, SG, T, isEgg = false) {
  const row = SG.species[id];
  if (!row) return { name: t('Espécie {id}', { id }), form: null, showdown: null, confidence: 'desconhecido', evidence: null, spriteId: null, dexId: null, hasIcon: false, types: [], abilities: [null, null, null], baseStats: null, growth: 3, genderByte: 255 };
  const [name, form, national, spriteId, icon, t1, t2, a1, a2, ha, genderByte, growth, ...base] = row;
  return {
    name, form: isEgg ? 'ovo' : form, showdown: SG.showdown[id] || name,
    confidence: 'confirmado', evidence: null, spriteId, dexId: spriteId, nationalDex: national, hasIcon: !!icon,
    types: [t1, t2].filter(Boolean).map(i => T.types[i] || null),
    abilities: [SG.abilities[a1] || null, SG.abilities[a2] || null, SG.abilities[ha] || null],
    baseStats: base, growth, genderByte,
  };
}

/** Converte a leitura crua (parseExpansion ou parseSoulGold) no mesmo formato de describe() do Quetzal. */
export function describeExpansion(raw, T, SG) {
  const game = EXPANSION_GAMES[raw.id];
  const typeName = i => T.types[i] || null;
  // Shiny: fórmula das gerações 6+ (1/4096). O SoulGold guarda a marca de shiny; os outros, "o contrário da fórmula"
  const shiny = p => {
    const byPid = (((p.otId & 0xFFFF) ^ (p.otId >>> 16) ^ (p.pid & 0xFFFF) ^ (p.pid >>> 16)) >>> 0) < 16;
    return p.shinyFlip === undefined ? p.shinyFlag || byPid : byPid !== !!p.shinyFlip;
  };

  const species = (id, isEgg) => expansionSpecies(id, SG, T, isEgg);
  // Golpes: ID do app quando há par (nome, descrição, golpes por nível); tipo, poder, PP… da ROM
  const move = m => {
    const ref = SG.moves[m.id];
    const appId = typeof ref === 'number' ? ref : null;
    const row = appId ? T.moves[appId] : null;
    const md = SG.moveData[m.id] || null;
    return {
      id: appId ?? -m.id, name: row ? row[0] : typeof ref === 'string' ? ref : t('Golpe {n}', { n: m.id }),
      type: md && md[0] !== null ? typeName(md[0]) : row ? typeName(row[1]) : null,
      pp: m.pp, power: md ? md[1] : null, accuracy: md ? md[2] : null, category: md ? md[4] : null,
    };
  };
  const item = id => (id ? { id, name: SG.items[id] || `Item ${id}`, confidence: SG.items[id] ? 'confirmado' : 'desconhecido', evidence: null } : null);
  const ball = id => ({ id, name: SG.balls[id] || t('Bola {id}', { id }), confidence: SG.balls[id] ? 'confirmado' : 'desconhecido', evidence: null });
  // Número da habilidade (0 = 1ª, 1 = 2ª, 2 ou 3 = oculta, como o jogo mostra); slot vazio = a 1ª, como no expansion
  const ability = (sp, n) => {
    const num = Math.min(n, 2);
    const name = sp.abilities[num] || sp.abilities[0];
    return { num, name: name || t('Habilidade {n}', { n: num + 1 }), hidden: num === 2 && !!sp.abilities[2], confidence: name ? 'confirmado' : 'desconhecido' };
  };
  const gender = (sp, pid) => {
    const g = sp.genderByte;
    if (g === 255) return { symbol: null, name: 'sem gênero', confidence: 'confirmado' };
    const female = g === 254 ? true : g === 0 ? false : (pid & 0xFF) < g;
    return { symbol: female ? '♀' : '♂', name: female ? 'fêmea' : 'macho', confidence: 'confirmado' };
  };

  // Hyper Training: o stat conta como IV 31, mas o IV de verdade continua no save (e é o que o app mostra)
  const trained = p => (p.hyper?.length ? { ...p.ivs, ...Object.fromEntries(p.hyper.map(k => [k, 31])) } : p.ivs);

  function mon(p, location, box) {
    const sp = species(p.speciesId, p.isEgg);
    const nature = natureFromId((p.pid % 25) ^ p.hiddenNature);
    const level = p.level ?? levelForExp(sp.growth, p.exp);
    const stats = p.stats || (sp.baseStats ? calcStats(sp.baseStats, trained(p), raw.noEvs ? NO_EVS : p.evs, level, nature) : null);
    const nick = p.isEgg ? t('Ovo') : p.nickname;
    return {
      location, where: box ? box.name : 'Equipe', boxIndex: box ? box.index : null, slot: p.slot,
      speciesId: p.speciesId, species: sp, dexNo: sp.nationalDex ?? null,
      nickname: nick || sp.name,
      hasNickname: !!nick && nick.toLowerCase() !== sp.name.toLowerCase(),
      complete: true,
      level, levelFromExp: !p.stats, exp: p.exp,
      nature, pidNature: null,
      item: item(p.itemId), ability: ability(sp, p.abilityNum), ball: ball(p.ballId),
      shiny: shiny(p), gender: gender(sp, p.pid),
      friendship: p.friendship,
      ot: { name: p.otName, tid: p.otId & 0xFFFF, sid: p.otId >>> 16 },
      pid: p.pid,
      moves: p.moves.map(move),
      stats, statsCalculated: !p.stats && !!stats, ivs: p.ivs, evs: p.evs,
      hiddenPower: hiddenPowerType(p.ivs),
      hp: p.hp ?? (stats ? Math.max(0, stats.hp - p.hpLost) : null), egg: p.isEgg,
      raw: p.raw,
    };
  }

  // Pokédex do jogo (no SoulGold, a de Johto: 702 espécies), pela Dex Nacional
  const caught = new Set(raw.caught), seen = new Set(raw.seen);
  const dex = dexSummary(SG.dex.filter(n => caught.has(n)), SG.dex.length, { seen: SG.dex.filter(n => seen.has(n)), list: SG.dex });
  const boxes = raw.pc.boxes.map(b => ({ ...b, slots: b.slots.map(s => mon(s, 'pc', b)) }));
  return {
    game: { id: game.id, name: game.name, short: game.short },
    trainer: raw.trainer,
    warnings: raw.warnings,
    summary: summary({ ...raw.summary, dex }),
    party: raw.party.map(p => mon(p, 'party', null)),
    pc: { ...raw.pc, boxes },
  };
}

/**
 * Os stats salvos da equipe cabem na fórmula com os stats base do jogo? Os EVs podem ter mudado depois que o jogo gravou os
 * stats, por isso vale qualquer valor entre EV 0 e EV 255 (como checkQuetzal). Não passa um save de versão com a numeração
 * mudada, nem um do Journey com a regra que troca os stats base (100, 255 ou 500 em tudo); por isso é aviso, e não erro.
 */
export function plausible(data) {
  const flat = v => Object.fromEntries(STAT_ORDER.map(k => [k, v]));
  const known = data.party.filter(m => m.species.baseStats && m.nature);
  const ok = known.filter(m => {
    const [lo, hi] = [[m.ivs, 0], [flat(31), 255]].map(([iv, ev]) => calcStats(m.species.baseStats, iv, flat(ev), m.level, m.nature));
    return m.level >= 1 && m.level <= 100 && STAT_ORDER.every(k => m.stats[k] >= lo[k] && m.stats[k] <= hi[k]);
  });
  return known.length === data.party.length && ok.length * 2 >= known.length;
}
