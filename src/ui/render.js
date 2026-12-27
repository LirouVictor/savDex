// O que ainda é desenhado em texto (HTML em string): os pedaços que as telas em texto dividem.

import { t } from '../i18n.js';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const CATEGORY = ['Físico', 'Especial', 'Status'];

/** Nome de golpe ou habilidade que mostra a descrição ao tocar (ui/tips.js). kind 'm' (id ou nome) ou 'a' (nome). */
export const tipBtn = (kind, key, label) =>
  `<button type="button" class="tip-btn" data-tip="${kind}:${esc(key)}" aria-expanded="false">${label}</button>`;
/** Botão ⓘ ao lado de um título: a explicação do bloco aparece no mesmo balão dos golpes (ui/tips.js), em vez de um
 * parágrafo sempre à vista. */
export const infoBtn = (title, text) =>
  `<button type="button" class="tip-btn info-btn" data-tip="i:${esc(title)}" data-info="${esc(text)}" aria-expanded="false" aria-label="${esc(t('Sobre: {s}', { s: title }))}">i</button>`;
export const categoryName = c => (c !== null && c !== undefined ? t(CATEGORY[c]) : '');

// Tipos abreviados como nas telas dos jogos (cabem dois no cartão da equipe)
export const TYPE_ABBR = { normal: 'NOR', fighting: 'FIG', flying: 'FLY', poison: 'POI', ground: 'GRO', rock: 'ROC', bug: 'BUG', ghost: 'GHO',
  steel: 'STE', fire: 'FIR', water: 'WAT', grass: 'GRA', electric: 'ELE', psychic: 'PSY', ice: 'ICE', dragon: 'DRA', dark: 'DAR', fairy: 'FAI', stellar: 'STL' };

/** O que o leitor de tela diz de um Pokémon do save. */
export function monLabel(m) {
  const sp = m.species, hurt = m.stats && m.hp != null && m.hp < m.stats.hp ? `, HP ${m.hp}/${m.stats.hp}` : '';
  return `${m.hasNickname ? m.nickname + ' (' + sp.name + ')' : sp.name}${m.shiny ? ', shiny' : ''}${m.level ? ', ' + t('nível {n}', { n: m.level }) : ''}${sp.types.length ? ', ' + sp.types.join('/') : ''}${hurt}`;
}

export const typeChip = t => `<span class="type t-${esc(t)}">${esc(t)}</span>`;

// Jogos com a tabela de megas da ROM (o montador conta com as megapedras que o Pokémon ainda não segura)
export const MEGA_GAMES = ['quetzal', 'unbound', 'soulgold'];
