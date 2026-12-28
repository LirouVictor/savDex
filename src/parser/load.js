// Abre um save de qualquer jogo suportado: tira o embrulho (.sps), identifica o formato e só então lê.
// Save que não bate com nenhum formato conhecido gera erro claro, em vez de dados parecidos com os certos.

import { t } from '../i18n.js';
import { parseSave, SaveError, SAVE_SIZE, isQuetzalLayout } from './save.js';
import { describe } from './describe.js';
import { calcStats } from './stats.js';
import { unwrap } from './container.js';
import { detectGen3, parseGen3, describeGen3, gen3Tables } from './gen3.js';
import { unboundSignature, parseUnbound, describeUnbound } from './unbound.js';
import { detectNds, parseNds, describeNds, ndsTables } from './nds.js';
import { isSoulGoldSave, parseSoulGold } from './soulgold.js';
import { EXPANSION_GAMES, expansionGame, parseExpansion, describeExpansion, plausible } from './expansion.js';

export const QUETZAL = { id: 'quetzal', name: 'Pokémon Quetzal', short: 'Quetzal', note: 'testado na Alpha 9 (PT-BR e inglês)' };

/** Jogos suportados, para mostrar na tela inicial e nas mensagens de erro. */
export const SUPPORTED = [
  'Pokémon Quetzal (testado na Alpha 9 PT-BR e inglês)',
  'Pokémon Emerald',
  'Pokémon FireRed / LeafGreen',
  'Pokémon Ruby / Sapphire',
  'Pokémon Unbound (2.1)',
  'Pokémon SoulGold (hack de Emerald; conferido no próprio jogo)',
  'Pokémon Emerald Imperium (1.3)',
  'Pokémon Journey (1.0)',
  'Pokémon Heart and Soul (2.0)',
  'Pokémon Generation 3 Evolved (1.1)',
  'Pokémon Super Emerald (1.9)',
  'Pokémon Diamond / Pearl',
  'Pokémon Platinum',
  'Pokémon HeartGold / SoulSilver',
  'Pokémon Black / White',
  'Pokémon Black 2 / White 2',
];

/** O save é do Quetzal? (as tabelas da ROM são carregadas à parte, só quando precisa) */
export function isQuetzal(input) {
  const { bytes } = unwrap(input);
  return bytes.length >= SAVE_SIZE && isQuetzalLayout(bytes);
}

/** Qual hack do pokeemerald-expansion gravou o save (id de EXPANSION_GAMES), ou null; as tabelas de cada um são carregadas à parte. */
export function expansionId(input) {
  const { bytes } = unwrap(input);
  if (bytes.length < SAVE_SIZE || isQuetzalLayout(bytes) || unboundSignature(bytes) !== null) return null;
  // Antes da Gen 3 oficial: o registro do Pokémon é o mesmo, e o save do Imperium pode passar por um de Emerald
  return expansionGame(bytes) ?? (!detectGen3(bytes) && isSoulGoldSave(bytes) ? 'soulgold' : null);
}

/** O save é do Unbound? (as tabelas dele são carregadas à parte, só quando precisa) */
export function isUnbound(input) {
  return unboundSignature(unwrap(input).bytes) !== null;
}

/**
 * Save de DS: depois do cabeçalho do .duc ou, se não bater, no arquivo inteiro (com os 500 primeiros bytes
 * apagados pelo cabeçalho; ver container.js).
 */
function ndsSource({ bytes, whole }) {
  const id = detectNds(bytes);
  if (id) return { id, bytes, lost: 0 };
  const alt = whole && detectNds(whole);
  return alt ? { id: alt, bytes: whole, lost: 500 } : null;
}

/** Save state (foto da memória do emulador), não o save do jogo: só o do DeSmuME é reconhecido. */
function isSaveState(u8) {
  return new TextDecoder('latin1').decode(u8.subarray(0, 14)) === 'DeSmuME SState';
}

/** O save é de um jogo de DS? (idem) */
export function isNds(input) {
  return ndsSource(unwrap(input)) !== null;
}

const unsupported = () => t('Este save não é de um jogo suportado pelo savDex. Jogos suportados: {list}.', { list: SUPPORTED.map(s => s.replace(/ \(.*\)$/, '')).join(', ') });

/**
 * Confere se o save com o layout do Quetzal tem dados coerentes: os stats salvos da equipe precisam
 * bater com a fórmula (com algum valor de EVs). Outro jogo com o mesmo layout de setores cai aqui e é recusado.
 */
function checkQuetzal(data) {
  const known = data.party.filter(m => m.species.baseStats && m.nature);
  // Os stats salvos só são recalculados pelo jogo ao subir de nível ou ao sair do PC: um Pokémon
  // com os EVs mudados depois (editor de save, itens) fica com os stats antigos. Por isso basta os
  // stats caberem entre os de EV 0 e EV 255 (com os IVs, o nível e a natureza lidos).
  const flat = v => ({ hp: v, atk: v, def: v, spe: v, spa: v, spd: v });
  const ok = known.filter(m => {
    const lo = calcStats(m.species.baseStats, m.ivs, flat(0), m.level, m.nature);
    const hi = calcStats(m.species.baseStats, m.ivs, flat(255), m.level, m.nature);
    return Object.keys(lo).every(k => m.stats[k] >= lo[k] && m.stats[k] <= hi[k]);
  });
  const levelsOk = data.party.every(m => m.level >= 1 && m.level <= 100);
  if (!levelsOk || (known.length && ok.length * 2 < known.length)) {
    throw new SaveError(t('Este save tem o mesmo layout do Quetzal, mas os dados não batem com o formato dele (talvez seja outro hack ou outra versão). Ele não é suportado.'));
  }
}

/**
 * @param {ArrayBuffer|Uint8Array} input
 * @param {object} T tabelas do app (src/data/tables.js)
 * @param {object} G tabelas da Gen 3 (src/data/gen3.json)
 * @param {object} [U] tabelas do Unbound (src/data/unbound.json), só para saves do Unbound
 * @param {object} [N] tabelas dos jogos de DS (src/data/nds.json), só para saves de DS
 * @param {object} [Q] tabelas da ROM do Quetzal (src/data/quetzal.json): itens, golpes e espécies > 898
 * @param {object} [X] tabelas do hack do expansion (soulgold.json, imperium.json, journey.json…, conforme expansionId)
 * @returns {{ data: object, T: object }} dados descritos e as tabelas que valem para esse jogo
 */
export function loadSave(input, T, G, U = null, N = null, Q = null, X = null) {
  const box = unwrap(input);
  const { bytes } = box;
  if (isSaveState(bytes)) throw new SaveError(t('Este arquivo é um save state do DeSmuME (.dst), não o save do jogo. No DeSmuME, use o arquivo .dsv da pasta Battery ou exporte o save em Arquivo › Export Backup Memory.'));
  const nds = ndsSource(box);
  if (nds) {
    if (!N) throw new Error('Tabelas dos jogos de DS não carregadas');
    const raw = parseNds(nds.bytes, nds.id, { lost: nds.lost });
    const TN = ndsTables(T, G, N, raw.game.gen);
    return { data: describeNds(raw, TN), T: TN };
  }
  if (bytes.length < SAVE_SIZE) {
    throw new SaveError(t('O arquivo tem {n} bytes; um save de Pokémon de GBA tem {size} (128 KB).', { n: bytes.length, size: SAVE_SIZE }));
  }
  if (isQuetzalLayout(bytes)) {
    const TQ = Q ? { ...T, quetzal: Q } : T;
    const data = describe(parseSave(bytes), TQ);
    checkQuetzal(data);
    data.game = QUETZAL;
    return { data, T: TQ };
  }
  if (unboundSignature(bytes) !== null) {
    if (!U) throw new Error('Tabelas do Unbound não carregadas');
    const TU = { ...T, unbound: U }; // evolução, golpes por nível e dados dos golpes da ROM (ui/dex.js, moveInfo)
    return { data: describeUnbound(parseUnbound(bytes), TU, U), T: TU };
  }
  const hack = expansionId(bytes);
  if (hack) {
    const game = EXPANSION_GAMES[hack];
    if (!X) throw new Error(`Tabelas do ${game.short} não carregadas`);
    const TX = { ...T, expansion: { ...X, game } }; // dados dos golpes da ROM (moveInfo), evoluções e Pokédex
    const data = describeExpansion(hack === 'soulgold' ? parseSoulGold(bytes) : parseExpansion(bytes, hack), TX, TX.expansion);
    if (game.save && !plausible(data)) data.warnings.push(t('Os stats da equipe não batem com a conta do {game}. Pode ser uma regra do próprio jogo ou outra versão dele: confira os dados.', { game: game.short }));
    return { data, T: TX };
  }
  const g3 = detectGen3(bytes);
  if (g3) {
    const T3 = gen3Tables(T, G);
    return { data: describeGen3(parseGen3(bytes, g3), T3, g3.game), T: T3 };
  }
  throw Object.assign(new SaveError(unsupported()), { desconhecido: true }); // a aba "Seu save funciona?" troca a lista de jogos por uma frase curta
}
