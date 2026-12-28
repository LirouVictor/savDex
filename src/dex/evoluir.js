// O que falta na Pokédex e sai de uma evolução de quem já está no save: de quem, como, e se já dá. Os métodos são os do
// próprio jogo (ROM no Quetzal, Unbound e SoulGold); nos jogos oficiais, os do dex.json, que são dos jogos mais recentes.

import { fraseDe } from '../i18n.js';
import { evoMethod, expansionEvoMethod, unboundEvoMethod } from '../ui/evo-rom.js';
import { makeResolver } from '../parser/describe.js';
import { donos, evolutionWalker } from './missing.js';

/** Os grupos da tela, do que está mais perto para o mais longe. */
export const GRUPOS = ['nivel-ok', 'nivel', 'item', 'outro', 'depois'];

// Métodos de cada tabela (os nomes estão em src/ui/evo-rom.js) que pedem só um nível, com ou sem outra condição
const NIVEL_Q = new Set([4, 8, 9, 10, 11, 12, 13, 14, 16, 17, 18, 19, 20, 28, 30, 33, 34, 42]), ITEM_Q = new Set([7, 26, 27, 37, 38, 39, 40]);
const NIVEL_U = new Set([4, 8, 9, 10, 11, 12, 13, 14, 16, 18, 20, 21, 22, 23, 28, 31, 32, 35]), ITEM_U = new Set([7, 34, 36, 39]);

/**
 * Lê uma evolução da tabela do jogo.
 * @returns {{ nivel: number|null, item: boolean, sexo: '♂'|'♀'|null, como: string }}
 */
export function lerEvolucao(e, T, R = null) {
  if (T.quetzal) {
    const [m, p] = e;
    return { nivel: NIVEL_Q.has(m) ? p : null, item: ITEM_Q.has(m), sexo: m === 16 || m === 27 ? '♀' : m === 17 || m === 26 ? '♂' : null, como: evoMethod(m, p, T, R || makeResolver(T)) };
  }
  if (T.unbound) {
    const [m, p, , x] = e, dawn = m === 7 && T.unbound.items[p] === 'Dawn Stone';
    const sexo = m === 21 || m === 38 || (dawn && x === 254) ? '♀' : m === 20 || m === 37 || dawn ? '♂' : null;
    return { nivel: NIVEL_U.has(m) ? p : null, item: ITEM_U.has(m), sexo, como: unboundEvoMethod(m, p, x, T) };
  }
  if (T.expansion) {
    const [m, p, , conds = []] = e, s = conds.find(c => c[0] === 0);
    return { nivel: (m === 1 || m === 6) && p ? p : null, item: m === 3, sexo: s ? (s[1] === 254 ? '♀' : '♂') : null, como: expansionEvoMethod(e, T) };
  }
  // Jogos oficiais: só o texto. Com mais de um jeito ("Nv. 40 ou Usar Ice Stone"), não dá para dizer o que falta
  const [, , pt, en] = e, so = !pt.includes(' ou '), nv = so && pt.match(/^Nv\. (\d+)/);
  return { nivel: nv ? +nv[1] : null, item: so && /^Usar .+ Stone\b/.test(pt), sexo: !so ? null : /fêmea/.test(pt) ? '♀' : /macho/.test(pt) ? '♂' : null, como: fraseDe(pt, en) };
}

/** A condição que vem depois do nível: "Nv. 30, à noite" → "à noite". */
export const condicao = como => como.replace(/^\D*\d+,?\s*/, '');

/**
 * @param {object} info resultado de missingDex
 * @returns {Array<{ nat: number, id: number, mon: object, de: number, natDe: number, grupo: string, falta: number|null, como: string }>} uma
 *   por espécie que falta, na ordem dos grupos: `mon` = o Pokémon do save mais perto de virar ela; `de` = o ID de quem
 *   evolui nela (o próprio `mon`, ou o estágio do meio, no grupo 'depois'), e `natDe`, o número dele; `falta` = níveis que faltam
 */
export function evolucoes(data, info, T, official = null) {
  const walk = evolutionWalker(T, official);
  if (!walk) return [];
  const R = T.quetzal ? makeResolver(T) : null, quer = new Set(info.missing), out = new Map();
  for (const mon of donos(data)) {
    const inicio = walk.start(mon);
    if (inicio == null) continue;
    const vistos = new Set([inicio]), fila = [[inicio, 0]];
    while (fila.length) {
      const [de, passos] = fila.shift();
      for (const e of walk.evos(de)) {
        const id = walk.to(e), nat = walk.nat(id);
        if (!vistos.has(id)) { vistos.add(id); fila.push([id, passos + 1]); }
        if (nat == null || nat === walk.nat(inicio) || !quer.has(nat)) continue;
        const { nivel, item, sexo, como } = lerEvolucao(e, T, R), meu = mon.gender && mon.gender.symbol;
        const falta = nivel != null && mon.level != null ? Math.max(0, nivel - mon.level) : null;
        // Do outro gênero, este não evolui assim; no nível 100, não sobe mais. A espécie continua na lista, sem prometer
        const serve = !(sexo && meu && meu !== sexo) && !(falta === 0 && mon.level >= 100);
        const grupo = passos ? 'depois' : !serve ? 'outro' : falta === 0 ? 'nivel-ok' : falta ? 'nivel' : item ? 'item' : 'outro';
        // Entre os que servem, o que precisa de menos; empatou, o de nível maior
        const peso = GRUPOS.indexOf(grupo) * 1e6 + (serve ? 0 : 5e5) + (grupo === 'nivel' ? falta : passos) * 1e3 - (mon.level || 0);
        if (!out.has(nat) || peso < out.get(nat).peso) out.set(nat, { nat, id, mon, de, natDe: walk.nat(de), grupo, falta, como, peso });
      }
    }
  }
  return [...out.values()].sort((a, b) => a.peso - b.peso || a.nat - b.nat).map(({ peso, ...x }) => x);
}
