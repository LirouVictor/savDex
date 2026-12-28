// As mudanças que a pessoa vai juntando antes de salvar: o que cada tela muda, o "antes e depois" da revisão e a prévia
// dos stats. Sempre em relação ao save aberto: quem volta um campo ao valor de antes não tem mudança nele.

import { t } from '../i18n.js';
import { BASE_ORDER, calcStats } from '../parser/stats.js';
import { NATURES, natureFromId } from '../parser/natures.js';
import { moveInfo } from '../parser/describe.js';
import { STAT_LABEL } from '../export.js';
import { editorDe } from './jogos.js';

const iguais = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const statsIguais = (a, b) => BASE_ORDER.every(k => a[k] === b[k]);

/** Os campos da tela, com os valores de um Pokémon. */
export const camposDe = m => ({ level: m.level, nature: m.nature.name, ability: m.ability.num, moves: m.moves.map(x => x.id), ivs: { ...m.ivs }, evs: { ...m.evs } });

/** Só os campos que ficaram diferentes do save aberto, no formato do editor do jogo; null = nada mudou. */
export function mudancaDe(original, campos) {
  const era = camposDe(original), m = { slot: original.slot };
  for (const k of ['level', 'nature', 'ability']) if (campos[k] !== era[k]) m[k] = campos[k];
  if (!iguais(campos.moves, era.moves)) m.moves = [...campos.moves];
  for (const k of ['ivs', 'evs']) if (!statsIguais(campos[k], era[k])) m[k] = { ...campos[k] };
  return Object.keys(m).length > 1 ? m : null;
}

/** As mudanças com a deste Pokémon trocada; sem mudança nenhuma, null. */
export function comPokemon(mudancas, slot, mudanca) {
  const party = [...((mudancas && mudancas.party) || []).filter(c => c.slot !== slot), ...(mudanca ? [mudanca] : [])].sort((a, b) => a.slot - b.slot);
  return limpa({ ...mudancas, party });
}
export function comDinheiro(mudancas, original, valor) {
  const { money: _, ...resto } = mudancas || {};
  return limpa(valor === original ? resto : { ...resto, money: valor });
}
function limpa({ money, party }) {
  const out = {};
  if (money !== undefined) out.money = money;
  if (party && party.length) out.party = party;
  return Object.keys(out).length ? out : null;
}

/** Os stats que o jogo vai mostrar. Golpe e habilidade não refazem a conta (docs/EDICAO.md): ficam os do save. */
export function statsCom(original, campos) {
  const m = mudancaDe(original, campos) || {};
  if (m.level === undefined && m.nature === undefined && !m.ivs && !m.evs) return original.stats;
  return calcStats(original.species.baseStats, campos.ivs, campos.evs, campos.level, natureFromId(NATURES.indexOf(campos.nature)));
}

export const nomeDaNatureza = nome => {
  const n = natureFromId(NATURES.indexOf(nome));
  return `${nome} (${n.plus ? `+${STAT_LABEL[n.plus]} −${STAT_LABEL[n.minus]}` : t('neutra')})`;
};

/** As habilidades da espécie: [[número, nome], …], sem repetir; a de agora entra sempre. */
export function habilidadesDe(m) {
  const vistos = new Set(), out = [];
  m.species.abilities.forEach((nome, i) => {
    if (i !== m.ability.num && (!nome || vistos.has(nome) || nome === m.ability.name)) return;
    const n = i === m.ability.num ? m.ability.name : nome;
    vistos.add(n);
    out.push([i, i === 2 ? `${n} (${t('oculta')})` : n]);
  });
  return out;
}

/** O antes e o depois de cada mudança de um Pokémon: [[antes, depois], …], uma por linha. */
export function linhasDoPokemon(original, mudanca, T) {
  const era = camposDe(original), out = [], habil = Object.fromEntries(habilidadesDe(original));
  const golpe = id => (id ? moveInfo(id, T).name : t('nenhum golpe'));
  if (mudanca.level !== undefined) out.push([`${t('Nv.')} ${era.level}`, `${t('Nv.')} ${mudanca.level}`]);
  if (mudanca.nature !== undefined) out.push([era.nature, mudanca.nature]);
  if (mudanca.ability !== undefined) out.push([habil[era.ability], habil[mudanca.ability]]);
  for (const [k, nome] of [['ivs', 'IV'], ['evs', 'EV']]) {
    if (mudanca[k]) for (const s of BASE_ORDER) if (mudanca[k][s] !== era[k][s]) out.push([`${nome} ${STAT_LABEL[s]} ${era[k][s]}`, String(mudanca[k][s])]);
  }
  if (mudanca.moves) for (let i = 0; i < 4; i++) if ((mudanca.moves[i] || 0) !== (era.moves[i] || 0)) out.push([golpe(era.moves[i]), golpe(mudanca.moves[i])]);
  return out;
}

/** Tudo o que vai mudar no save, para a revisão. @returns {{ dinheiro: number[]|null, pokemon: Array<{ m: object, linhas: string[][] }>, n: number }} */
export function resumoDe(data, mudancas, T) {
  const dinheiro = mudancas && mudancas.money !== undefined ? [data.summary.money.value, mudancas.money] : null;
  const pokemon = ((mudancas && mudancas.party) || []).map(c => { const m = data.party.find(x => x.slot === c.slot); return { m, linhas: linhasDoPokemon(m, c, T) }; });
  return { dinheiro, pokemon, n: (dinheiro ? 1 : 0) + pokemon.reduce((s, p) => s + p.linhas.length, 0) };
}

/** Os golpes que a espécie aprende por nível (e por tutor e ovo, nos jogos em que os lemos) e os que ela traz de quem evoluiu para ela. */
export function golpesDaEspecie(speciesId, dex, T) {
  const linha = editorDe(T).linha(speciesId, T) || [], ids = new Set([speciesId]), out = new Set();
  for (let no = linha.find(n => n[3].includes(speciesId)); no && no[1] && !ids.has(no[1]);) {
    ids.add(no[1]);
    const antes = no[1];
    no = linha.find(n => n[3].includes(antes));
  }
  for (const id of ids) {
    const nivel = dex.learn[id] || [];
    for (let i = 2; i < nivel.length; i += 2) out.add(nivel[i]);
    for (const lista of [dex.tutor, dex.egg]) for (const g of (lista && lista[id]) || []) out.add(g);
  }
  return out;
}
