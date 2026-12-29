// Descrição de golpes e habilidades ao tocar no nome, em qualquer tela (detalhe, Pokédex, montador...).
// Os textos ficam em pacotes à parte, carregados só no primeiro toque:
//   - Quetzal: em português, o texto da tradução dele (move-text-pt.json, ability-text-pt.json, lidos da ROM PT-BR:
//     npm run texts-pt); em inglês, o do pokeemerald-expansion (move-text.json, ability-text.json), a base da hack; em espanhol, que
//     nenhum dos dois tem, o do Showdown, com a nota de que a hack pode ter mudado o efeito;
//   - os outros: o do Pokémon Showdown na geração do jogo (data/textos/, o mesmo da Dex geral). Nas hacks a nota avisa que
//     o jogo pode ter mudado o efeito. As habilidades próprias dos hacks do expansion vêm da ROM (<jogo>-ability-text.json);
//   - o que o Showdown não descreve cai no texto do Quetzal ou do expansion, com a nota.
// Os nomes continuam em inglês nos textos; em espanhol, são trocados ao desenhar (src/pecas/nomes-na-tela.js).
// Um elemento vira gatilho com data-tip="m:<id ou nome do golpe>" ou data-tip="a:<nome da habilidade>".

import { t, getLang } from '../i18n.js';
import { moveInfo } from '../parser/describe.js';
import { HACKS } from '../parser/expansion.js';
import { EXPANSION_PACKS } from '../data/expansion-pacotes.js';
import { h } from 'preact';
import { Balao } from '../pecas/Balao.jsx';
import { montar } from '../pecas/montar.js';

// O Unbound segue as regras da geração 8, a mesma das estatísticas dele (FORMATS em src/builder/smogon.js)
const GERACAO = { emerald: 3, rs: 3, frlg: 3, dp: 4, pt: 4, hgss: 4, bw: 5, b2w2: 5, unbound: 8 }; // os hacks do expansion seguem a 9, o padrão
const SEM_TEXTO = HACKS.filter(h => h !== 'quetzal'); // hacks sem texto próprio dos golpes
const podeTerMudado = game => HACKS.includes(game); // o expansion, sim, é a base do Quetzal
/** O Quetzal tem texto próprio, menos em espanhol. */
const usaShowdown = game => game !== 'quetzal' || getLang() === 'es';
export const normName = s => String(s || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');

const cache = new Map();
const load = (key, imp) => {
  if (!cache.has(key)) cache.set(key, imp().then(m => m.default).catch(e => { cache.delete(key); throw e; }));
  return cache.get(key);
};
const moveTexts = () => load('moves', () => import('../data/move-text.json'));
const abilityTexts = () => load('abilities', () => import('../data/ability-text.json'));
const romAbilities = game => load(`rom-${game}`, EXPANSION_PACKS[game].abilities);
const movePt = () => load('moves-pt', () => import('../data/move-text-pt.json'));
const abilityPt = () => load('abilities-pt', () => import('../data/ability-text-pt.json'));
/** Último golpe da tradução que tem o mesmo ID no app (o 848 do Quetzal é o Nihil Light, próprio dele). */
const PT_SAME_ID = 847;
const showdown = { pt: { 3: () => import('../data/textos/pt-3.json'), 4: () => import('../data/textos/pt-4.json'), 5: () => import('../data/textos/pt-5.json'), 8: () => import('../data/textos/pt-8.json'), 9: () => import('../data/textos/pt-9.json') },
  en: { 3: () => import('../data/textos/en-3.json'), 4: () => import('../data/textos/en-4.json'), 5: () => import('../data/textos/en-5.json'), 8: () => import('../data/textos/en-8.json'), 9: () => import('../data/textos/en-9.json') },
  es: { 3: () => import('../data/textos/es-3.json'), 4: () => import('../data/textos/es-4.json'), 5: () => import('../data/textos/es-5.json'), 8: () => import('../data/textos/es-8.json'), 9: () => import('../data/textos/es-9.json') } };
/** O texto do Showdown na geração do jogo, ou undefined. A tabela de cada geração só tem o que é diferente da 9. */
async function doShowdown(tipo, nome, game) {
  const g = GERACAO[game] || 9, lang = getLang(), de = x => load(`${lang}-${x}`, showdown[lang][x]), k = normName(nome);
  return (g === 9 ? undefined : (await de(g))[tipo][k]) ?? (await de(9))[tipo][k];
}

// Nome do golpe → ID do app (o montador e as estatísticas de uso só têm o nome)
let byName = null, byNameT = null;
function moveIdByName(name, T) {
  if (byNameT !== T) {
    byName = new Map();
    T.moves.forEach((row, id) => { if (row) byName.set(normName(row[0]), id); });
    if (T.quetzal) for (const [id, n] of Object.entries(T.quetzal.moveNames || {})) byName.set(normName(n), +id);
    byNameT = T;
  }
  return byName.get(normName(name)) ?? null;
}

/** Descrição de um golpe no jogo do save: { text, note } (text null = sem descrição). */
export async function moveText(id, { game, T }) {
  if (usaShowdown(game)) {
    const nome = (id > 0 && game !== 'quetzal' && T.moves[id]?.[0]) || moveInfo(id, T).name, text = nome && await doShowdown('golpes', nome, game);
    if (text) return { text, note: podeTerMudado(game) ? t('Texto do Pokémon Showdown; este jogo pode ter mudado o golpe.') : null };
  }
  if (getLang() === 'pt' && id > 0 && (id <= PT_SAME_ID || (game === 'quetzal' && T && T.quetzal))) {
    const text = (await movePt())[id];
    if (text) return { text, note: game === 'quetzal' ? null : t('Texto do Pokémon Quetzal; neste jogo o golpe pode ser diferente.') };
  }
  const text = id > 0 && (game !== 'quetzal' || id <= PT_SAME_ID) ? (await moveTexts())[id] || null : null;
  return { text, note: text && SEM_TEXTO.includes(game) ? t('Texto do pokeemerald-expansion; este jogo pode ter mudado o golpe.') : null };
}

/** Descrição de uma habilidade no jogo do save: { text, note, curto } (`curto` = a frase das listas). */
export async function abilityText(name, { game }) {
  const k = normName(name), em = getLang();
  const propria = EXPANSION_PACKS[game] ? (await romAbilities(game))[k] : null;
  if (propria && em === 'en') return { text: propria, note: null, curto: propria };
  if (usaShowdown(game)) {
    const x = await doShowdown('habilidades', name, game);
    if (x) {
      const [text, curto] = Array.isArray(x) ? x : [x, x];
      return { text, note: podeTerMudado(game) ? t('Texto do Pokémon Showdown; este jogo pode ter mudado a habilidade.') : null, curto };
    }
  }
  const pt = em === 'pt' ? (await abilityPt())[k] : null;
  if (pt) return { text: pt, note: game === 'quetzal' ? null : t('Texto do Pokémon Quetzal; neste jogo a habilidade pode ser diferente.'), curto: pt };
  if (propria) return { text: propria, note: null, curto: propria };
  const text = (await abilityTexts())[k] || null;
  return { text, note: text && SEM_TEXTO.includes(game) ? t('Texto do pokeemerald-expansion; este jogo pode ter mudado a habilidade.') : null, curto: text };
}

const CATEGORY = ['Físico', 'Especial', 'Status'];

let tip = null, anchor = null, closedOn = null;

function ensureTip() {
  if (tip) return tip;
  tip = document.createElement('div');
  tip.id = 'tip';
  tip.className = 'tip';
  tip.setAttribute('popover', 'auto');
  tip.setAttribute('role', 'dialog');
  document.body.append(tip);
  tip.addEventListener('toggle', e => {
    if (e.newState === 'closed') { if (anchor) anchor.setAttribute('aria-expanded', 'false'); anchor = null; }
  });
  return tip;
}

// O balão fica embaixo do nome (ou em cima, sem espaço), dentro da tela
function place(el) {
  const r = el.getBoundingClientRect();
  const w = Math.min(320, window.innerWidth - 16);
  tip.style.width = `${w}px`;
  tip.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - w - 8))}px`;
  tip.style.top = '0px';
  const h = tip.offsetHeight;
  const below = r.bottom + 6, above = r.top - h - 6;
  tip.style.top = `${below + h <= window.innerHeight - 8 || above < 8 ? below : above}px`;
}

async function show(el, ctx) {
  ensureTip();
  const [kind, ...rest] = el.dataset.tip.split(':');
  const key = rest.join(':');
  let title = key, meta = '', type = null, res;
  if (kind === 'm') {
    const id = /^-?\d+$/.test(key) ? +key : moveIdByName(key, ctx.T);
    const info = id !== null && id !== 0 ? moveInfo(id, ctx.T) : null;
    if (info) {
      title = info.name;
      type = info.type;
      meta = [info.category !== null && info.category !== undefined ? t(CATEGORY[info.category]) : '',
        info.power ? `${t('Poder')} ${info.power}` : '', info.accuracy ? `${t('Precisão')} ${info.accuracy}%` : ''].filter(Boolean).join(' · ');
    }
    res = id !== null ? moveText(id, ctx) : Promise.resolve({ text: null });
  } else if (kind === 'i') {
    // Explicação de um bloco (Info em pecas/Dica.jsx): o texto vem pronto no próprio botão
    res = Promise.resolve({ text: el.dataset.info || null });
  } else {
    res = abilityText(key, ctx);
  }
  anchor = el;
  el.setAttribute('aria-expanded', 'true');
  montar(tip, h(Balao, { titulo: title, tipo: type, meta, texto: '…' }));
  if (!tip.matches(':popover-open')) tip.showPopover();
  place(el);
  let r;
  try { r = await res; } catch { r = { text: null, offline: true }; }
  if (anchor !== el) return;
  const none = r.offline ? t('Não deu para carregar a descrição (sem conexão?).')
    : kind === 'm' ? t('Sem descrição para este golpe.') : t('Sem descrição para esta habilidade.');
  montar(tip, h(Balao, { titulo: title, tipo: type, meta, texto: r.text || none, nota: r.note }));
  place(el);
}

/** Liga os gatilhos da página inteira. `ctx()` devolve { game, T } do save aberto. */
export function installTips(ctx) {
  // O toque fora fecha o balão (popover "auto") antes do clique: tocar de novo no mesmo nome só fecha
  document.addEventListener('pointerdown', e => {
    const el = e.target.closest && e.target.closest('[data-tip]');
    closedOn = el && el === anchor ? el : null;
  }, true);
  document.addEventListener('click', e => {
    const el = e.target.closest && e.target.closest('[data-tip]');
    if (!el) return;
    e.preventDefault();
    e.stopPropagation();
    if (closedOn === el || (anchor === el && tip && tip.matches(':popover-open'))) {
      closedOn = null;
      if (tip.matches(':popover-open')) tip.hidePopover();
      return;
    }
    show(el, ctx()).catch(err => console.error(err));
  }, true);
  window.addEventListener('resize', () => { if (anchor && tip.matches(':popover-open')) place(anchor); });
  // Ao rolar, o balão acompanha o nome; some quando o nome sai da tela
  document.addEventListener('scroll', () => {
    if (!anchor || !tip || !tip.matches(':popover-open')) return;
    const r = anchor.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) tip.hidePopover(); else place(anchor);
  }, true);
}
