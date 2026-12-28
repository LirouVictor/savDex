// Uso no competitivo (detalhe da espécie na Pokédex): as estatísticas de uso públicas do Smogon que o montador já usa
// (src/data/smogon/*.json, `npm run smogon`): quanto a espécie é usada, os golpes, itens e habilidades mais comuns nos
// sets e os parceiros que mais aparecem com ela. A tela é Uso.jsx. Pacote carregado só ao abrir o detalhe de uma espécie.

import { loadSmogon, toId } from '../builder/smogon.js';
import { parseSpread, evText } from '../builder/spread.js';

export { loadSmogon };

const pct = x => Math.round(x * 100);
const top = (map, n) => (map ? [...map].sort((a, b) => b[1] - a[1]).slice(0, n) : []);

/** Nome no jogo de um ID do Showdown (golpe, item ou habilidade); null se o jogo não tem. */
function namer(T) {
  const moves = new Map(), items = new Map(), abilities = new Map();
  for (const row of T.moves || []) if (row) moves.set(toId(row[0]), row[0]);
  for (const it of (T.quetzal && T.quetzal.items) || (T.expansion && T.expansion.items) || T.items || []) {
    const n = Array.isArray(it) ? it[0] : it;
    if (typeof n === 'string' && !items.has(toId(n))) items.set(toId(n), n);
  }
  for (const n of T.abilityNames || []) if (n) abilities.set(toId(n), n);
  return { moves, items, abilities };
}
const names = new WeakMap();

/** Entrada da Pokédex de cada ID do Smogon (para os parceiros abrirem o detalhe). */
function entryMap(idx, entries) {
  const out = new Map();
  for (const e of entries) {
    const id = idx.find(e.species);
    if (id && !out.has(id)) out.set(id, e);
  }
  return out;
}
const entryMaps = new WeakMap();

/**
 * O uso de uma espécie no formato do jogo, só com o que existe nele.
 * @param {object} idx smogonIndex do jogo @param {object} e entrada da Pokédex @param {Array} entries todas as entradas
 * @returns {object|null} listas de [nome, %] e `junto` = [[entrada, quantas vezes mais que o acaso], …]; null = sem dados
 */
export function usageOf(idx, e, T, entries) {
  const id = idx.find(e.species), u = id && idx.usage(id);
  if (!u) return null;
  if (!names.has(T)) names.set(T, namer(T));
  const N = names.get(T);
  if (!entryMaps.has(entries)) entryMaps.set(entries, entryMap(idx, entries));
  const E = entryMaps.get(entries);
  const list = (rows, map) => rows.map(([k, v]) => map.get(k) && [map.get(k), pct(v)]).filter(Boolean);
  return {
    formato: u.format, taxa: pct(u.rate), pos: u.rank, mes: u.month,
    golpes: list(top(idx.moves(id), 6), N.moves), itens: list(top(idx.items(id), 3), N.items), habilidades: list(top(idx.abilities(id), 2), N.abilities),
    naturezas: list(top(idx.natures && idx.natures(id), 2), { get: k => k }),
    evs: top(idx.spreads && idx.spreads(id), 3).map(([k, v]) => { const x = parseSpread(k); return x && [`${x.nature} · ${evText(x.evs)}`, pct(v)]; }).filter(Boolean),
    // Parceiros: os que mais aparecem junto (2× ou mais que o acaso) e existem neste jogo
    junto: [...idx.partners(id)].filter(([k, v]) => v >= 1 && E.has(k) && E.get(k) !== e).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => [E.get(k), Math.round(2 ** v)]),
  };
}
