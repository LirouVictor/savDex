// Pokédex: o que falta, por lugar (Quetzal). Cruza as espécies que faltam na Pokédex do save com os encontros da
// natureza lidos da ROM (quetzal-wild.json, os mesmos do "Onde encontrar"): para cada lugar, o que dá para capturar
// ali e ainda falta. Quem não aparece na natureza entra pela pré-evolução mais próxima que aparece ("capture e
// evolua"). A tela é PorLugar.jsx. Pacote carregado só ao abrir a aba "Por lugar" da janela do que falta.

import { getLang } from '../i18n.js';
import { SPRITE_BASE, iconUrl } from '../ui/sprites.js';
import { formName } from '../export.js';
import W from '../data/quetzal-wild.json';
import { quetzalListed } from '../parser/describe.js';

const LAST_ICON = 898;

/**
 * Lugares onde dá para capturar o que falta, por região.
 * @param {{ missing: number[] }} info resultado de missingDex
 * @param {object} Q quetzal.json
 * @returns {{ regions: Map<string, Array<{ place: number, name: string, mons: Array<{ id: number, nat: number,
 *   via: number|null, rows: number[][] }>, count: number }>>, found: Set<number>, none: number[] }}
 *   found = números da Dex Nacional que aparecem em algum lugar (direto ou pela pré-evolução); none = os outros
 */
export function huntPlaces(info, Q) {
  const natOf = id => (id <= LAST_ICON ? id : Q.species[id]?.[5] ?? null);
  const want = new Set(info.missing);
  const en = getLang() === 'en';
  const places = new Map(); // lugar -> Map(id -> espécie)
  const add = (p, id, nat, via, row) => {
    if (!places.has(p)) places.set(p, new Map());
    const m = places.get(p);
    if (!m.has(id)) m.set(id, { id, nat, via, rows: [] });
    m.get(id).rows.push(row);
  };

  // Direto: a espécie (ou uma forma dela) aparece na natureza
  const direct = new Set();
  for (const [key, rows] of Object.entries(W.wild)) {
    const id = +key, nat = natOf(id);
    if (!want.has(nat)) continue;
    direct.add(nat);
    for (const [p, how, min, max, pct] of rows) add(p, id, nat, null, [how, min, max, pct]);
  }

  // Pela pré-evolução: a mais próxima que aparece na natureza (evoluções da ROM)
  const prev = new Map();
  for (const [from, list] of Object.entries(Q.evolutions || {})) for (const e of list) if (e[2] && !prev.has(e[2])) prev.set(e[2], +from);
  const idsOf = new Map();
  for (let id = 1; id <= LAST_ICON; id++) idsOf.set(id, [id]);
  const listed = quetzalListed(Q);
  for (const [key, row] of Object.entries(Q.species)) {
    const id = +key;
    if (id > LAST_ICON && row && row[5] && listed.has(id)) idsOf.get(row[5])?.push(id);
  }
  const via = new Set();
  for (const nat of info.missing) {
    if (direct.has(nat)) continue;
    for (const id of idsOf.get(nat) || []) {
      const seen = new Set([id]);
      let anc = null;
      for (let cur = prev.get(id); cur != null && !seen.has(cur); cur = prev.get(cur)) {
        if (W.wild[cur]) { anc = cur; break; }
        seen.add(cur);
      }
      if (anc == null) continue;
      via.add(nat);
      for (const [p, how, min, max, pct] of W.wild[anc]) add(p, id, nat, anc, [how, min, max, pct]);
    }
  }

  const regions = new Map();
  for (const [p, mons] of places) {
    const pl = W.places[p];
    const list = [...mons.values()].sort((a, b) => (a.via != null) - (b.via != null) || a.nat - b.nat || a.id - b.id);
    const count = new Set(list.map(m => m.nat)).size;
    if (!regions.has(pl[2])) regions.set(pl[2], []);
    regions.get(pl[2]).push({ place: p, name: en ? pl[0] : pl[1], mons: list, count });
  }
  for (const list of regions.values()) list.sort((a, b) => b.count - a.count || a.place - b.place);
  const found = new Set([...direct, ...via]);
  return { regions, found, none: info.missing.filter(n => !found.has(n)) };
}

/** Nome e imagem de uma espécie do Quetzal (formas com o nome da forma e o sprite dela). */
export function monLook(id, Q, name, nat = id <= LAST_ICON ? id : Q.species[id]?.[5]) {
  const row = id > LAST_ICON ? Q.species[id] : null;
  if (!row) return { name: name(nat), src: nat <= LAST_ICON ? iconUrl(nat) : `${SPRITE_BASE}/${nat}.png`, icone: nat <= LAST_ICON };
  const form = row[9] ? ` (${formName(row[9])})` : '';
  const sprite = row[7] || nat;
  return { name: row[0] + form, src: row[8] ? iconUrl(sprite) : `${SPRITE_BASE}/${sprite}.png`, icone: !!row[8] };
}
