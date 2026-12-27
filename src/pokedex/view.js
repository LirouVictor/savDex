// Pokédex do jogo do save: os filtros e as contas da lista e do detalhe; as telas estão em Lista.jsx e pecas.jsx.
// Filtro por golpe: os golpes por nível, tutor/TM e ovo do mesmo `dex` do detalhe.

import { t } from '../i18n.js';
import { BASE_ORDER } from '../parser/stats.js';
import { porcentagem } from '../ui/stats-barra.js';
import { moveInfo } from '../parser/describe.js';
import { dexIds } from '../ui/dex.js';
import { defenseMatchups, defenseWithAbility, abilityChangesDefense } from '../analysis.js';
import speciesData from '../data/species.json';
import { TIPOS } from '../pecas/tipos.js';
import { pokedexEntries, bst } from './entries.js';

// Mesma chave de obtainable() em wild.js (que fica em outro pacote, com os encontros)
const obtainKey = (nat, sp) => `${nat}|${sp.types.join('/')}|${(sp.baseStats || []).join(',')}`;

export { pokedexEntries };

const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Pokémon "de mentira" com só a espécie, no formato que o detalhe (evolução, golpes, dano recebido) usa. */
export function speciesMon(e) {
  return { speciesId: e.id, species: e.species, dexNo: e.nat, moves: [], level: null, gender: null, shiny: false, hasNickname: false, nickname: e.species.name };
}

/** Os Pokémon do save que são desta espécie (mesma forma; ovos não). */
export function ownedOf(e, all) {
  const form = e.species.form || null;
  return all.filter(m => m.speciesId === e.id && !m.egg && (m.species.form || null) === form);
}

/** Texto pesquisável: nome, forma e habilidades. */
const hay = e => norm([e.species.name, e.species.form, ...e.species.abilities].filter(Boolean).join(' | '));

/** Golpes que a espécie aprende (por nível, tutor/TM e ovo), pelos IDs usados nos Pokémon do save. */
export function learnable(e, dex) {
  if (!dex) return [];
  const pid = dex.rom ? e.id : dexIds(speciesMon(e), dex).pid;
  const out = [];
  const lv = pid ? dex.learn[pid] : null;
  if (lv) for (let i = 2; i < lv.length; i += 2) out.push(lv[i]);
  if (dex.tutor && dex.tutor[e.id]) out.push(...dex.tutor[e.id]);
  if (dex.egg && dex.egg[e.id]) out.push(...dex.egg[e.id]);
  return out;
}

/**
 * Os golpes que casam com o texto (o nome exato, se houver; senão os que contêm o texto), entre os que alguma espécie
 * aprende. @returns {Set<number>|null} null = sem filtro de golpe
 */
export function movesMatching(q, entries, dex, T) {
  const k = norm(q).trim();
  if (!k) return null;
  const names = new Map();
  for (const e of entries) for (const id of learnable(e, dex)) if (!names.has(id)) names.set(id, norm(moveInfo(id, T).name));
  const exact = [...names].filter(([, n]) => n === k).map(([id]) => id);
  return new Set(exact.length ? exact : [...names].filter(([, n]) => n.includes(k)).map(([id]) => id));
}

/** Vários golpes separados por vírgula ("Surf, Ice Beam"): um conjunto por golpe; a espécie precisa aprender todos. */
export function movesMatchingAll(q, entries, dex, T) {
  const sets = String(q ?? '').split(',').map(x => movesMatching(x, entries, dex, T)).filter(Boolean);
  return sets.length ? sets : null;
}

// Última espécie de cada geração na Dex Nacional
const GEN_END = [151, 251, 386, 493, 649, 721, 809, 905, 1025];
/** Geração da espécie pela Dex Nacional (formas regionais contam pela espécie); null = espécie própria do jogo. */
export const genOf = nat => (nat == null ? null : GEN_END.findIndex(n => nat <= n) + 1 || null);

// Lendários e míticos (PokeAPI), pelo nome sem pontuação: o mesmo em todos os jogos (Ho-Oh → hooh)
const LEGENDARY = new Set(speciesData.legendary);
export const isLegendary = sp => LEGENDARY.has(String(sp.name || '').toLowerCase().replace(/[^a-z0-9]/g, ''));
const isMega = sp => /^(Mega|Primal)\b/.test(sp.form || '');
const isRegional = sp => /^(Alola|Galar|Hisui|Paldea)\b/.test(sp.form || '');
export const categoriaDaEspecie = sp => (isLegendary(sp) ? t('Lendário ou mítico') : isMega(sp) ? t('Megaevolução') : isRegional(sp) ? t('Forma regional') : null);

/** Os tipos que existem no jogo do save (Fairy só da geração 6 em diante). */
export const tiposDoJogo = T => TIPOS.filter(x => T.types.includes(x) && !((T.gen3 || T.nds) && x === 'fairy'));
/** As gerações de Pokémon que existem no jogo; 'hack' = espécies próprias dele. */
export const geracoesDoJogo = (T, game) => {
  const ate = T.gen3 ? 3 : T.nds ? (game && game.gen >= 5 ? 5 : 4) : T.unbound ? 8 : 9;
  return [...Array.from({ length: ate }, (_, i) => String(ate - i)), ...(T.quetzal ? ['hack'] : [])];
};

/**
 * Fêmeas em %, pela taxa da espécie: `genderRate` em oitavos (−1 sem gênero) ou `genderByte` dos hacks (255 sem
 * gênero, 0 só machos, 254 só fêmeas). @returns {number|null} null = sem gênero; undefined = não se sabe
 */
export function femalePct(sp) {
  if (sp.genderRate != null) return sp.genderRate < 0 ? null : sp.genderRate * 12.5;
  if (sp.genderByte != null) {
    const b = sp.genderByte;
    if (b === 255) return null;
    if (b === 0) return 0;
    if (b >= 254) return 100;
    return Math.round((b + 1) / 256 * 1000) / 10;
  }
  return undefined;
}

/**
 * Quem ainda evolui: evoluções da ROM (Quetzal, Unbound, SoulGold) ou as linhas do dex.json (jogos oficiais; só
 * evoluções que existem no jogo, até a última espécie da lista). @returns {((e) => boolean)|null} null = sem os dados
 */
export function evolvesFn(T, dex, entries) {
  const R = T.quetzal || T.unbound || T.soulgold;
  if (R && R.evolutions) return e => (R.evolutions[e.id] || []).some(x => x[2]);
  if (!dex || !dex.chains) return null;
  const last = Math.max(...entries.map(e => e.nat || 0));
  return e => {
    const c = dex.chains[dex.speciesChain[e.nat]];
    return !!c && c.some(n => n[1] === e.nat && n[0] <= last);
  };
}

/** O filtro de evolução precisa do dex.json (jogos oficiais, carregado à parte). */
export const evoNeedsDex = T => !(T.quetzal || T.unbound || T.soulgold);

const statSort = i => (a, b) => b.species.baseStats[i] - a.species.baseStats[i];
const SORTS = {
  dex: null, // a ordem da lista
  name: (a, b) => a.species.name.localeCompare(b.species.name),
  bst: (a, b) => bst(b.species) - bst(a.species),
  ...Object.fromEntries(BASE_ORDER.map((k, i) => [k, statSort(i)])),
};

/**
 * @param {Array} entries pokedexEntries
 * @param {{ q?: string, type?: string, type2?: string, caught?: ''|'yes'|'no', sort?: string,
 *   moves?: Set<number>|Array<Set<number>>|null, gen?: string, evo?: ''|'yes'|'no', cat?: string, resist?: string,
 *   stat?: string, min?: number|string }} f `type2`: '' qualquer, 'none' só um tipo, ou o tipo; `gen`: '1'–'9' ou
 *   'hack' (espécies próprias do jogo); `evo`: 'yes' ainda evolui, 'no' não evolui mais; `cat`: 'legend', 'nolegend',
 *   'mega', 'regional', 'base'; `resist`: tipo de ataque que ela resiste ou é imune (só pelos tipos); `stat` + `min`:
 *   stat base (hp…spe ou bst) no mínimo `min`; `where` (Quetzal): 'wild' aparece nos encontros, 'evo' aparece ou
 *   evolui de quem aparece, 'none' nenhum dos dois
 * @param {{ caught?: Set<number>|null, dex?: object|null, T?: object, obtain?: Map<string, string>|null }} ctx
 *   `obtain`: obtainable() de wild.js
 */
export function filterEntries(entries, f, ctx = {}) {
  const terms = norm(f.q).split(/\s+/).filter(Boolean);
  const moveSets = !f.moves ? null : f.moves instanceof Set ? [f.moves] : f.moves;
  const evolves = f.evo && ctx.T ? evolvesFn(ctx.T, ctx.dex, entries) : null;
  const chart = f.resist && ctx.T ? { types: ctx.T.types, chart: ctx.T.typechart } : null;
  const min = Number(f.min);
  const si = !f.min || !Number.isFinite(min) ? -1 : f.stat === 'bst' || !f.stat ? 6 : BASE_ORDER.indexOf(f.stat);
  const out = entries.filter(e => {
    const sp = e.species;
    if (f.type && !sp.types.includes(f.type)) return false;
    if (f.type2 === 'none' && sp.types.length > 1) return false;
    if (f.type2 && f.type2 !== 'none' && (!sp.types.includes(f.type2) || (f.type2 === f.type && sp.types.length > 1))) return false;
    if (f.caught && ctx.caught && e.nat != null && ctx.caught.has(e.nat) !== (f.caught === 'yes')) return false;
    if (f.caught && ctx.caught && e.nat == null) return false;
    if (f.where && ctx.obtain) {
      const how = ctx.obtain.get(obtainKey(e.nat ?? `q${e.id}`, sp));
      if (f.where === 'none' ? how : f.where === 'wild' ? how !== 'wild' : !how) return false;
    }
    if (f.gen && String(genOf(e.nat) ?? 'hack') !== f.gen) return false;
    if (f.cat === 'legend' && !isLegendary(sp)) return false;
    if (f.cat === 'nolegend' && isLegendary(sp)) return false;
    if (f.cat === 'mega' && !isMega(sp)) return false;
    if (f.cat === 'regional' && !isRegional(sp)) return false;
    if (f.cat === 'base' && sp.form) return false;
    if (si >= 0 && (si === 6 ? bst(sp) : sp.baseStats[si]) < min) return false;
    if (evolves && evolves(e) !== (f.evo === 'yes')) return false;
    if (chart) {
      const g = defenseMatchups(sp.types, chart);
      if (![...g[0.5], ...g[0.25], ...g[0]].includes(f.resist)) return false;
    }
    if (terms.length) { const h = hay(e); if (!terms.every(x => h.includes(x))) return false; }
    if (moveSets) { const ls = new Set(learnable(e, ctx.dex)); if (!moveSets.every(ms => [...ms].some(id => ls.has(id)))) return false; }
    return true;
  });
  const sort = SORTS[f.sort];
  return sort ? out.slice().sort(sort) : out;
}

/**
 * Posição de cada stat base (e do total, índice 6) entre as espécies da lista: valores em ordem, uma vez por lista.
 * `pct(i, v)` = % das espécies com o stat menor que v.
 */
const RANKS = new WeakMap();
export function statRanks(entries) {
  let r = RANKS.get(entries);
  if (r) return r;
  const cols = [0, 1, 2, 3, 4, 5, 6].map(i => entries.map(e => (i === 6 ? bst(e.species) : e.species.baseStats[i])).sort((a, b) => a - b));
  const below = (arr, v) => { let lo = 0, hi = arr.length; while (lo < hi) { const m = (lo + hi) >> 1; if (arr[m] < v) lo = m + 1; else hi = m; } return lo; };
  r = { n: entries.length, pct: (i, v) => porcentagem(below(cols[i], v), cols[i].length) };
  RANKS.set(entries, r);
  return r;
}

/** Dano recebido só pelos tipos ('') e com cada habilidade da espécie que muda a conta (Levitate, Thick Fat…). */
export function danoDaEspecie(sp, T) {
  const tab = { types: T.types, chart: T.typechart };
  const habs = [...new Set(sp.abilities.filter(abilityChangesDefense))];
  const emOrdem = l => l.map(([x, tipos]) => [x, [...tipos].sort((a, b) => TIPOS.indexOf(a) - TIPOS.indexOf(b))]);
  return Object.fromEntries(['', ...habs].map(a => [a, emOrdem(defenseWithAbility(sp.types, tab, a || null))]));
}

/** Observação sobre a lista de cada jogo. */
export function listNote(game) {
  const id = game && game.id;
  if (id === 'quetzal') return t('Espécies e formas da ROM do Quetzal. Para ver só as que aparecem no jogo, use Filtros (encontros lidos da ROM; presentes, ovos e trocas não entram).');
  if (id === 'soulgold') return t('Espécies da Pokédex de Johto do SoulGold e as formas delas.');
  if (id === 'unbound') return t('Espécies e formas da ROM do Unbound.');
  if (game && game.gen >= 4) return t('Tipos e stats da época; habilidades e golpes por nível dos jogos mais recentes.');
  return '';
}
