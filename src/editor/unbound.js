// Edição do save do Unbound: recebe os bytes do arquivo e as mudanças, e devolve um arquivo novo.
// Só entra aqui campo conferido dentro do próprio jogo (test-jogo/, docs/EDICAO.md).

import { t } from '../i18n.js';
import { NATURES, natureFromId } from '../parser/natures.js';
import { FOOTER, STAT_ORDER } from '../parser/save.js';
import { activeSlot, checksum, describeUnbound, isFemale, isShiny, MONEY, parseUnbound, PARTY, unboundExp, unboundMoveId } from '../parser/unbound.js';
import { check, isInt, LIMITS as COMUNS, newStats, validate } from './comum.js';

/** 510 é o total de EVs do motor do jogo (MAX_TOTAL_EVS do CFRU). */
export const LIMITS = { ...COMUNS, evTotal: 510 };

const EDITABLE = 0x01121999; // Unbound 2.1.0 a 2.1.1.1 (a mesma marca nas quatro; no jogo, conferido na 2.1.1.1)
const LAST_MOVE = 766; // Take Heart: daqui em diante são os golpes Z e de Dynamax, que o jogo cria na batalha
const HIDDEN = 0x80000000; // bit da habilidade oculta, na palavra dos IVs
const UNOWN = 201;

/** O número do golpe no Unbound, ou null se não é golpe de um Pokémon ter. */
function gameMove(id, U) {
  const n = unboundMoveId(id, U);
  return n && n <= LAST_MOVE && U.moveData[n] ? n : null;
}

/** Os golpes que dá para escolher, pelos IDs do app. */
export const unboundMoves = ({ unbound: U }) => U.moves.flatMap((ref, n) => {
  const id = typeof ref === 'number' ? ref : -n;
  return n && gameMove(id, U) === n ? [id] : [];
});

const unownLetter = p => (((p >>> 18) & 0xC0) | ((p >>> 12) & 0x30) | ((p >>> 6) & 0xC) | (p & 3)) % 28;
/** A metade de cima do PID decide se o Wurmple vira Silcoon ou Cascoon. */
const wurmpleSide = p => (p >>> 16) % 10 > 4;

/**
 * PID com a natureza e a 1ª ou 2ª habilidade pedidas. Do mesmo número saem o gênero, o brilho e a letra do Unown, e
 * esses não podem mudar. Fica o mais perto possível do PID que havia, com a metade de cima igual (o histórico conta com
 * isso para reconhecer o Pokémon, `matchMons`); num shiny ela acompanha a de baixo, senão ele deixa de brilhar.
 */
function pidWith(mon, natureId, abilityBit) {
  const { pid, species } = mon, otId = ((mon.ot.sid << 16) | mon.ot.tid) >>> 0;
  const low = pid & 0xFFFF, high = pid >>> 16, key = mon.ot.tid ^ mon.ot.sid;
  const fits = p => p % 25 === natureId && (p & 1) === abilityBit
    && isFemale(p, species.genderByte) === isFemale(pid, species.genderByte)
    && isShiny(p, otId) === mon.shiny
    && (species.nationalDex !== UNOWN || unownLetter(p) === unownLetter(pid))
    && wurmpleSide(p) === wurmpleSide(pid);
  if (fits(pid)) return pid;
  for (let d = 0; d < 0x10000; d++) {
    for (const lo of [low - d, low + d]) {
      if (lo < 0 || lo > 0xFFFF) continue;
      for (const hi of mon.shiny ? Array.from({ length: 16 }, (_, k) => key ^ lo ^ k) : [high]) {
        const p = ((hi << 16) | lo) >>> 0;
        if (fits(p)) return p;
      }
    }
  }
  return check(false, t('Não consegui editar este save.'));
}

function writeMoves(u8, dv, r, moves, U) {
  // O PP que resta e os PP Ups (2 bits por golpe, num byte só) acompanham o golpe que muda de lugar
  const ups = u8[r + PARTY.ppUps];
  const had = new Map([0, 1, 2, 3].map(j => [dv.getUint16(r + PARTY.moves + 2 * j, true), { pp: u8[r + PARTY.pp + j], ups: (ups >> (2 * j)) & 3 }]));
  let newUps = 0;
  for (let j = 0; j < LIMITS.moves; j++) {
    const n = moves[j] === undefined ? 0 : gameMove(moves[j], U);
    const { pp, ups: up } = n ? had.get(n) ?? { pp: U.moveData[n][3], ups: 0 } : { pp: 0, ups: 0 };
    dv.setUint16(r + PARTY.moves + 2 * j, n, true);
    u8[r + PARTY.pp + j] = pp;
    newUps |= up << (2 * j);
  }
  u8[r + PARTY.ppUps] = newUps;
}

function writeMon(u8, dv, r, mon, change, U) {
  const { species } = mon, { ability } = change;
  check(species.baseStats, t('Não conheço os stats base deste Pokémon, então não dá para editar.'));
  if (ability !== undefined) check(isInt(ability, 2) && species.abilities[ability], t('Esta espécie não tem essa habilidade.'));

  // Quem só tem a 1ª habilidade a mostra com qualquer PID
  const bit = (ability === 0 || ability === 1) && species.abilities[1] ? ability : mon.pid & 1;
  const natureId = change.nature === undefined ? mon.pid % 25 : NATURES.indexOf(change.nature);
  dv.setUint32(r + PARTY.pid, pidWith(mon, natureId, bit), true);

  let misc = dv.getUint32(r + PARTY.misc, true);
  if (change.ivs) misc = STAT_ORDER.reduce((w, k, j) => w | (change.ivs[k] << (5 * j)), misc & 0xC0000000);
  if (ability !== undefined) misc = ability === 2 ? misc | HIDDEN : misc & ~HIDDEN;
  dv.setUint32(r + PARTY.misc, misc >>> 0, true);
  if (change.evs) STAT_ORDER.forEach((k, j) => { u8[r + PARTY.evs + j] = change.evs[k]; });
  if (change.moves) writeMoves(u8, dv, r, change.moves, U);
  if (change.level !== undefined && change.level !== mon.level) {
    u8[r + PARTY.level] = change.level;
    dv.setUint32(r + PARTY.exp, unboundExp(species.growth, change.level), true);
  }

  // O jogo não refaz os stats salvos ao abrir: sem isto, a tela mostraria os antigos
  const novo = newStats(mon, change, natureFromId(natureId));
  if (!novo) return;
  STAT_ORDER.forEach((k, j) => dv.setUint16(r + PARTY.stats + 2 * j, novo.stats[k], true));
  dv.setUint16(r + PARTY.hp, novo.hp, true);
}

/**
 * @param {Uint8Array} input o arquivo aberto; não é alterado
 * @param {{ money?: number, party?: object[] }} changes no formato de `editQuetzal`; `moves` são os IDs do app
 * @param {object} T tabelas do app com as do Unbound (`T.unbound`)
 * @returns {Uint8Array} o arquivo novo, do mesmo tamanho
 */
export function editUnbound(input, changes, T) {
  const U = T.unbound;
  validate(changes, { limits: LIMITS, hasMove: id => !!gameMove(id, U), game: 'Unbound' });
  const u8 = new Uint8Array(input); // cópia
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const raw = parseUnbound(u8), active = activeSlot(u8);
  check(active.sig === EDITABLE, t('O savDex só edita saves do Unbound 2.1.0 a 2.1.1.1. As versões mais novas ainda não foram conferidas.'));
  check(!active.bad.length, t('Este save tem dados corrompidos, então o savDex não o edita.'));
  if (changes.money === undefined && !changes.party?.length) return u8;

  const s1 = active.sections[1];
  if (changes.money !== undefined) dv.setUint32(s1 + MONEY, changes.money, true);
  const { party } = describeUnbound(raw, T, U);
  for (const change of changes.party ?? []) {
    const mon = party.find(m => m.slot === change.slot);
    check(mon, t('Não há Pokémon nesta posição da equipe.'));
    writeMon(u8, dv, s1 + PARTY.start + (change.slot - 1) * PARTY.size, mon, change, U);
  }
  dv.setUint16(s1 + FOOTER.checksum, checksum(dv, s1), true);
  return u8;
}
