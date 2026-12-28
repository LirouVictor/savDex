// O que a edição de save tem de igual em todos os jogos: os limites, a conferência do que foi pedido e a conta dos stats.

import { t } from '../i18n.js';
import { SaveError, STAT_ORDER } from '../parser/save.js';
import { NATURES } from '../parser/natures.js';
import { calcStats } from '../parser/stats.js';

/** 999 999 999 é o que cabe na tela. O total de EVs (`evTotal`) é de cada jogo. */
export const LIMITS = { money: 999999999, iv: 31, ev: 252, level: 100, moves: 4 };

const FIELDS = ['money', 'party'];
const MON_FIELDS = ['slot', 'ivs', 'evs', 'nature', 'level', 'moves', 'ability'];

export function check(ok, message) {
  if (!ok) throw new SaveError(message);
}

export const isInt = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
const sixInts = (o, max) => STAT_ORDER.every(k => isInt(o[k], max));

/** @param {{ limits: object, hasMove: (id: number) => boolean, game: string }} rules as regras do jogo do save */
export function validate(changes, { limits, hasMove, game }) {
  const supported = Object.keys(changes).every(k => FIELDS.includes(k))
    && (changes.party ?? []).every(c => Object.keys(c).every(k => MON_FIELDS.includes(k)));
  check(supported, t('Esta mudança ainda não foi conferida no jogo, então o savDex não a grava.'));
  if (changes.money !== undefined) check(isInt(changes.money, limits.money), t('O dinheiro vai de 0 a {max}.', { max: limits.money }));
  for (const c of changes.party ?? []) {
    if (c.ivs) check(sixInts(c.ivs, limits.iv), t('Cada IV vai de 0 a {max}.', { max: limits.iv }));
    if (c.evs) {
      check(sixInts(c.evs, limits.ev) && STAT_ORDER.reduce((sum, k) => sum + c.evs[k], 0) <= limits.evTotal,
        t('Os EVs vão de 0 a {max} em cada stat e somam até {total}.', { max: limits.ev, total: limits.evTotal }));
    }
    if (c.nature !== undefined) check(NATURES.includes(c.nature), t('Esta natureza não existe.'));
    if (c.level !== undefined) check(isInt(c.level, limits.level) && c.level > 0, t('O nível vai de 1 a {max}.', { max: limits.level }));
    if (c.moves) {
      check(c.moves.length > 0 && c.moves.length <= limits.moves && new Set(c.moves).size === c.moves.length,
        t('O Pokémon precisa de 1 a {max} golpes, sem repetir.', { max: limits.moves }));
      check(c.moves.every(hasMove), t('Este golpe não existe no {game}.', { game }));
    }
  }
}

/**
 * Os stats e o HP de um Pokémon editado; null quando nada do que mudou entra na conta. Trocar golpe ou habilidade não a
 * refaz: os stats salvos podem estar desatualizados, e mudariam sem a pessoa pedir.
 */
export function newStats(mon, change, nature) {
  const level = change.level ?? mon.level;
  if (!change.ivs && !change.evs && change.nature === undefined && level === mon.level) return null;
  const stats = calcStats(mon.species.baseStats, change.ivs ?? mon.ivs, change.evs ?? mon.evs, level, nature);
  const full = mon.hp >= mon.stats.hp;
  return { stats, hp: full && mon.hp > 0 ? stats.hp : Math.min(mon.hp, stats.hp) };
}
