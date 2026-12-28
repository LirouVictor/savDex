// Pokédex: o que falta, por lugar (Quetzal). Cruza as espécies que faltam na Pokédex do save com os encontros da
// natureza lidos da ROM (quetzal-wild.json, os mesmos do "Onde encontrar"): para cada lugar, o que dá para capturar
// ali e ainda falta. Quem não aparece na natureza entra pela pré-evolução mais próxima que aparece ("capture e
// evolua"). As telas são Falta.jsx (Capturar) e PorLugar.jsx.

import { lugarDe } from '../i18n.js';
import W from '../data/quetzal-wild.json';
import { quetzalListed } from '../parser/describe.js';

const LAST_ICON = 898;
const ESCONDIDO = 2, UNICO = 7; // posições em METHOD (src/pokedex/wild.js)

/** O número da Dex Nacional de um número do Quetzal. */
export const natDe = (id, Q) => (id <= LAST_ICON ? id : Q.species[id]?.[5] ?? null);

/**
 * Lugares onde dá para capturar o que falta, por região.
 * @param {{ missing: number[] }} info resultado de missingDex
 * @param {object} Q quetzal.json
 * @returns {{ regions: Map<string, Array<{ place: number, name: string, mons: Array<{ id: number, nat: number,
 *   via: number|null, rows: number[][] }>, count: number }>>, found: Set<number>, none: number[] }}
 *   found = números da Dex Nacional que aparecem em algum lugar (direto ou pela pré-evolução); none = os outros
 */
export function huntPlaces(info, Q) {
  const natOf = id => natDe(id, Q);
  const want = new Set(info.missing);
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
  const daEspecie = nat => { if (!idsOf.has(nat)) idsOf.set(nat, []); return idsOf.get(nat); }; // do 899 em diante, a espécie só tem linha na ROM
  const listed = quetzalListed(Q);
  for (const [key, row] of Object.entries(Q.species)) {
    const id = +key;
    if (id > LAST_ICON && row && row[5] && listed.has(id)) daEspecie(row[5]).push(id);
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
    regions.get(pl[2]).push({ place: p, name: lugarDe(pl[1], pl[0]), mons: list, count });
  }
  for (const list of regions.values()) list.sort((a, b) => b.count - a.count || a.place - b.place);
  const found = new Set([...direct, ...via]);
  return { regions, found, none: info.missing.filter(n => !found.has(n)) };
}

/**
 * O melhor lugar para cada espécie que falta: na região do jogador, se ela aparece lá; depois, quem tem chance maior.
 * Encontro único e escondido (DexNav) só entram quando não há outro jeito.
 * @param {{ regions: Map }} hunt resultado de huntPlaces
 * @param {{ casa?: string|null, regiao?: string }} [o] `regiao` = só os lugares dela
 * @returns {Map<number, { place: object, mon: object, row: number[], lugares: number }>} por número da Dex Nacional
 */
export function melhorLugar(hunt, { casa = null, regiao = '' } = {}) {
  const out = new Map();
  for (const [r, places] of hunt.regions) {
    if (regiao && r !== regiao) continue;
    for (const place of places) for (const mon of place.mons) {
      let x = out.get(mon.nat);
      if (!x) out.set(mon.nat, x = { nota: -1, onde: new Set() });
      x.onde.add(place.place);
      for (const row of mon.rows) {
        const nota = (r === casa ? 1000 : 0) + (row[0] === UNICO ? 0 : row[0] === ESCONDIDO ? 1 : 100 + (row[3] || 0));
        if (nota > x.nota) Object.assign(x, { nota, place, mon, row });
      }
    }
  }
  return new Map([...out].map(([nat, { place, mon, row, onde }]) => [nat, { place, mon, row, lugares: onde.size }]));
}
