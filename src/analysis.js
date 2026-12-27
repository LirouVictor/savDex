// Análise de tipos da equipe: fraquezas defensivas e cobertura ofensiva dos golpes.
// Não considera habilidades (Levitate, Thick Fat…) nem itens.

import { TIPOS } from './pecas/tipos.js';

/**
 * @param {Array} party Pokémon descritos (describe())
 * @param {{ types: string[], chart: number[][] }} T tabela de tipos (types[i] = nome, chart[atk][def])
 */
export function analyzeTeam(party, T) {
  const idx = new Map(T.types.map((t, i) => [t, i]));
  const attackTypes = T.types.map((t, i) => [t, i]).filter(([t]) => t && t !== 'stellar');
  const mult = (atk, defTypes) => defTypes.reduce((m, d) => m * (idx.has(d) ? T.chart[idx.get(atk)][idx.get(d)] : 1), 1);

  const members = party.filter(m => m.species.types.length);
  const defense = attackTypes.map(([t]) => {
    const row = { type: t, weak: [], resist: [], immune: [], mult: new Map() }; // mult: multiplicador de cada membro
    for (const m of members) {
      const x = mult(t, m.species.types);
      row.mult.set(m, x);
      if (x === 0) row.immune.push(m);
      else if (x > 1) row.weak.push(m);
      else if (x < 1) row.resist.push(m);
    }
    row.alert = row.weak.length >= 3 || row.weak.length > row.resist.length + row.immune.length + 1;
    return row;
  });

  // Tipos de golpes de dano (categoria física ou especial) que a equipe usa
  const moveTypes = new Set();
  for (const m of party) for (const mv of m.moves) if (mv.type && mv.category !== null && mv.category !== 2) moveTypes.add(mv.type);
  const offense = attackTypes.map(([t]) => {
    const hitters = [...moveTypes].filter(a => mult(a, [t]) > 1);
    return { type: t, superEffective: hitters };
  });
  return {
    defense,
    coverage: offense.filter(o => o.superEffective.length).map(o => o.type),
    gaps: offense.filter(o => !o.superEffective.length).map(o => o.type),
    moveTypes: [...moveTypes],
  };
}

/**
 * Multiplicador de dano recebido de cada tipo de ataque, para um Pokémon com os tipos `defTypes`.
 * Agrupado: 4×, 2×, ½, ¼ e 0 (imune). Sem habilidades nem itens.
 */
export function defenseMatchups(defTypes, T) {
  const idx = new Map(T.types.map((t, i) => [t, i]));
  const groups = { 4: [], 2: [], 0.5: [], 0.25: [], 0: [] };
  if (!defTypes.length) return groups;
  for (const [t, i] of T.types.map((t, i) => [t, i])) {
    if (!t || t === 'stellar') continue;
    const x = defTypes.reduce((m, d) => m * (idx.has(d) ? T.chart[i][idx.get(d)] : 1), 1);
    if (x in groups) groups[x].push(t);
  }
  return groups;
}

// Habilidades que mudam o dano recebido por tipo de ataque, com o multiplicador de cada um. Entram só as que valem o tempo
// todo enquanto ele está em campo. Ficam de fora as que dependem do HP cheio (Multiscale, Tera Shell), do contato (Fluffy),
// da categoria (Ice Scales, Fur Coat) e o clima que outro troca (Drizzle, Drought). Habilidade nova na Dex geral precisa
// ser classificada em test/dano-habilidades.test.js.
const ABILITY_DEF = {
  Levitate: { ground: 0 }, 'Earth Eater': { ground: 0 }, Eelevate: { ground: 0 },
  'Lightning Rod': { electric: 0 }, 'Volt Absorb': { electric: 0 }, 'Motor Drive': { electric: 0 },
  'Storm Drain': { water: 0 }, 'Water Absorb': { water: 0 }, 'Dry Skin': { water: 0, fire: 1.25 },
  'Flash Fire': { fire: 0 }, 'Well-Baked Body': { fire: 0 }, 'Sap Sipper': { grass: 0 },
  'Thick Fat': { fire: 0.5, ice: 0.5 }, Heatproof: { fire: 0.5 }, 'Water Bubble': { fire: 0.5 }, 'Purifying Salt': { ghost: 0.5 },
  Fluffy: { fire: 2 },
  // Climas que só acabam quando a habilidade sai de campo, e auras que também fortalecem o golpe de quem ataca
  'Desolate Land': { water: 0, fire: 1.5 }, 'Primordial Sea': { fire: 0, water: 1.5 },
  'Dark Aura': { dark: 4 / 3 }, 'Fairy Aura': { fairy: 4 / 3 },
};
const SUPER_CUT = new Set(['Filter', 'Solid Rock', 'Prism Armor']);
// Antes da geração 5 estas duas só atraíam o golpe, sem dar imunidade
const SO_ATRAIA = new Set(['Lightning Rod', 'Storm Drain']);

/** A habilidade muda o dano recebido de algum tipo? `g` = a geração do jogo. */
export const abilityChangesDefense = (a, g = 9) => !!a && !(g < 5 && SO_ATRAIA.has(a)) && (Object.hasOwn(ABILITY_DEF, a) || SUPER_CUT.has(a) || a === 'Wonder Guard' || a === 'Delta Stream');

/**
 * Dano recebido por tipo de ataque com a habilidade (sem habilidade, o mesmo de defenseMatchups).
 * @returns {Array<[number, string[]]>} [multiplicador, tipos], do maior para o menor, sem o neutro (1×)
 */
export function defenseWithAbility(defTypes, T, ability = null) {
  const idx = new Map(T.types.map((t, i) => [t, i]));
  const mod = ABILITY_DEF[ability] || {};
  const groups = new Map();
  if (!defTypes.length) return [];
  T.types.forEach((t, i) => {
    if (!t || t === 'stellar') return;
    let x = defTypes.reduce((m, d) => {
      const v = idx.has(d) ? T.chart[i][idx.get(d)] : 1;
      return m * (ability === 'Delta Stream' && d === 'flying' ? Math.min(v, 1) : v); // tira só a fraqueza do tipo Flying
    }, 1);
    if (SUPER_CUT.has(ability) && x > 1) x *= 0.75;
    if (ability === 'Wonder Guard' && x <= 1) x = 0;
    if (t in mod) x *= mod[t];
    if (x === 1) return;
    if (!groups.has(x)) groups.set(x, []);
    groups.get(x).push(t);
  });
  return [...groups].sort((a, b) => b[0] - a[0]);
}

/**
 * O dano recebido só pelos tipos (chave '') e com cada habilidade que muda a conta, com os tipos na ordem do app.
 * @returns {Record<string, Array<[number, string[]]>>} o que `DanoRecebido` (src/pecas/) desenha
 */
export function danoPorHabilidade(tipos, habilidades, T) {
  const tab = { types: T.types, chart: T.typechart };
  const emOrdem = l => l.map(([x, ts]) => [x, [...ts].sort((a, b) => TIPOS.indexOf(a) - TIPOS.indexOf(b))]);
  return Object.fromEntries(['', ...new Set(habilidades.filter(a => abilityChangesDefense(a, T.gen)))].map(a => [a, emOrdem(defenseWithAbility(tipos, tab, a || null))]));
}
