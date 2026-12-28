// Pedaços que várias telas dividem e que não são peças: escape dos textos do rodapé (src/pages/content.js), tipos abreviados
// e o que o leitor de tela diz de um Pokémon.

import { t } from '../i18n.js';
import { HACKS } from '../parser/expansion.js';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Tipos abreviados como nas telas dos jogos (cabem dois no cartão da equipe)
export const TYPE_ABBR = { normal: 'NOR', fighting: 'FIG', flying: 'FLY', poison: 'POI', ground: 'GRO', rock: 'ROC', bug: 'BUG', ghost: 'GHO',
  steel: 'STE', fire: 'FIR', water: 'WAT', grass: 'GRA', electric: 'ELE', psychic: 'PSY', ice: 'ICE', dragon: 'DRA', dark: 'DAR', fairy: 'FAI', stellar: 'STL' };

/** O que o leitor de tela diz de um Pokémon do save. */
export function monLabel(m) {
  const sp = m.species, hurt = m.stats && m.hp != null && m.hp < m.stats.hp ? `, HP ${m.hp}/${m.stats.hp}` : '';
  return `${m.hasNickname ? m.nickname + ' (' + sp.name + ')' : sp.name}${m.shiny ? ', shiny' : ''}${m.level ? ', ' + t('nível {n}', { n: m.level }) : ''}${sp.types.length ? ', ' + sp.types.join('/') : ''}${hurt}`;
}

// Jogos com a tabela de megas da ROM (o montador conta com as megapedras que o Pokémon ainda não segura)
export const MEGA_GAMES = HACKS;
