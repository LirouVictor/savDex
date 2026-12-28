// Edição do save do Quetzal: recebe os bytes do arquivo e as mudanças, e devolve um arquivo novo.
// Só entra aqui campo conferido dentro do próprio jogo (test-jogo/, docs/EDICAO.md).

import { t } from '../i18n.js';
import { describe, femaleThreshold, mediumSlow } from '../parser/describe.js';
import { NATURES, natureFromPid } from '../parser/natures.js';
import { activeSlot, parseSave, sectorChecksum, FOOTER, PARTY, STAT_ORDER, SUMMARY } from '../parser/save.js';
import { check, isInt, LIMITS as COMUNS, newStats, validate } from './comum.js';

/** 508 é o total de EVs que a tela do jogo marca como máximo. */
export const LIMITS = { ...COMUNS, evTotal: 508 };

/**
 * PID com a natureza pedida. O jogo tira do byte baixo a natureza e o gênero: a troca fica dentro dele e do
 * mesmo lado do limite de gênero. Somar direto no PID passava para o byte de cima e mudava os dois.
 */
function pidWithNature(pid, natureId, genderRate) {
  const low = pid & 0xFF, limit = femaleThreshold(genderRate);
  let best = null;
  for (let b = natureId; b < 0x100; b += 25) {
    if ((b < limit) === (low < limit) && (best === null || Math.abs(b - low) < Math.abs(best - low))) best = b;
  }
  return ((pid & ~0xFF) | best) >>> 0;
}

/** Os golpes que dá para escolher, pelos IDs do app. */
export const quetzalMoves = T => T.quetzal.moveData.flatMap((row, id) => (id && row ? [id] : []));

/** O Quetzal dá todo golpe com o PP máximo de 3 PP Ups (o base × 1,6). */
const fullPp = (id, T) => Math.floor((T.quetzal.moveData[id][3] * 8) / 5);

function writeMon(u8, dv, r, mon, change, T) {
  check(mon.species.baseStats, t('Não conheço os stats base deste Pokémon, então não dá para editar.'));
  const ivs = change.ivs ?? mon.ivs, evs = change.evs ?? mon.evs;
  const pid = change.nature === undefined ? mon.pid : pidWithNature(mon.pid, NATURES.indexOf(change.nature), mon.species.genderRate);
  dv.setUint32(r + PARTY.pid, pid, true);
  STAT_ORDER.forEach((k, j) => { u8[r + PARTY.evs + j] = evs[k]; });
  const other = dv.getUint32(r + PARTY.ivs, true) & 0xC0000000; // os 2 bits de cima não são IVs
  dv.setUint32(r + PARTY.ivs, STAT_ORDER.reduce((w, k, j) => w | (ivs[k] << (5 * j)), other) >>> 0, true);

  if (change.ability !== undefined) {
    check(isInt(change.ability, 2) && mon.species.abilities[change.ability], t('Esta espécie não tem essa habilidade.'));
    const misc = dv.getUint32(r + PARTY.misc, true) & ~(3 << PARTY.abilityShift);
    dv.setUint32(r + PARTY.misc, (misc | (change.ability << PARTY.abilityShift)) >>> 0, true);
  }
  if (change.moves) {
    // Lido do save: em mon.moves o PP é o base do golpe, e não o que resta
    const left = new Map([0, 1, 2, 3].map(j => [dv.getUint16(r + PARTY.moves + 2 * j, true), u8[r + PARTY.pp + j]]));
    for (let j = 0; j < LIMITS.moves; j++) {
      const id = change.moves[j] ?? 0;
      dv.setUint16(r + PARTY.moves + 2 * j, id, true);
      u8[r + PARTY.pp + j] = id ? left.get(id) ?? fullPp(id, T) : 0;
    }
  }
  const level = change.level ?? mon.level;
  if (level !== mon.level) {
    u8[r + PARTY.level] = level;
    dv.setUint32(r + PARTY.exp, mediumSlow(level), true);
  }

  // O jogo não refaz os stats salvos ao abrir: sem isto, a tela mostraria os antigos
  const novo = newStats(mon, change, natureFromPid(pid));
  if (!novo) return;
  STAT_ORDER.forEach((k, j) => dv.setUint16(r + PARTY.stats + 2 * j, novo.stats[k], true));
  dv.setUint16(r + PARTY.hp, novo.hp, true);
}

/**
 * @param {Uint8Array} input o arquivo aberto; não é alterado
 * @param {{ money?: number, party?: Array<{ slot: number, ivs?: Record<string, number>, evs?: Record<string, number>, nature?: string,
 *   level?: number, moves?: number[], ability?: 0|1|2 }>}} changes
 *   `slot` é a posição na equipe, a partir de 1; `moves` são os IDs dos golpes, na ordem; `ability` é 1ª, 2ª ou oculta
 * @param {object} T tabelas do app com as do Quetzal (`T.quetzal`)
 * @returns {Uint8Array} o arquivo novo, do mesmo tamanho
 */
export function editQuetzal(input, changes, T) {
  validate(changes, { limits: LIMITS, hasMove: id => !!T.quetzal.moveData[id], game: 'Quetzal' });
  const u8 = new Uint8Array(input); // cópia (o slice de um Buffer do Node dividiria a memória)
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const active = activeSlot(dv);
  check(!active.badChecksums.length, t('Este save tem dados corrompidos, então o savDex não o edita.'));
  if (changes.money === undefined && !changes.party?.length) return u8;

  const s0 = active.sections[0], s1 = active.sections[1];
  if (changes.money !== undefined) dv.setUint32(s1 + SUMMARY.money, (changes.money ^ dv.getUint32(s0 + SUMMARY.key, true)) >>> 0, true);
  const { party } = describe(parseSave(input), T);
  for (const change of changes.party ?? []) {
    const mon = party.find(m => m.slot === change.slot);
    check(mon, t('Não há Pokémon nesta posição da equipe.'));
    writeMon(u8, dv, s1 + PARTY.start + (change.slot - 1) * PARTY.size, mon, change, T);
  }
  dv.setUint16(s1 + FOOTER.checksum, sectorChecksum(dv, s1), true);
  return u8;
}
