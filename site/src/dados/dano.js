// Dano recebido com a tabela de tipos de cada geração. Vai também para o aparelho, no versus.

import TIPOS from '../nacional/tipos.json';
import { defenseWithAbility, abilityChangesDefense } from '../../../src/analysis.js';
import { na } from '../geracoes.js';

// Antes da geração 5 estas duas só atraíam o golpe, sem dar imunidade
const SO_ATRAIA = new Set(['Lightning Rod', 'Storm Drain']);
/** { '': só pelos tipos, 'Levitate': com a habilidade, … }, cada um [[vezes, [tipos]], …]. `habs` = nomes */
export function danoRecebido(tipos, habs, g) {
  const t = na(TIPOS.tabelas, g);
  const existe = TIPOS.tipos.map((_, i) => t[i].some(x => x != null));
  const T = { types: TIPOS.tipos.map((n, i) => (existe[i] ? n : null)), chart: t };
  const out = { '': defenseWithAbility(tipos, T, null) };
  for (const a of new Set(habs || [])) if (abilityChangesDefense(a) && !(g < 5 && SO_ATRAIA.has(a))) out[a] = defenseWithAbility(tipos, T, a);
  return out;
}
/** Os tipos de ataque que existem na geração. */
export const tiposEm = g => TIPOS.tipos.filter((_, i) => na(TIPOS.tabelas, g)[i].some(x => x != null));
