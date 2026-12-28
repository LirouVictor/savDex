// Pokédex: o que falta capturar. A tela (Falta.jsx, `#dex-falta`) é aberta pelo bloco da Pokédex no card do treinador; este
// pacote só é carregado ao abrir. Os capturados (e os vistos, onde o jogo foi conferido) vêm do resumo do save
// (summary.dex); "dá para conseguir evoluindo" usa as evoluções do próprio jogo (ROM no Quetzal, Unbound e
// SoulGold; as dos jogos oficiais, do dex.json, nos demais) a partir dos Pokémon da equipe e do PC.

import { t } from '../i18n.js';
import { SPRITE_BASE, iconUrl } from '../ui/sprites.js';

/** Último número da Dex Nacional de cada geração. */
export const GEN_END = [151, 251, 386, 493, 649, 721, 809, 905, 1025];
const LAST_GEN8_ICON = 898;
export const genOf = n => GEN_END.findIndex(end => n <= end) + 1;

/**
 * Como andar pelas evoluções no jogo do save: a partir do ID da espécie no save, as evoluções (cada uma do jeito que a
 * tabela do jogo guarda; quem lê é evoluir.js), o ID para onde cada uma leva e o número da Dex Nacional de um ID.
 * @param {object} T tabelas do jogo (T.quetzal / T.unbound / T.expansion)
 * @param {object|null} official dex.json (jogos oficiais)
 */
export function evolutionWalker(T, official) {
  const R = T.quetzal || T.unbound || T.expansion;
  if (R) {
    const nat = T.quetzal ? id => (id <= LAST_GEN8_ICON ? id : R.species[id]?.[5] ?? null) : id => R.species[id]?.[2] ?? null;
    return { start: m => m.speciesId, evos: id => (R.evolutions[id] || []).filter(e => e[2]), to: e => e[2], nat };
  }
  if (!official) return null;
  // Jogos oficiais: as cadeias do dex.json, pela Dex Nacional (formas, com ID > 10000, ficam de fora)
  const children = new Map();
  for (const chain of official.chains) for (const e of chain) {
    const [id, parent] = e;
    if (!parent || id > 10000 || parent > 10000) continue;
    if (!children.has(parent)) children.set(parent, []);
    children.get(parent).push(e);
  }
  return { start: m => m.dexNo ?? null, evos: id => children.get(id) || [], to: e => e[0], nat: id => id };
}

/** Os Pokémon da equipe e do PC que podem evoluir (ovos não). */
export const donos = data => [...data.party, ...data.pc.boxes.flatMap(b => b.slots)].filter(m => !m.egg);

/**
 * Espécies que faltam na Pokédex, com as marcas de visto e de "dá para conseguir evoluindo".
 * @returns {{ list: number[], caught: Set<number>, seen: Set<number>|null, missing: number[],
 *   evolve: Map<number, string[]>, total: number, owned: number }}
 */
export function missingDex(data, T, official = null) {
  const dex = data.summary.dex;
  const list = dex.list || Array.from({ length: dex.total }, (_, i) => i + 1);
  const caught = new Set(dex.caught);
  const seen = dex.seen ? new Set(dex.seen) : null;
  const missing = list.filter(n => !caught.has(n));
  const want = new Set(missing);

  // Evoluções dos Pokémon que você tem (sem ovos) que caem em espécies que faltam
  const evolve = new Map();
  const walk = evolutionWalker(T, official);
  if (walk) {
    for (const m of donos(data)) {
      const first = walk.start(m);
      if (first == null) continue;
      const own = walk.nat(first);
      const seenIds = new Set([first]);
      const queue = [first];
      while (queue.length) {
        for (const next of walk.evos(queue.shift()).map(walk.to)) {
          if (seenIds.has(next)) continue;
          seenIds.add(next);
          queue.push(next);
          const n = walk.nat(next);
          if (n == null || n === own || !want.has(n)) continue;
          if (!evolve.has(n)) evolve.set(n, []);
          if (!evolve.get(n).includes(m.species.name)) evolve.get(n).push(m.species.name);
        }
      }
    }
  }
  return { list, caught, seen, missing, evolve, total: dex.total, owned: dex.owned };
}

/** Nome da espécie pela Dex Nacional: tabela do app até o 905; acima, a do jogo (Quetzal, SoulGold). */
export function dexNamer(T, official = null) {
  const extra = new Map();
  const add = (n, name) => { if (n && name && !extra.has(n)) extra.set(n, name); };
  // Primeiro a forma padrão; espécie que só aparece com forma (ex.: Palafin) fica com o nome da primeira
  for (const pass of [false, true]) {
    if (T.quetzal) for (const row of Object.values(T.quetzal.species)) if (pass || !row[9]) add(row[5], row[0]);
    for (const R of [T.expansion, T.unbound]) if (R) for (const row of Object.values(R.species)) if (row && (pass || !row[1])) add(row[2], row[0]);
  }
  if (official) for (const [id, name] of Object.entries(official.names || {})) add(+id, name);
  return n => (T.species[n] && T.species[n][0]) || extra.get(n) || `#${n}`;
}

export const iconFor = n => (n <= LAST_GEN8_ICON ? { src: iconUrl(n), icone: true } : { src: `${SPRITE_BASE}/${n}.png`, icone: false });

/** Quantos capturados em cada geração, só das que têm espécie na Pokédex do jogo: [geração, capturados, total]. */
export const porGeracao = info => GEN_END.map((_, i) => {
  const daqui = info.list.filter(n => genOf(n) === i + 1);
  return [i + 1, daqui.filter(n => info.caught.has(n)).length, daqui.length];
}).filter(([, , total]) => total);

/** Observação sobre a lista usada em cada jogo. */
export function listNote(game) {
  if (game === 'unbound') return t('Pokédex Nacional do jogo: até o Melmetal (809).');
  if (game === 'soulgold') return t('Pokédex de Johto do jogo ({n} espécies), com o número da Dex Nacional.', { n: 702 });
  return '';
}
