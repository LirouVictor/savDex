// Golpedex (aba Golpes da Dex do save; as telas estão em pecas.jsx): todos os golpes do jogo do save, com
// tipo, categoria, poder, precisão e PP, e o detalhe de cada um: a descrição, quem do save sabe ou pode aprender e todas
// as espécies que aprendem (por nível, tutor/TM e ovo), pelos mesmos golpes do detalhe da Pokédex (o `dex` de app.js).

import { nomesDaBusca, porNome, t } from '../i18n.js';
import { moveInfo } from '../parser/describe.js';
import { dexIds } from '../ui/dex.js';
import { speciesMon } from '../pokedex/view.js';

// Formas que só existem na batalha: aprendem o mesmo que a forma comum e só repetiriam a espécie na lista
const BATTLE_FORM = /^(Mega|Primal|Gigantamax)\b/;
const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/**
 * Os golpes que existem no jogo do save, pelos IDs usados nos Pokémon do save: Quetzal 1–848 (ROM), Unbound e SoulGold
 * a tabela de golpes da ROM (os próprios com o ID negativo), Gen 3 1–354, DS os da geração e, sem tabela própria, os
 * do app.
 */
export function gameMoves(T, game) {
  const ids = [];
  if (T.quetzal && T.quetzal.moveData) T.quetzal.moveData.forEach((md, id) => { if (id && md) ids.push(id); });
  else if (T.unbound || T.expansion) (T.unbound || T.expansion).moves.forEach((v, u) => { if (u && v != null) ids.push(typeof v === 'number' ? v : -u); });
  else if (T.gen3) T.gen3.moves.forEach((mv, id) => { if (id && mv) ids.push(id); });
  else if (T.nds) (T.nds.moves[game && game.gen >= 5 ? 5 : 4] || []).forEach((row, id) => { if (id && row) ids.push(id); });
  else T.moves.forEach((row, id) => { if (id && row) ids.push(id); });
  return [...new Set(ids)];
}

/**
 * Quem aprende cada golpe: Map ID → { lv: [[entrada, nível]], tutor: [entrada], egg: [entrada] } (no SoulGold, `tutor`
 * junta TM/HM e tutor; o TM de cada golpe fica em dex.tm).
 */
export function learnersIndex(entries, dex) {
  const out = new Map();
  const at = id => out.get(id) || out.set(id, { lv: [], tutor: [], egg: [] }).get(id);
  if (!dex) return out;
  for (const e of entries) {
    if (BATTLE_FORM.test(e.species.form || '')) continue; // a mega aprende o mesmo que a forma comum
    const pid = dex.rom ? e.id : dexIds(speciesMon(e), dex).pid;
    const lv = pid ? dex.learn[pid] : null;
    if (lv) {
      const seen = new Set();
      for (let i = 1; i < lv.length; i += 2) {
        const mv = lv[i + 1];
        if (typeof mv !== 'number' || seen.has(mv)) continue; // o nível mais baixo
        seen.add(mv);
        at(mv).lv.push([e, lv[i]]);
      }
    }
    for (const mv of (dex.tutor && dex.tutor[e.id]) || []) at(mv).tutor.push(e);
    for (const mv of (dex.egg && dex.egg[e.id]) || []) at(mv).egg.push(e);
  }
  return out;
}

/** Uma linha por golpe do jogo: o ID, os dados, quantas espécies aprendem e quantos Pokémon do save sabem ou podem aprender. */
export function moveRows(T, game, learners, mine) {
  return gameMoves(T, game).map(id => {
    const info = moveInfo(id, T);
    const L = learners.get(id);
    const species = L ? new Set([...L.lv.map(x => x[0]), ...L.tutor, ...L.egg]).size : 0;
    const m = mine.get(id);
    return { id, info, key: norm(nomesDaBusca(info.name)), species, know: m ? m.know : 0, can: m ? m.can : 0 };
  }).filter(r => r.info && r.info.known);
}

/**
 * Quem do save sabe ou pode aprender cada golpe (sem ovos): Map ID → { know, can } (contagens). A entrada da Pokédex de
 * cada Pokémon é a da espécie e forma dele (`entryOf`).
 */
export function mineIndex(all, learners, entryOf) {
  const out = new Map();
  const at = id => out.get(id) || out.set(id, { know: 0, can: 0 }).get(id);
  const byEntry = new Map();
  for (const [id, L] of learners) {
    for (const e of [...L.lv.map(x => x[0]), ...L.tutor, ...L.egg]) (byEntry.get(e) || byEntry.set(e, new Set()).get(e)).add(id);
  }
  for (const m of all) {
    if (m.egg) continue;
    const known = new Set(m.moves.map(x => x.id));
    for (const id of known) at(id).know++;
    for (const id of byEntry.get(entryOf(m)) || []) if (!known.has(id)) at(id).can++;
  }
  return out;
}

const SORTS = {
  name: (a, b) => porNome(a.info.name, b.info.name),
  power: (a, b) => (b.info.power || 0) - (a.info.power || 0) || porNome(a.info.name, b.info.name),
  accuracy: (a, b) => (b.info.accuracy || 0) - (a.info.accuracy || 0) || porNome(a.info.name, b.info.name),
  pp: (a, b) => (b.info.pp || 0) - (a.info.pp || 0) || porNome(a.info.name, b.info.name),
  species: (a, b) => b.species - a.species || porNome(a.info.name, b.info.name),
};

/**
 * @param {{ q?: string, type?: string, cat?: ''|'0'|'1'|'2', mine?: ''|'know'|'can', min?: string, sort?: string }} f
 */
export function filterMoves(rows, f) {
  const q = norm(f.q).trim();
  const min = +f.min || 0;
  const out = rows.filter(r => (!q || r.key.includes(q))
    && (!f.type || r.info.type === f.type)
    && (f.cat === '' || f.cat == null || r.info.category === +f.cat)
    && (!f.mine || (f.mine === 'know' ? r.know : r.know || r.can))
    && (!min || (r.info.power || 0) >= min));
  return out.sort(SORTS[f.sort] || SORTS.name);
}

/**
 * Como um Pokémon do save aprende o golpe: { tags, now } (tags = etiquetas curtas com a explicação no title; now = já
 * pode, sem treinar). null se não aprende.
 */
function howMon(id, m, L, dex, e) {
  const lv = L.lv.find(x => x[0] === e);
  const tags = [];
  let now = false;
  if (lv) {
    const ok = m.level != null && lv[1] <= m.level;
    now = now || ok;
    tags.push(lv[1] === 0 ? [t('Ao evoluir'), t('ao evoluir')] : ok ? [`${t('Nv.')} ${lv[1]} ✓`, t('por nível (Nv. {n}, já alcançado)', { n: lv[1] })] : [`${t('Nv.')} ${lv[1]}`, t('no Nv. {n}', { n: lv[1] })]);
  }
  if (L.tutor.includes(e)) {
    const tm = dex.tm && dex.tm[id];
    if (dex.teach === 'item') tags.push(tm ? [tm, t('com o {tm}', { tm })] : [t('Tutor'), t('com um tutor do jogo')]);
    else { tags.push([t('Tutor'), t('tutor (NOVO MOV.)')]); now = true; }
  }
  if (L.egg.includes(e)) tags.push([t('Ovo'), t('de ovo')]);
  return tags.length ? { tags, now } : null;
}

/**
 * Os Pokémon do save que já sabem o golpe e os que podem aprender (agora ou com treino), do maior nível para o menor.
 * @returns {Array<{ titulo: string, nota?: string, linhas: Array<{ m: object, etiquetas?: string[][] }> }>}
 */
export function meusDoGolpe(id, L, all, dex, entryOf) {
  const sabem = [], agora = [], treino = [];
  for (const m of all) {
    if (m.egg) continue;
    if (m.moves.some(x => x.id === id)) { sabem.push({ m }); continue; }
    const h = L ? howMon(id, m, L, dex, entryOf(m)) : null;
    if (h) (h.now ? agora : treino).push({ m, etiquetas: h.tags });
  }
  for (const l of [sabem, agora, treino]) l.sort((a, b) => (b.m.level || 0) - (a.m.level || 0));
  const menu = dex.rom && dex.tutor && dex.teach !== 'item';
  return [
    { titulo: t('Já sabem'), linhas: sabem },
    { titulo: t('Aprendem agora'), nota: menu ? t('Pelo menu do Pokémon (NOVO MOV.), na hora e de graça.') : '', linhas: agora },
    { titulo: dex.teach === 'item' ? t('Com treino, TM ou tutor') : t('Com treino'), linhas: treino },
  ];
}

/** As espécies que aprendem, por forma de aprender: [[título, [[entrada, nível ou null], …]], …]. */
export function quemAprende(id, L, dex) {
  if (!L) return [];
  const tm = dex.teach === 'item' && dex.tm && dex.tm[id];
  return [
    [t('Por nível'), L.lv],
    [tm ? t('Por {tm}', { tm }) : t('Por tutor'), L.tutor.map(e => [e, null])],
    [t('De ovo'), L.egg.map(e => [e, null])],
  ];
}
