// Carregado sob demanda quando o usuário abre um save (parser + tabelas + renderização).

import { loadSave, isQuetzal, isUnbound, isNds, isSoulGold } from './parser/index.js';
import { h } from 'preact';
import BASE from './data/tables.js';
import G3 from './data/gen3.json';
import { toCSV, toShowdown, showdownTeam, toJSON, fileBase } from './export.js';
import { t, locale } from './i18n.js';
import { download, downloadBlob, copyText } from './ui/io.js';
import { MEGA_GAMES, esc } from './ui/render.js';
import { DEX_TABS, desenharPagina } from './save/Pagina.jsx';
import { desenharDetalhe } from './save/Detalhe.jsx';
import { makeResolver } from './parser/describe.js';
import { montar } from './pecas/montar.js';
import { saveKey, signature, diffSaves, orderSaves, evolutionCheck } from './history/diff.js';
import { Mudancas, PrimeiraVersao, Versoes } from './history/Mudancas.jsx';
import { listHistory, addHistory, clearHistory, listTeams, addTeam, putTeam, deleteTeam } from './ui/store.js';
import { installTips, moveText, abilityText } from './ui/tips.js';
import { freeAbilityMode } from './ai/free.js';

let state = null;

// Tabelas do jogo do save aberto (o Quetzal usa as do expansion; a Gen 3 oficial, as da época)
let T = BASE;

/**
 * @param {ArrayBuffer} buffer
 * @param {string} fileName
 * @param {{ history?: boolean }} [opts] history = guardar esta versão e mostrar o que mudou (não no exemplo)
 */
export async function openSave(buffer, fileName, opts = {}) {
  const loaded = loadSave(buffer, BASE, G3, ...(await extraTables(buffer)));
  const data = loaded.data;
  T = loaded.T;
  const all = [...data.party, ...data.pc.boxes.flatMap(b => b.slots)];
  // persist = save do usuário (não o de exemplo): guarda o histórico e permite salvar equipes
  state = { data, fileName, all, persist: !!opts.history, key: saveKey(data) };
  render();
  if (opts.history) {
    setupHistory(buffer).catch(e => console.error(e));
    refreshTeams().catch(e => console.error(e));
  }
  return data;
}

/** Tabelas de jogos que só alguns saves usam, carregadas sob demanda: [Unbound, DS, Quetzal, SoulGold]. */
let unboundTables = null, ndsTables = null, quetzalTables = null, soulgoldTables = null;
async function extraTables(buffer) {
  if (isUnbound(buffer)) {
    if (!unboundTables) unboundTables = (await import('./data/unbound.json')).default;
    return [unboundTables, null, null];
  }
  if (isNds(buffer)) {
    if (!ndsTables) ndsTables = (await import('./data/nds.json')).default;
    return [null, ndsTables, null];
  }
  // Quetzal: itens, golpes, espécies > 898 e evoluções tirados da ROM do jogo
  if (isQuetzal(buffer)) {
    if (!quetzalTables) quetzalTables = (await import('./data/quetzal.json')).default;
    return [null, null, quetzalTables];
  }
  if (isSoulGold(buffer)) {
    if (!soulgoldTables) soulgoldTables = (await import('./data/soulgold.json')).default;
    return [null, null, null, soulgoldTables];
  }
  return [null, null, null];
}

/** Bytes do save de demonstração (montado na hora, num pacote carregado só quando pedido). */
export async function demoBytes() {
  const { buildDemoSave } = await import('./demo/demo.js');
  return buildDemoSave(BASE);
}

function render() {
  const { data, fileName, all, persist } = state;
  const out = document.getElementById('out');
  desenharPagina(out, {
    d: data, arquivo: fileName, T, todos: all,
    abrir: openDetail, verFalta: openDex, verImagem: openTeamImage, exportar: exportAs,
    salvar: persist ? () => saveTeam(data.party, t('Equipe de {date}', { date: new Date().toLocaleDateString(locale()) }), 'party') : null,
    montador: {
      T, montar: buildTeams, pedir: askAi, abrirJanela: openCard, telas: { abrir: openDetail, abrirCartao: openCard },
      copiarEquipe: mons => copyText(showdownTeam(mons)), salvarEquipe: persist ? saveTeam : null,
    },
    copiar: async () => t(await copyText(toShowdown({ ...data, pc: { boxes: [] } }, { includePC: false }))
      ? 'Equipe copiada no formato Showdown.' : 'Não consegui copiar neste navegador. Use "Showdown (TXT)".'),
  });
  out.classList.remove('hidden');
  setupNav(out);

  // As janelas da Dex abrem pelas abas (só uma aberta por vez). A parte com IA, dentro do Montar equipe, lembra se
  // ficou aberta
  for (const id of ['ai-win', ...DEX_TABS]) {
    const det = out.querySelector('#' + id);
    const dexWin = DEX_TABS.includes(id);
    det.addEventListener('toggle', () => {
      if (!dexWin) setFoldOpen(id, det.open);
      if (det.open && DEX_LISTS[id]) setupDexList(id, det);
    });
    if (!dexWin && foldOpen(id)) det.open = true;
  }
  setupDex(out);
}

// Dex: Pokédex, Golpes, Habilidades e Montar equipe numa área de tela inteira, no lugar da página do save. O
// endereço diz qual aba está aberta (`#dex`, `#dex-golpes`…): o Voltar do Android fecha a Dex e o link pode ser
// guardado. A aba escolhida fica para a próxima vez.
const DEX_HASH = { 'pokedex-win': '#dex', 'moves-win': '#dex-golpes', 'abilities-win': '#dex-habilidades', 'builder-win': '#dex-montar' };
const dexFromHash = () => Object.keys(DEX_HASH).find(id => DEX_HASH[id] === location.hash) || null;
let dexPushed = false, dexScroll = 0, dexGoTo = null;
// A rolagem ao sair da Dex é do app (volta onde estava ou vai ao bloco tocado na barra), não do navegador
try { history.scrollRestoration = 'manual'; } catch { /* sem suporte */ }

/** Abre a Dex na aba (ou na última usada). Entrar cria um passo no histórico; trocar de aba, não. */
export function openDexArea(tab) {
  if (!state.data) return;
  let last = null;
  try { last = localStorage.getItem('dex-tab'); } catch { /* sem armazenamento */ }
  const id = tab || dexFromHash() || (DEX_TABS.includes(last) ? last : 'pokedex-win');
  if (dexFromHash()) history.replaceState(null, '', DEX_HASH[id]);
  else { history.pushState(null, '', DEX_HASH[id]); dexPushed = true; }
  applyDex();
}

/** Sai da Dex: volta o passo do histórico que a entrada criou (ou só limpa o endereço). */
function closeDexArea() {
  if (!dexFromHash()) return;
  if (dexPushed) { dexPushed = false; history.back(); return; }
  history.replaceState(null, '', location.pathname + location.search);
  applyDex();
}

/** Mostra a Dex ou a página do save conforme o endereço. */
function applyDex() {
  const out = document.getElementById('out');
  const grp = out && out.querySelector('#grp-dex');
  if (!grp || !state.data) return;
  const id = dexFromHash();
  const was = document.body.classList.contains('dex-mode');
  if (!id) {
    if (!was) return;
    document.body.classList.remove('dex-mode');
    // O detalhe aberto na Dex é dela: sai junto
    const dlg = document.getElementById('detail');
    if (dlg.open) dlg.close();
    for (const w of DEX_TABS) out.querySelector('#' + w).open = false;
    syncDexBtn(out);
    const to = dexGoTo && document.getElementById(dexGoTo);
    dexGoTo = null;
    if (to) to.scrollIntoView({ block: 'start' }); else window.scrollTo(0, dexScroll);
    return;
  }
  if (!was) { dexScroll = window.scrollY; document.body.classList.add('dex-mode'); }
  try { localStorage.setItem('dex-tab', id); } catch { /* sem armazenamento */ }
  for (const w of DEX_TABS) {
    const det = out.querySelector('#' + w);
    if (det.open !== (w === id)) det.open = w === id;
  }
  grp.querySelectorAll('[data-dex-tab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.dexTab === id)));
  syncDexBtn(out);
  window.scrollTo(0, 0);
}

function syncDexBtn(out) {
  const on = document.body.classList.contains('dex-mode');
  const top = document.getElementById('dex-open');
  if (top) top.setAttribute('aria-pressed', String(on));
  out.querySelectorAll('.nav [data-go]').forEach(b => b.toggleAttribute('aria-current', on ? b.dataset.go === 'grp-dex' : false));
}

function setupDex(out) {
  const grp = out.querySelector('#grp-dex');
  grp.querySelector('.dex-tabs').addEventListener('click', e => {
    const b = e.target.closest('[data-dex-tab]');
    if (b) openDexArea(b.dataset.dexTab);
  });
  const top = document.getElementById('dex-open');
  if (top) { top.hidden = false; top.onclick = () => (dexFromHash() ? closeDexArea() : openDexArea()); }
  // Um save novo aberto com a Dex no endereço já abre nela
  document.body.classList.remove('dex-mode');
  if (dexFromHash()) applyDex();
}
addEventListener('hashchange', () => { if (!dexFromHash()) dexPushed = false; applyDex(); });
addEventListener('popstate', () => { if (!dexFromHash()) dexPushed = false; applyDex(); });

// Pokédex do jogo: o pacote (lista de espécies, filtros e detalhe) só carrega quando a janela abre
let pokedexMod = null;
// Cada parte da Dex tem as contas (view.js) e as telas em Preact (pecas.jsx), num objeto só
const dexPack = files => Promise.all(files).then(([v, p]) => ({ ...v, ...p }));
const loadPokedex = () => (pokedexMod ||= dexPack([import('./pokedex/view.js'), import('./pokedex/pecas.jsx')]).catch(e => { pokedexMod = null; throw e; }));

/** A Pokédex do save aberto: as espécies do jogo, montadas uma vez por save. */
async function pokedexState() {
  const cur = state;
  if (!cur.pokedex) {
    const P = await loadPokedex();
    const caught = cur.data.summary && cur.data.summary.dex && cur.data.summary.dex.caught;
    cur.pokedex = { P, entries: P.pokedexEntries(T, cur.data.game), caught: caught ? new Set(caught) : null, list: [] };
  }
  return cur.pokedex;
}

/** Desenha a lista de cada parte da Dex na primeira vez que ela abre. */
const DEX_LISTS = {
  'pokedex-win': {
    fail: () => t('Não consegui abrir a Pokédex.'),
    draw: async () => {
      const cur = state, pd = await pokedexState();
      return el => pd.P.desenharLista(el, {
        pd, T, jogo: cur.data.game, abrir: openSpecies, comparar: compareSpecies,
        // Filtro por golpe (e o de evolução nos jogos oficiais): os golpes do jogo, os mesmos do detalhe
        baixarGolpes: async () => (pd.dex ||= (await loadDex()).dex),
        // Onde conseguir (Quetzal): os encontros lidos da ROM, no pacote do "Onde encontrar"
        baixarEncontros: async () => {
          const Wm = await loadWild(), RS = makeResolver(T);
          return (pd.obtain ||= Wm.obtainable(T.quetzal, id => RS.species(id)));
        },
      });
    },
  },
  'moves-win': {
    fail: () => t('Não consegui abrir os golpes.'),
    draw: async () => { const md = await movesState(); return el => md.M.desenharLista(el, { md, T, abrir: openMove }); },
  },
  'abilities-win': {
    fail: () => t('Não consegui abrir as habilidades.'),
    draw: async () => { const ad = await abilitiesState(); return el => ad.A.desenharLista(el, { ad, abrir: openAbility }); },
  },
};
async function setupDexList(id, win) {
  const cur = state, el = win.querySelector('[data-lista]');
  cur.dexDrawn ||= new Set();
  if (cur.dexDrawn.has(id)) return;
  cur.dexDrawn.add(id);
  try {
    const draw = await DEX_LISTS[id].draw();
    if (state === cur) draw(el);
  } catch (e) {
    console.error(e);
    cur.dexDrawn.delete(id); // tenta de novo ao reabrir
    if (state === cur) el.innerHTML = `<p class="error" role="alert">${DEX_LISTS[id].fail()}</p>`;
  }
}

/** Duas espécies lado a lado (na janela do detalhe). */
async function compareSpecies(a, b, opener) {
  const pd = await pokedexState();
  pd.escolherPar(null);
  const dlg = document.getElementById('detail');
  pd.P.desenharComparacao(dlg, { a, b, T, abrir: e => openSpecies(e, opener), fechar: () => dlg.close() });
  dlg.onkeydown = null;
  if (!dlg.open) showSheet(dlg, opener);
  dlg.scrollTop = 0;
}

/** Abre a janela do detalhe e devolve o foco (e a rolagem da página) a quem a abriu, ao fechar. */
function showSheet(dlg, opener) {
  const scroll = window.scrollY;
  dlg.addEventListener('close', () => {
    opener.focus({ preventScroll: true });
    if (window.scrollY !== scroll) window.scrollTo(0, scroll);
  }, { once: true });
  dlg.showModal();
}

/** A entrada da Pokédex de um estágio da linha evolutiva (`data-evo-id`: números do jogo, ou da PokeAPI nos oficiais). */
function evoEntry(pd, ids) {
  const nums = ids.split(' ').map(Number);
  const rom = !!(T.quetzal || T.unbound || T.soulgold);
  for (const n of nums) {
    const e = rom ? pd.entries.find(x => x.id === n) : pd.entries.find(x => (x.species.dexId || (!x.species.form && x.nat)) === n);
    if (e) return e;
  }
  return null;
}

/** O que os detalhes têm em comum: anterior e próximo pelo teclado, o nome na barra e as abas presas embaixo dela. */
function wireDexDetail(dlg, { go, nav, wasOpen, open }) {
  dlg.onkeydown = e => {
    if (!nav || e.target.closest('input, select, textarea, .wild-map')) return;
    if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === 'ArrowRight') go(1);
  };
  stickyName(dlg);
  if (wasOpen) dlg.scrollTop = 0; else open();
  const tabs = dlg.querySelector('.pdx-tabs');
  if (tabs) tabs.style.top = `${dlg.querySelector('.sheet-bar').offsetHeight - 16}px`;
}

/** Trocou de aba com a página rolada: a aba nova começa no topo, logo embaixo das abas. */
function scrollToTabs(dlg) {
  const tabs = dlg.querySelector('.pdx-tabs'), top = tabs.offsetTop - parseFloat(tabs.style.top || 0);
  if (dlg.scrollTop > top) dlg.scrollTop = top;
}

/** Posição de um item na lista filtrada, para o "6/1280" e as setas; null = aberto de fora da lista. */
const navOf = (list, item) => { const i = list.indexOf(item); return i >= 0 ? { i, n: list.length } : null; };

// Golpedex: o pacote (lista e detalhe dos golpes) só carrega quando a janela abre; usa as espécies da Pokédex e os
// golpes por nível/tutor/ovo do detalhe (loadDex)
let movesMod = null;
const loadMoves = () => (movesMod ||= dexPack([import('./movedex/view.js'), import('./movedex/pecas.jsx')]).catch(e => { movesMod = null; throw e; }));

/** As espécies que há no save (sem ovos). */
const ownedEntries = entryOf => new Set(state.all.filter(m => !m.egg).map(entryOf).filter(Boolean));

/** A Golpedex do save aberto: os golpes do jogo e quem aprende cada um, montados uma vez por save. */
async function movesState() {
  const cur = state;
  if (!cur.movedex) {
    const [M, pd, D] = await Promise.all([loadMoves(), pokedexState(), loadDex()]);
    const learners = M.learnersIndex(pd.entries, D.dex);
    // A entrada da Pokédex de cada Pokémon do save (espécie e forma)
    const byKey = new Map(pd.entries.map(e => [`${e.id}|${e.species.form || ''}`, e]));
    const entryOf = m => byKey.get(`${m.speciesId}|${m.species.form || ''}`) || byKey.get(`${m.speciesId}|`) || null;
    const mine = M.mineIndex(cur.all, learners, entryOf);
    cur.movedex = { M, pd, dex: D.dex, learners, entryOf, minhas: ownedEntries(entryOf), rows: M.moveRows(T, cur.data.game, learners, mine), list: [] };
  }
  return cur.movedex;
}

// Dex de habilidades: o pacote só carrega quando a janela abre; usa as espécies da Pokédex e as descrições de tips.js
let abilitiesMod = null;
const loadAbilities = () => (abilitiesMod ||= dexPack([import('./abilitydex/view.js'), import('./abilitydex/pecas.jsx')]).catch(e => { abilitiesMod = null; throw e; }));

/** As habilidades do save aberto, com quem tem e a descrição de cada uma, montadas uma vez por save. */
async function abilitiesState() {
  const cur = state;
  if (!cur.abilitydex) {
    const [A, pd] = await Promise.all([loadAbilities(), pokedexState()]);
    const byKey = new Map(pd.entries.map(e => [`${e.id}|${e.species.form || ''}`, e]));
    const entryOf = m => byKey.get(`${m.speciesId}|${m.species.form || ''}`) || byKey.get(`${m.speciesId}|`) || null;
    const rows = A.abilityRows(pd.entries, cur.all, entryOf);
    const ctx = tipCtx();
    await Promise.all(rows.map(r => abilityText(r.name, ctx).then(x => { r.text = x.text; r.note = x.note; })));
    cur.abilitydex = { A, pd, entryOf, minhas: ownedEntries(entryOf), rows, list: [] };
  }
  return cur.abilitydex;
}

/** O que os detalhes de golpe e de habilidade recebem igual; `st` = movesState() ou abilitiesState(). */
function detailProps(st, row, opener, openRow) {
  const dlg = document.getElementById('detail'), nav = navOf(st.list, row), wasOpen = dlg.open;
  const go = d => { const next = nav && st.list[nav.i + d]; if (next) openRow(next, opener); };
  return {
    dlg, wire: { go, nav, wasOpen, open: () => showSheet(dlg, opener) },
    props: {
      r: row, all: state.all, entryOf: st.entryOf, minhas: st.minhas, nav, ir: go, aba: st.tab, aoMudarAba: k => { st.tab = k; scrollToTabs(dlg); },
      abrirMon: m => openDetail(m, opener), abrirEspecie: e => openSpecies(e, opener), fechar: () => dlg.close(),
    },
  };
}

/** Detalhe de uma habilidade (na janela do detalhe). */
async function openAbility(row, opener) {
  const ad = await abilitiesState(), { dlg, wire, props } = detailProps(ad, row, opener, openAbility);
  ad.A.desenharHabilidade(dlg, { ...props, free: freeAbilityMode(state.data.game) });
  wireDexDetail(dlg, wire);
}

/** Detalhe de um golpe da Golpedex (na janela do detalhe). */
async function openMove(row, opener) {
  if (!row) return;
  const md = await movesState();
  const texto = await moveText(row.id, tipCtx()).catch(() => ({ text: null }));
  const { dlg, wire, props } = detailProps(md, row, opener, openMove);
  md.M.desenharGolpe(dlg, { ...props, dex: md.dex, learners: md.learners, texto });
  wireDexDetail(dlg, wire);
}

/** Detalhe de uma espécie da Pokédex (na janela do detalhe). */
async function openSpecies(entry, opener) {
  if (!entry) return;
  const pd = await pokedexState();
  const dlg = document.getElementById('detail');
  const wasOpen = dlg.open, nav = navOf(pd.list, entry);
  const go = d => { const next = nav && pd.list[nav.i + d]; if (next) openSpecies(next, opener); };
  pd.P.desenharEspecie(dlg, {
    e: entry, T, caught: pd.caught, donos: pd.P.ownedOf(entry, state.all), nav, lados: nav ? [pd.list[nav.i - 1], pd.list[nav.i + 1]] : [],
    ranks: pd.P.statRanks(pd.entries), aba: pd.tab, nivel: pd.statLv, ir: go, abrirDoSave: m => openDetail(m, opener), fechar: () => dlg.close(),
    // A aba e o nível dos stats escolhidos valem para as próximas espécies
    aoMudar: m => { Object.assign(pd, m); if (m.tab) scrollToTabs(dlg); },
    // O outro é escolhido na lista, que pode não ser a tela de onde o detalhe foi aberto
    comparar: async () => {
      dlg.close();
      openDexArea('pokedex-win');
      await setupDexList('pokedex-win', document.getElementById('pokedex-win'));
      pd.escolherPar?.(entry);
    },
    carregarUso: slot => fillUsage(slot, entry, pd),
  });
  pd.marcar?.(entry);
  fillWild(dlg, entry, pd);
  fillDex(dlg, pd.P.speciesMon(entry)).then(() => {
    // Estágios da linha evolutiva viram botões (abrem o detalhe deles)
    for (const node of dlg.querySelectorAll('[data-evo] .evo-node[data-evo-id]:not(.here), [data-dex] .evo-node[data-evo-id]:not(.here)')) {
      if (!evoEntry(pd, node.dataset.evoId)) continue;
      node.classList.add('evo-link');
      node.setAttribute('role', 'button');
      node.tabIndex = 0;
    }
  });
  const mon = dlg.querySelector('.mon');
  const openEvo = node => { const e = evoEntry(pd, node.dataset.evoId); if (e) openSpecies(e, opener); };
  mon.addEventListener('click', e => {
    const mate = e.target.closest('[data-pdx-entry]');
    if (mate) return openSpecies(pd.entries[+mate.dataset.pdxEntry], opener);
    // Golpe da aba Golpes: abre o detalhe dele na Golpedex
    const mv = e.target.closest('[data-open-move]');
    if (mv) return movesState().then(md => openMove(md.rows.find(r => r.id === +mv.dataset.openMove), opener)).catch(err => console.error(err));
    const node = e.target.closest('.evo-link');
    if (node) openEvo(node);
  });
  mon.addEventListener('keydown', e => {
    const node = e.target.closest('.evo-link');
    if (node && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openEvo(node); }
  });
  swipeNav(mon, go);
  wireDexDetail(dlg, { go, nav, wasOpen, open: () => { if (!openSide(dlg, opener)) showSheet(dlg, opener); } });
}

/**
 * Celular: arrastar o detalhe para o lado passa para a próxima/anterior da lista (como ‹ ›). Não vale começando em algo
 * que rola para o lado (mapa, abas) nem num gesto mais vertical que horizontal.
 */
function swipeNav(el, go) {
  let x0 = null, y0 = 0;
  el.addEventListener('touchstart', e => {
    const tch = e.touches[0];
    x0 = e.touches.length === 1 && !e.target.closest('.wild-map, .bt-tabs, input, select, .mu-abs') ? tch.clientX : null;
    y0 = tch.clientY;
  }, { passive: true });
  el.addEventListener('touchend', e => {
    if (x0 == null) return;
    const tch = e.changedTouches[0];
    const dx = tch.clientX - x0, dy = tch.clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) go(dx < 0 ? 1 : -1);
  }, { passive: true });
}

// Computador: o detalhe da espécie aberto pela lista da Pokédex fica num painel à direita (sem cobrir a lista)
const SIDE_MQ = '(min-width: 1100px)';
const SIDE_W = 640, SIDE_GAP = 16;

/** Abre o detalhe como painel do lado, se cabe ao lado da lista. @returns {boolean} false = abrir como janela */
function openSide(dlg, opener) {
  const win = document.getElementById('pokedex-win');
  if (!win || !opener || !opener.closest || !opener.closest('#pdx-results') || !window.matchMedia(SIDE_MQ).matches) return false;
  const layout = () => {
    // A largura sem a barra de rolagem: no Windows ela ocupa lugar, e o painel encostava na lista
    const view = document.documentElement.clientWidth;
    const area = (win.closest('#grp-dex') || win).getBoundingClientRect(); // a da página: o painel termina onde ela termina
    const w = Math.min(SIDE_W, Math.round(view * 0.48));
    const avail = area.width - w - SIDE_GAP;
    dlg.style.setProperty('--side-w', `${w}px`);
    dlg.style.setProperty('--side-r', `${view - area.right}px`);
    (win.closest('#grp-dex') || win).style.setProperty('--pdx-avail', `${Math.max(320, avail)}px`); // as abas da Dex também
    return avail >= 360;
  };
  if (!layout()) return false;
  dlg.classList.add('side');
  win.classList.add('pdx-split');
  const onKey = e => { if (e.key === 'Escape' && dlg.open) dlg.close(); };
  const onResize = () => { if (!window.matchMedia(SIDE_MQ).matches) dlg.close(); else layout(); };
  document.addEventListener('keydown', onKey);
  window.addEventListener('resize', onResize);
  dlg.addEventListener('close', () => {
    dlg.classList.remove('side');
    win.classList.remove('pdx-split');
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('resize', onResize);
    state.pokedex?.marcar?.(null);
    if (opener.isConnected) opener.focus({ preventScroll: true });
  }, { once: true });
  dlg.show();
  return true;
}

// Uso no competitivo (estatísticas do Smogon, as mesmas do montador), num pacote à parte
let usageMod = null;
async function fillUsage(slot, entry, pd) {
  try {
    const U = await (usageMod ||= import('./pokedex/usage.js').catch(e => { usageMod = null; throw e; }));
    const idx = await U.loadSmogon(state.data.game);
    if (!slot.isConnected) return false;
    slot.innerHTML = U.usageHtml(idx, entry, T, pd.entries);
    return !!slot.innerHTML;
  } catch (e) {
    console.error(e);
    slot.innerHTML = '';
    return false;
  }
}

// Onde encontrar (Quetzal): locais da natureza e o mapa da região, num pacote à parte
let wildMod = null;
const loadWild = () => (wildMod ||= import('./pokedex/wild.js').catch(e => { wildMod = null; throw e; }));
async function fillWild(dlg, entry, pd) {
  const slot = dlg.querySelector('[data-wild]');
  if (!slot) return;
  try {
    const Wm = await loadWild();
    if (!slot.isConnected) return;
    const icons = state.data.summary && state.data.summary.badges && state.data.summary.badges.icons;
    const region = icons ? ({ 1: 'kanto', 9: 'johto', 17: 'hoenn' })[icons[0]] : null;
    const nameOf = id => (pd.entries.find(x => x.id === id) || {}).species || null;
    const caught = pd.caught && entry.nat != null ? pd.caught.has(entry.nat) : null;
    slot.innerHTML = Wm.wildHtml(entry.id, T.quetzal, { region, nameOf, caught });
    Wm.wireWild(slot);
  } catch (e) {
    console.error(e);
    slot.innerHTML = '';
  }
}

// Barra de navegação: rola até o bloco e marca o que está no meio da tela
let navObserver = null;
function setupNav(out) {
  const nav = out.querySelector('.nav');
  nav.addEventListener('click', e => {
    const b = e.target.closest('[data-go]');
    if (!b) return;
    if (b.dataset.go === 'grp-dex') { openDexArea(); return; }
    // Na Dex, a página do save volta já no bloco escolhido
    if (dexFromHash()) { dexGoTo = b.dataset.go; closeDexArea(); return; }
    document.getElementById(b.dataset.go).scrollIntoView({ block: 'start' });
  });
  if (navObserver) navObserver.disconnect();
  if (!('IntersectionObserver' in window)) return;
  navObserver = new IntersectionObserver(entries => {
    if (document.body.classList.contains('dex-mode')) return;
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      nav.querySelectorAll('[data-go]').forEach(b => b.toggleAttribute('aria-current', b.dataset.go === e.target.id));
    }
  }, { rootMargin: '-40% 0px -55% 0px' });
  out.querySelectorAll('.grp').forEach(g => navObserver.observe(g));
}

// Janelas abertas/fechadas: preferência deste aparelho
function foldOpen(id) { try { return localStorage.getItem('open-' + id) === '1'; } catch { return false; } }
function setFoldOpen(id, on) { try { if (on) localStorage.setItem('open-' + id, '1'); else localStorage.removeItem('open-' + id); } catch { /* sem armazenamento */ } }

/**
 * Monta as equipes sem IA: o pacote só carrega ao tocar no botão, e as contas rodam neste aparelho.
 * @returns {Promise<{ mod: object, results: Array }>}
 */
async function buildTeams() {
  const { data, all } = state, game = data.game;
  const mod = await import('./builder/index.js');
  // Quetzal/Unbound/SoulGold: golpes por nível da ROM (o montador conta também os golpes que cada um aprende)
  const dex = game && ROM_LEARN.includes(game.id) ? (await loadDex()).dex : null;
  // Referência competitiva (duplas dos times do Smogon): sem o pacote (offline na primeira vez), monta sem ela
  const comp = await mod.loadSmogon(game);
  // Equipes de referência do competitivo ([] se o jogo ainda não tem; null se não carregaram): o fluxo principal
  const refs = await mod.loadReferences(game);
  await new Promise(r => setTimeout(r, 30)); // deixa a tela de espera aparecer antes das contas
  // O item é só informado (o jogador dá um jeito de conseguir), então quem tem mega conta com a megapedra nos jogos com
  // a tabela de megas da ROM
  return { mod, results: mod.runBuilder(all, T, '', dex, { anyItem: MEGA_GAMES.includes(game && game.id), comp, saveGame: game, refs }) };
}

/**
 * Pede à IA (avaliar a equipe atual ou montar uma): monta o pedido e mostra o que vai ser enviado, se a pessoa não
 * desligou o aviso.
 * @returns {Promise<{ mod: object, res: object }|null>} null = a pessoa cancelou
 */
async function askAi(kind, { livre, avisar, semAviso, espera }, opener) {
  const { data, all } = state, game = data.game;
  const mod = await import('./ai/index.js');
  // Quetzal/Unbound/SoulGold: golpes por nível (os mesmos do detalhe). Na análise vão no pedido; nas duas, o app
  // confere com eles os golpes que a IA citar
  const dex = game && ROM_LEARN.includes(game.id) ? (await loadDex()).dex : null;
  const prep = mod.prepareAi(kind, { all, T, game, dex, free: livre });
  if (avisar && !(await confirmSend(mod, prep, opener, semAviso))) return null;
  espera(1);
  // Montagem: na segunda etapa a IA escreve os pontos e as dicas com as contas do app sobre a equipe escolhida
  return { mod, res: await mod.sendAi(prep, { onStep: espera }) };
}

/** Mostra a janela "o que vai ser enviado"; resolve true se a pessoa tocar em Enviar. */
function confirmSend(mod, prep, opener, semAviso) {
  const dlg = document.getElementById('ai-confirm');
  return new Promise(resolve => {
    let ok = false;
    mod.desenharConfirmacao(dlg, { prep, responder: (enviar, pular) => { ok = enviar; if (enviar && pular) semAviso(); dlg.close(); } });
    showSheet(dlg, opener);
    dlg.addEventListener('close', () => resolve(ok), { once: true });
    dlg.querySelector('[data-enviar]').focus();
  });
}

// Descrição do golpe: carrega o arquivo de textos na primeira vez que um golpe é aberto (o da época nos oficiais)
document.addEventListener('toggle', async e => {
  const det = e.target;
  if (!(det instanceof HTMLDetailsElement) || !det.open || !det.classList.contains('move')) return;
  const p = det.querySelector('.move-desc');
  if (!p || p.dataset.loaded) return;
  p.dataset.loaded = '1';
  let r;
  try { r = await moveText(+p.dataset.move, tipCtx()); } catch { delete p.dataset.loaded; return; }
  p.textContent = r.text || t('Sem descrição para este golpe.');
  if (r.note) p.insertAdjacentHTML('beforeend', `<small class="tip-note">${esc(r.note)}</small>`);
}, true);

// Nomes de golpes e habilidades com a descrição ao tocar (ui/tips.js), no jogo do save aberto
const tipCtx = () => ({ game: state && state.data.game ? state.data.game.id : null, T });
installTips(tipCtx);

/**
 * Uma janela do montador (membro da equipe, escolher equipe), na mesma do detalhe. `desenhar(dlg, { nav, lados, ir, fechar }, i)`
 * desenha o item i de `lista`; as setas e o arrastar passam para os outros.
 */
function openCard(desenhar, lista, i, opener) {
  const dlg = document.getElementById('detail'), wasOpen = dlg.open;
  const nav = lista.length > 1 ? { i, n: lista.length } : null;
  const go = d => { if (nav && lista[i + d]) openCard(desenhar, lista, i + d, opener); };
  desenhar(dlg, { nav, lados: [lista[i - 1], lista[i + 1]], ir: go, fechar: () => dlg.close() }, i);
  swipeNav(dlg.querySelector('.mon'), go);
  wireDexDetail(dlg, { go, nav, wasOpen, open: () => showSheet(dlg, opener) });
}

/** O nome aparece na barra de cima do detalhe quando o cabeçalho sai da tela. */
function stickyName(dlg) {
  const hero = dlg.querySelector('.mon-hero'), bar = dlg.querySelector('.sheet-bar');
  if (!hero || !bar || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(([e]) => bar.classList.toggle('stuck', !e.isIntersecting), { root: dlg, rootMargin: '-56px 0px 0px 0px' });
  // O título, não o cabeçalho inteiro: em detalhe curto a rolagem acaba com uma fresta do cabeçalho na tela e o nome não aparecia
  io.observe(hero.querySelector('h2') || hero);
  dlg.addEventListener('close', () => io.disconnect(), { once: true });
}

/** O detalhe de um Pokémon do save. `vizinhos` = a equipe, a caixa ou a busca de onde ele foi aberto, para ‹ e ›. */
function openDetail(m, opener, vizinhos = []) {
  const dlg = document.getElementById('detail');
  // Aberto a partir de um card do montador ou da Dex: troca o conteúdo da mesma janela (que já volta para o bloco ao fechar)
  const wasOpen = dlg.open, nav = navOf(vizinhos, m);
  const go = d => { const next = nav && vizinhos[nav.i + d]; if (next) openDetail(next, opener, vizinhos); };
  desenharDetalhe(dlg, {
    m, T, nav, lados: nav ? [vizinhos[nav.i - 1], vizinhos[nav.i + 1]] : [], ir: go,
    copiar: () => copyText(showdownTeam([m])), fechar: () => dlg.close(),
  });
  fillDex(dlg, m);
  swipeNav(dlg.querySelector('.mon'), go);
  wireDexDetail(dlg, { go, nav, wasOpen, open: () => showSheet(dlg, opener) });
}

// Linha evolutiva e golpes por nível: dados carregados na primeira vez que um detalhe é aberto
// Quetzal, Unbound e SoulGold: golpes por nível da ROM (quetzal-learn.json / unbound-learn.json /
// soulgold-learn.json) no lugar do dex.json; a evolução vem de T.quetzal / T.unbound / T.soulgold.
// No Quetzal, também os golpes por tutor e de ovo (quetzal-teach.json); no SoulGold, por TM/HM, tutor e ovo (soulgold-teach.json)
const dexCache = {}, dexLoaded = new Set();
const ROM_LEARN = ['quetzal', 'unbound', 'soulgold']; // jogos com golpes por nível da ROM (também usados pela IA)
const dexKey = () => (T.quetzal ? 'quetzal' : T.unbound ? 'unbound' : T.soulgold ? 'soulgold' : 'dex');
function loadDex() {
  const key = dexKey();
  if (!dexCache[key]) {
    const data = key === 'quetzal' ? import('./data/quetzal-learn.json') : key === 'unbound' ? import('./data/unbound-learn.json')
      : key === 'soulgold' ? import('./data/soulgold-learn.json') : import('./data/dex.json');
    // Quetzal: também os golpes por tutor (menu NOVO MOV. do jogo) e de ovo (quetzal-teach.json); SoulGold: TM/HM, tutor e ovo
    const teach = key === 'quetzal' ? import('./data/quetzal-teach.json') : key === 'soulgold' ? import('./data/soulgold-teach.json') : null;
    dexCache[key] = Promise.all([data, import('./ui/dex.js'), teach]).then(([d, ui, tc]) => ({
      dex: key === 'quetzal' ? ui.quetzalLearnDex(d.default, tc && tc.default) : key === 'unbound' ? ui.unboundLearnDex(d.default, T.unbound)
        : key === 'soulgold' ? ui.soulgoldLearnDex(d.default, T.soulgold, tc && tc.default) : d.default,
      ui,
    })).catch(e => { delete dexCache[key]; throw e; });
  }
  return dexCache[key];
}
async function fillDex(dlg, m) {
  const slot = dlg.querySelector('[data-dex]');
  if (!slot) return;
  try {
    const key = dexKey();
    // Detalhe da espécie (Pokédex): a evolução fica no Resumo (`[data-evo]`) e os golpes na aba deles
    const evoSlot = dlg.querySelector('[data-evo]');
    if (!dexLoaded.has(key)) for (const x of [slot, evoSlot]) if (x) x.innerHTML = `<p class="hint">${t('Carregando evolução e golpes…')}</p>`;
    const D = await loadDex();
    dexLoaded.add(key);
    if (!slot.isConnected) return; // o detalhe já foi trocado
    if (evoSlot) {
      evoSlot.innerHTML = D.ui.evolutionHtml(m, D.dex, T);
      slot.innerHTML = D.ui.learnsetHtml(m, D.dex, T, { link: true }) || `<p class="hint">${t('Sem lista de golpes para esta espécie.')}</p>`;
      slot.querySelector('details')?.setAttribute('open', ''); // na aba própria, a primeira lista já aberta
    } else slot.innerHTML = D.ui.evolutionHtml(m, D.dex, T) + D.ui.learnsetHtml(m, D.dex, T);
  } catch (e) {
    console.error(e);
    slot.innerHTML = '';
  }
}

// Histórico: guarda esta versão do save (só neste aparelho) e compara com a versão anterior diferente.
async function setupHistory(buffer) {
  const cur = state;
  const key = saveKey(cur.data), sig = signature(cur.data);
  const before = await listHistory(key);
  const base = before.find(e => e.signature !== sig);
  const added = await addHistory({
    saveKey: key, signature: sig, name: cur.fileName, bytes: buffer.slice(0), savedAt: Date.now(),
    saveIndex: cur.data.trainer.saveIndex, total: cur.all.length,
  });
  if (state !== cur) return; // outro save foi aberto nesse meio-tempo
  cur.history = { key, sig, list: await listHistory(key) };
  if (base) await showChanges(base);
  else if (added || before.length) montar(document.getElementById('changes-slot'), h(PrimeiraVersao)); // sem armazenamento: nada a mostrar
}

async function showChanges(base) {
  const cur = state;
  let old;
  try { old = loadSave(base.bytes, BASE, G3, ...(await extraTables(base.bytes))).data; } catch { return; }
  if (state !== cur) return; // outro save foi aberto nesse meio-tempo
  // Sempre do mais antigo para o mais novo (pelo tempo de jogo), mesmo se o save mais antigo foi aberto por último
  const { older, newer, swapped } = orderSaves(old, cur.data);
  cur.history.baseId = base.id;
  montar(document.getElementById('changes-slot'), h(Mudancas, {
    d: diffSaves(older, newer, evolutionCheck(T)), base, versoes: cur.history.list.length, trocado: swapped, abrir: openDetail, verHistorico: openHistory,
  }));
}

function openHistory(opener) {
  const dlg = document.getElementById('history'), cur = state.history, fechar = () => dlg.close();
  montar(dlg, h(Versoes, {
    lista: cur.list, atual: cur.sig, comparando: cur.baseId, fechar,
    comparar: e => { showChanges(e); fechar(); },
    apagar: async () => {
      if (!confirm(t('Apagar todas as versões guardadas deste save? A versão atual continua aberta.'))) return;
      await clearHistory(cur.key);
      cur.list = [];
      montar(document.getElementById('changes-slot'), null);
      fechar();
    },
  }));
  showSheet(dlg, opener);
}

// Pokédex: o que falta capturar (pacote carregado só ao abrir; nos jogos oficiais, também o dex.json, pelas evoluções)
let dexMissing = null;
async function openDex(opener) {
  const dlg = document.getElementById('dex');
  const official = !T.quetzal && !T.unbound && !T.soulgold;
  if (!dexMissing) {
    dexMissing = Promise.all([import('./dex/missing.js'), official ? import('./data/dex.json').then(m => m.default) : null]);
  }
  let mod, chains;
  try { [mod, chains] = await dexMissing; } catch (e) { dexMissing = null; console.error(e); return; }
  if (official && !chains) chains = (await import('./data/dex.json')).default;
  const info = mod.missingDex(state.data, T, official ? chains : null);
  const name = mod.dexNamer(T, official ? chains : null);
  const view = { gen: 0, filter: 'all', mode: 'list', region: null };
  // Por lugar (Quetzal): pacote e contas só na primeira vez que a aba é aberta
  let hunt = null;
  const huntView = () => {
    if (!hunt || !hunt.data) return null;
    const icons = state.data.summary && state.data.summary.badges && state.data.summary.badges.icons;
    const home = icons ? ({ 1: 'kanto', 9: 'johto', 17: 'hoenn' })[icons[0]] : null;
    return hunt.mod.huntHtml(hunt.data, info, T.quetzal, name, view, home);
  };
  const draw = () => {
    dlg.innerHTML = mod.dexWinHtml(info, name, state.data.game && state.data.game.id, view, view.mode === 'place' ? huntView() : null);
    dlg.querySelector('[data-close]').addEventListener('click', () => dlg.close());
  };
  const openHunt = async () => {
    if (hunt) return;
    hunt = {};
    try {
      hunt.mod = await import('./dex/hunt.js');
      hunt.data = hunt.mod.huntPlaces(info, T.quetzal);
    } catch (err) { console.error(err); hunt = null; return; }
    if (dlg.open && view.mode === 'place') { draw(); dlg.querySelector('[data-dex-mode="place"]')?.focus(); }
  };
  dlg.onclick = async e => {
    // Uma espécie que falta: os dados dela na Pokédex do jogo (por cima desta janela); por lugar, a forma exata
    const sp = e.target.closest('[data-dex-nat]');
    if (sp) {
      try {
        const pd = await pokedexState();
        const n = +sp.dataset.dexNat, id = sp.dataset.dexId ? +sp.dataset.dexId : null;
        openSpecies((id != null && pd.entries.find(x => x.id === id)) || pd.entries.find(x => x.nat === n && !x.species.form) || pd.entries.find(x => x.nat === n), sp);
      } catch (err) { console.error(err); }
      return;
    }
    // Um lugar: abre o que falta nele e destaca no mapa (o último aberto)
    const pl = e.target.closest('.hunt-place > summary');
    if (pl) {
      const det = pl.parentElement, reg = det.closest('.wild-region');
      const on = !det.open;
      reg.querySelectorAll('.hunt-place > summary').forEach(x => x.setAttribute('aria-pressed', String(on && x === pl)));
      reg.querySelectorAll('.wild-pin').forEach(p => p.classList.toggle('on', on && p.dataset.pin === det.dataset.pin));
      reg.classList.toggle('focus', on);
      return;
    }
    const f = e.target.closest('[data-dex-filter]'), g = e.target.closest('[data-dex-gen]');
    const md = e.target.closest('[data-dex-mode]'), rg = e.target.closest('[data-hunt-region]');
    let focus;
    if (f) { view.filter = f.dataset.dexFilter; view.gen = 0; focus = `[data-dex-filter="${view.filter}"]`; }
    else if (g) { view.gen = +g.dataset.dexGen; focus = `[data-dex-gen="${view.gen}"]`; }
    else if (md) { view.mode = md.dataset.dexMode; focus = `[data-dex-mode="${view.mode}"]`; if (view.mode === 'place') openHunt(); }
    else if (rg) { view.region = rg.dataset.huntRegion; focus = `[data-hunt-region="${view.region}"]`; }
    else return;
    draw();
    dlg.querySelector(focus)?.focus();
  };
  draw();
  const scroll = window.scrollY;
  dlg.addEventListener('close', () => {
    opener.focus({ preventScroll: true });
    if (window.scrollY !== scroll) window.scrollTo(0, scroll);
  }, { once: true });
  dlg.showModal();
}

// Imagem da equipe: gerada no aparelho; Compartilhar (Android) ou Baixar
async function openTeamImage(opener, opts = {}) {
  const dlg = document.getElementById('image');
  dlg.innerHTML = `<button class="btn btn-ghost btn-icon close" type="button" data-close aria-label="${t('Fechar')}">✕</button>
    <h2 class="pixel" id="image-title">${t('Imagem da equipe')}</h2><p class="hint">${t('Gerando a imagem…')}</p>`;
  dlg.querySelector('[data-close]').addEventListener('click', () => dlg.close());
  const scroll = window.scrollY;
  let url = '';
  dlg.addEventListener('close', () => {
    if (url) URL.revokeObjectURL(url);
    opener.focus({ preventScroll: true });
    if (window.scrollY !== scroll) window.scrollTo(0, scroll);
  }, { once: true });
  dlg.showModal();
  try {
    const { teamImage } = await import('./ui/team-image.js');
    const blob = await teamImage(state.data, opts);
    if (!dlg.open) return;
    url = URL.createObjectURL(blob);
    const name = fileBase(state.data) + '-equipe.png';
    const file = new File([blob], name, { type: 'image/png' });
    const canShare = !!(navigator.canShare && navigator.canShare({ files: [file] }));
    dlg.querySelector('.hint').outerHTML = `<img class="team-img" src="${url}" alt="${esc(t('Imagem da equipe'))}">
      <div class="export-btns">
        ${canShare ? `<button class="btn" type="button" data-share>${t('Compartilhar')}</button>` : ''}
        <button class="btn${canShare ? ' btn-ghost' : ''}" type="button" data-save>${t('Baixar imagem')}</button>
      </div>`;
    dlg.querySelector('[data-save]').addEventListener('click', () => downloadBlob(name, blob));
    const share = dlg.querySelector('[data-share]');
    if (share) share.addEventListener('click', () => navigator.share({ files: [file], title: t('Imagem da equipe') }).catch(() => {}));
  } catch (e) {
    console.error(e);
    const hint = dlg.querySelector('.hint');
    if (hint) hint.textContent = t('Não consegui gerar a imagem.');
  }
}

// Equipes salvas (só neste aparelho, por save): o pacote da janela só carrega quando há equipe ou ao salvar
let teamsMod = null;
const loadTeams = () => (teamsMod ||= import('./teams/Equipes.jsx').catch(e => { teamsMod = null; throw e; }));

async function refreshTeams() {
  const cur = state;
  if (!cur.persist) return;
  const list = await listTeams(cur.key);
  if (state !== cur) return;
  const slot = document.getElementById('teams-slot');
  if (!list.length) { cur.teams = null; montar(slot, null); return; }
  const V = await loadTeams();
  if (state !== cur) return;
  const evolves = evolutionCheck(T);
  const membros = list.map(team => V.locateTeam(team, cur.data, evolves));
  V.desenharEquipes(slot, {
    equipes: list, membros, T, aberta: cur.openTeam ?? null, abrir: openDetail,
    aoAbrir: (id, on) => { if (on) cur.openTeam = id; else if (cur.openTeam === id) cur.openTeam = null; },
    copiar: xs => copyText(V.teamShowdown(xs)), verImagem: (b, mons, title) => openTeamImage(b, { mons, title }),
    renomear: async team => {
      const name = V.cleanName(prompt(t('Nome da equipe'), team.name) ?? '');
      if (!name || name === team.name) return;
      await putTeam({ ...team, name });
      await refreshTeams();
    },
    apagar: async team => {
      if (!confirm(t('Apagar a equipe "{name}"? Os Pokémon continuam no save.', { name: team.name }))) return;
      await deleteTeam(team.id);
      await refreshTeams();
    },
  });
}

/** Salva a equipe e devolve a frase que aparece perto do botão. */
async function saveTeam(mons, name, source) {
  const cur = state;
  try {
    const V = await loadTeams();
    const team = V.newTeam(mons, { saveKey: cur.key, name, source });
    const list = await listTeams(cur.key);
    if (list.some(x => V.teamSig(x) === V.teamSig(team))) return t('Essa equipe já está em "Equipes salvas", na página do save.');
    if (list.length >= V.TEAM_MAX) return t('Limite de {n} equipes por save: apague uma em "Equipes salvas", na página do save.', { n: V.TEAM_MAX });
    const id = await addTeam(team);
    if (id == null) return t('Não consegui salvar neste navegador.');
    if (state === cur) { cur.openTeam = id; await refreshTeams(); }
    return t('Pronto: a equipe está em "Equipes salvas", na página do save.');
  } catch (e) {
    console.error(e);
    return t('Não consegui salvar neste navegador.');
  }
}

/** Gera o arquivo e devolve a frase de aviso. */
function exportAs(kind) {
  const { data } = state;
  const base = fileBase(data);
  if (kind === 'csv') download(base + '.csv', toCSV(data), 'text/csv');
  else if (kind === 'txt') download(base + '-showdown.txt', toShowdown(data), 'text/plain');
  else download(base + '.json', toJSON(data, { exportedAt: new Date().toISOString(), sourceFile: state.fileName }), 'application/json');
  return t('Arquivo gerado. Confira a pasta de downloads.');
}
