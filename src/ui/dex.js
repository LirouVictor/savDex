// Os golpes que cada espécie aprende, num formato só; as telas ficam em src/pokedex/Aprende.jsx. Quetzal, Unbound e SoulGold: tabelas da ROM do jogo
// (evo-rom.js, quetzal-learn.json / unbound-learn.json / soulgold-learn.json). Demais jogos: dados dos jogos oficiais
// (src/data/dex.json, carregado sob demanda), marcados como "provável".


/** IDs do Pokémon na PokeAPI: o do "Pokémon" (forma) e o da espécie (linha evolutiva). */
export function dexIds(m, dex) {
  const pid = m.species.dexId || null;
  if (!pid) return { pid: null, sid: null };
  return { pid, sid: dex.formSpecies[pid] ?? pid };
}

/**
 * Golpes por nível do Quetzal (src/data/quetzal-learn.json, tirados da ROM) no mesmo formato do dex.json:
 * learn[ID do Quetzal] = [versão, nível, golpe, …]. `rom: true` faz as funções usarem o ID do save.
 */
export function quetzalLearnDex(L, TC = null) {
  const learn = {};
  L.species.forEach((set, id) => { if (id && L.sets[set]) learn[id] = [0, ...L.sets[set]]; });
  const dex = { rom: true, versions: ['Pokémon Quetzal'], learn };
  // Golpes por tutor (o menu NOVO MOV. → TUTOR do jogo: qualquer um, a qualquer momento) e de ovo (da primeira da linha)
  if (TC) {
    dex.tutor = {};
    TC.tutor.species.forEach((set, id) => { if (id && TC.tutor.sets[set] && TC.tutor.sets[set].length) dex.tutor[id] = TC.tutor.sets[set]; });
    dex.egg = {};
    TC.eggOf.forEach((base, id) => { if (id && base && TC.egg[base]) dex.egg[id] = TC.egg[base]; });
  }
  return dex;
}

/**
 * O mesmo para o Unbound (src/data/unbound-learn.json): os golpes vêm na numeração do Unbound e viram os IDs
 * usados nos Pokémon do save (o do app, ou o do Unbound negativo nos golpes próprios).
 */
export function unboundLearnDex(L, U, version = 'Pokémon Unbound') {
  const sets = L.sets.map(set => set && set.map((v, i) => (i % 2 ? (typeof U.moves[v] === 'number' ? U.moves[v] : -v) : v)));
  const learn = {};
  L.species.forEach((set, id) => { if (id && sets[set]) learn[id] = [0, ...sets[set]]; });
  return { rom: true, versions: [version], learn };
}

/**
 * O mesmo para o SoulGold (src/data/soulgold-learn.json, mesmo formato e mesma tabela de golpes do Unbound) e, com
 * soulgold-teach.json, os golpes por TM/HM e tutor (`tutor`, com o número do TM/HM de cada golpe em `tm`; no SoulGold o
 * TM é um item que o jogador precisa conseguir: `teach: 'item'`) e de ovo (da primeira da linha).
 */
export function soulgoldLearnDex(L, SG, TC = null) {
  const dex = unboundLearnDex(L, SG, 'Pokémon SoulGold');
  if (!TC) return dex;
  const app = v => (typeof SG.moves[v] === 'number' ? SG.moves[v] : -v);
  dex.teach = 'item';
  dex.tutor = {};
  TC.teach.species.forEach((set, id) => { if (id && TC.teach.sets[set]) dex.tutor[id] = TC.teach.sets[set].map(app); });
  dex.tm = {};
  for (const [v, label] of Object.entries(TC.tm)) dex.tm[app(+v)] = label;
  dex.egg = {};
  TC.eggOf.forEach((base, id) => { if (id && base && TC.egg[base]) dex.egg[id] = TC.egg[base].map(app); });
  return dex;
}
