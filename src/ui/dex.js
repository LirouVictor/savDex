// Detalhe do Pokémon: linha evolutiva e golpes por nível. Quetzal, Unbound e SoulGold: tabelas da ROM do jogo
// (evo-rom.js, quetzal-learn.json / unbound-learn.json / soulgold-learn.json). Demais jogos: dados dos jogos oficiais
// (src/data/dex.json, carregado sob demanda), marcados como "provável".

import { esc, typeChip, categoryName, tipBtn } from './render.js';
import { t, getLang } from '../i18n.js';
import { evoHtml, evoCartao } from './evo-linha.js';
import { quetzalEvolutionHtml, unboundEvolutionHtml, soulgoldEvolutionHtml } from './evo-rom.js';
import { moveInfo } from '../parser/describe.js';

const probable = () => `<span class="badge" title="${t('Dos jogos oficiais mais recentes; o jogo do save pode ser diferente')}">${t('provável')}</span>`;

/** IDs do Pokémon na PokeAPI: o do "Pokémon" (forma) e o da espécie (linha evolutiva). */
export function dexIds(m, dex) {
  const pid = m.species.dexId || null;
  if (!pid) return { pid: null, sid: null };
  return { pid, sid: dex.formSpecies[pid] ?? pid };
}

const speciesName = (id, dex, T) => (id <= 905 && T.species[id] ? T.species[id][0] : dex.names[id] || `#${id}`);

export function evolutionHtml(m, dex, T) {
  // Quetzal: linha evolutiva e métodos do próprio jogo (tabela da ROM)
  if (T.quetzal && m.speciesId) return quetzalEvolutionHtml(m, T);
  if (T.unbound && m.speciesId) return unboundEvolutionHtml(m, T);
  if (T.soulgold && m.speciesId) return soulgoldEvolutionHtml(m, T);
  const { pid, sid } = dexIds(m, dex);
  if (!pid) return '';
  const ci = dex.speciesChain[sid];
  if (ci === undefined) return `<section class="dsec"><h3>${t('Evolução')}</h3><p class="hint">${t('Não evolui (nos jogos oficiais).')}</p></section>`;
  const chain = dex.chains[ci];
  const en = getLang() === 'en';
  const tipo = id => { const row = T.species[id]; return (row && T.types[row[1]]) || null; };
  const grid = evoHtml(chain, ([id], como) => evoCartao({ ids: [id], aqui: id === sid, nome: speciesName(id, dex, T), tipo: tipo(id), sprite: id, como }),
    ([, , pt, eng]) => (en ? eng : pt));
  return `<section class="dsec"><h3>${t('Evolução')} ${probable()}</h3>
    ${grid}</section>`;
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

/** Cabeçalho das colunas das listas de golpes (Nv., golpe, tipo, categoria, poder). */
const moveHead = lv => `<li class="lm lm-head${lv ? '' : ' lm-nolv'}" aria-hidden="true">${lv ? `<span>${t('Nv.')}</span>` : ''}<span>${t('Golpe')}</span><span>${t('Tipo')}</span><span>${t('Cat.')}</span><span>${t('Poder')}</span></li>`;

/**
 * Uma linha da lista de golpes: nível (ou "Evo."), nome (descrição ao tocar ou, com `link`, o golpe na Golpedex), tipo,
 * categoria (losango/anel/traço) e poder. `lv` undefined = lista sem nível; `label` = o TM do golpe.
 */
function moveRow({ lv, mv, info, has = false, future = false, label = '', link = false }) {
  const name = info ? info.name : String(mv);
  const num = typeof mv === 'number';
  const btn = !num ? esc(name) : link ? `<button type="button" class="tip-btn" data-open-move="${mv}">${esc(name)}</button>` : tipBtn('m', mv, esc(name));
  const c = info ? info.category : null;
  const cat = c == null ? '<span></span>' : `<span class="lm-cat cat-${c}" title="${esc(categoryName(c))}"><i aria-hidden="true"></i><span class="sr">${esc(categoryName(c))}</span></span>`;
  return `<li class="lm${lv === undefined ? ' lm-nolv' : ''}${has ? ' has' : ''}${future ? ' future' : ''}">
      ${lv === undefined ? '' : `<span class="lm-lv">${lv === 0 ? t('Evo.') : lv}</span>`}
      <span class="lm-main"><b>${btn}${has ? ` <span class="known" title="${t('Já conhece')}">✓</span>` : ''}</b>${label ? `<small>${esc(label)}</small>` : ''}</span>
      <span class="lm-type">${info && info.type ? typeChip(info.type) : ''}</span>
      ${cat}
      <span class="lm-pow">${info && info.power ? info.power : '—'}</span>
    </li>`;
}

/** @param {{ link?: boolean }} opts `link`: tocar no golpe abre o detalhe dele na Golpedex (detalhe da espécie) */
export function learnsetHtml(m, dex, T, opts = {}) {
  const pid = dex.rom ? m.speciesId : dexIds(m, dex).pid;
  const raw = pid ? dex.learn[pid] : null;
  if (!raw) return '';
  const [vi, ...flat] = raw;
  const known = new Set(m.moves.map(mv => mv.id));
  const items = [moveHead(true)];
  let count = 0, divided = false;
  for (let i = 0; i < flat.length; i += 2) {
    const lv = flat[i], mv = flat[i + 1];
    const info = typeof mv === 'number' ? moveInfo(mv, T) : null;
    const has = typeof mv === 'number' && known.has(mv);
    const future = !!m.level && lv > m.level;
    // Divisória no nível atual: acima dela, o que o Pokémon ainda vai aprender
    if (future && !divided && count) items.push(`<li class="lm-now"><span>${esc(t('Nível atual: {n}', { n: m.level }))}</span></li>`);
    if (future) divided = true;
    count++;
    items.push(moveRow({ lv, mv, info, has, future, link: opts.link }));
  }
  const tap = opts.link ? t('Toque num golpe para ver o detalhe dele.') : '';
  return `<details class="dsec learn fold"><summary><span>${t('Golpes por nível')}</span>${dex.rom ? '' : probable()}<span class="learn-count">${count}</span></summary>
    <p class="hint">${esc(t('Golpes como em {game}. ✓ = já conhece. Evo. = aprende ao evoluir.', { game: dex.versions[vi] || t('jogo oficial') }))} ${esc(tap)}</p>
    <ul class="learn-list">${items.join('')}</ul>
  </details>${teachHtml(m, dex, T, opts)}${
  dex.egg ? moveListHtml(m, dex.egg[m.speciesId], T, t('Golpes de ovo'), dex.teach === 'item'
    ? t('Passados ao filhote no cruzamento (lista da ROM). ✓ = já conhece.')
    : t('Passados ao filhote no cruzamento (lista da ROM; o jogo não os ensina pelo menu NOVO MOV.). ✓ = já conhece.'), null, opts) : ''}`;
}

/**
 * Golpes ensinados fora do nível. Quetzal: o tutor do menu do Pokémon (qualquer um, a qualquer momento). SoulGold: os
 * TMs/HMs (itens que o jogador precisa conseguir; o número de cada um) e, à parte, os de tutor.
 */
function teachHtml(m, dex, T, opts = {}) {
  const ids = dex.tutor && dex.tutor[m.speciesId];
  if (!ids) return '';
  if (dex.teach !== 'item') return moveListHtml(m, ids, T, t('Golpes por tutor'), t('No jogo: menu do Pokémon → NOVO MOV. → TUTOR (qualquer um, a qualquer momento). ✓ = já conhece.'), null, opts);
  const tm = ids.filter(id => dex.tm[id]), npc = ids.filter(id => !dex.tm[id]);
  return moveListHtml(m, tm, T, t('Golpes por TM/HM'), t('Com o TM ou HM do jogo (é preciso conseguir o item). ✓ = já conhece.'), id => dex.tm[id], opts)
    + moveListHtml(m, npc, T, t('Golpes por tutor'), t('Ensinados por tutores do jogo; o app não sabe onde eles ficam. ✓ = já conhece.'), null, opts);
}

/** Uma lista de golpes sem nível (tutor, ovo), em ordem alfabética, com o tipo, a categoria e o poder (e o TM, `label`). */
function moveListHtml(m, ids, T, title, hint, label = null, opts = {}) {
  if (!ids || !ids.length) return '';
  const known = new Set(m.moves.map(mv => mv.id));
  const rows = ids.map(id => ({ id, info: moveInfo(id, T) })).filter(x => x.info && x.info.name)
    .sort((a, b) => a.info.name.localeCompare(b.info.name));
  const items = [moveHead(false), ...rows.map(({ id, info }) => moveRow({ mv: id, info, has: known.has(id), label: label ? label(id) : '', link: opts.link }))];
  return `<details class="dsec learn fold"><summary><span>${esc(title)}</span><span class="learn-count">${rows.length}</span></summary>
    <p class="hint">${esc(hint)}</p>
    <ul class="learn-list">${items.join('')}</ul>
  </details>`;
}
