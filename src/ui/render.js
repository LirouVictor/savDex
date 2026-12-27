// O que ainda é desenhado em texto (HTML em string): a janela Montar equipe e os pedaços que as telas em texto dividem.

import { spriteSrc } from './sprites.js';
import { t } from '../i18n.js';
import { freeAbilityMode } from '../ai/free.js';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function typeChips(types) {
  if (!types.length) return '';
  return `<div class="types">${types.map(t => `<span class="type t-${esc(t)}">${esc(t)}</span>`).join('')}</div>`;
}

/** Ícone de gênero em pixel art (símbolos #male/#female no index.html). */
function genderIcon(g) {
  if (!g || !g.symbol) return '';
  const f = g.symbol === '♀';
  return ` <svg class="gender ${f ? 'f' : 'm'}" viewBox="0 0 12 12" width="12" height="12" role="img" aria-label="${esc(t(g.name))}" shape-rendering="crispEdges"><title>${esc(t(g.name))}</title><use href="#${f ? 'female' : 'male'}"/></svg>`;
}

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

/** Barra de HP só quando o Pokémon está ferido (verde, amarela abaixo da metade, vermelha abaixo de 1/5). */
function hpBar(m) {
  const max = m.stats && m.stats.hp;
  if (!max || m.hp == null || m.hp >= max) return '';
  const r = Math.max(0, m.hp) / max;
  return `<span class="ptile-hp${r < 0.2 ? ' low' : r < 0.5 ? ' mid' : ''}" title="${esc(t('HP atual / máximo'))}: ${m.hp}/${max}"><i style="width:${Math.round(r * 100)}%"></i></span>`;
}

/** O que o leitor de tela diz de um Pokémon do save. */
export function monLabel(m) {
  const sp = m.species, hurt = m.stats && m.hp != null && m.hp < m.stats.hp ? `, HP ${m.hp}/${m.stats.hp}` : '';
  return `${m.hasNickname ? m.nickname + ' (' + sp.name + ')' : sp.name}${m.shiny ? ', shiny' : ''}${m.level ? ', ' + t('nível {n}', { n: m.level }) : ''}${sp.types.length ? ', ' + sp.types.join('/') : ''}${hurt}`;
}

/** Bloco de Pokémon das equipes da IA, ainda em texto (na página do save é `CartaoDaEquipe`, em src/save/pecas.jsx). */
export function monTile(m, attrs = '') {
  const sp = m.species;
  const tc = sp.types[0] ? ` t-${esc(sp.types[0])}` : '';
  const next = m.shiny && sp.spriteId ? ` data-next="${esc(spriteSrc(sp))}"` : '';
  return `<button class="ptile${tc}" type="button" ${attrs} aria-label="${esc(monLabel(m))}">
    <img data-sprite="1"${next} src="${esc(spriteSrc(sp, m.shiny))}" width="96" height="96" alt="" decoding="async" loading="lazy" crossorigin="anonymous">
    <span class="ptile-marks">${m.shiny ? '<span class="shiny" aria-hidden="true">★</span>' : ''}${genderIcon(m.gender)}</span>
    <span class="ptile-name${(m.hasNickname ? m.nickname : sp.name).length > 10 ? ' ptile-long' : ''}">${monShort(m)}</span>
    ${m.level ? `<span class="ptile-lv">${t('Nv.')} ${m.level}</span>` : ''}
    ${sp.types.length ? `<span class="ptile-types" aria-hidden="true">${sp.types.map(ty => `<i class="t-${esc(ty)}" title="${esc(ty)}">${TYPE_ABBR[ty] || esc(ty.slice(0, 3))}</i>`).join('')}</span>` : ''}
    ${hpBar(m)}
  </button>`;
}

export const typeChip = t => `<span class="type t-${esc(t)}">${esc(t)}</span>`;
export const monShort = m => esc(m.hasNickname ? m.nickname : m.species.name);

// Jogos com a tabela de megas da ROM (o montador conta com as megapedras que o Pokémon ainda não segura)
export const MEGA_GAMES = ['quetzal', 'unbound', 'soulgold'];

/** Caixa de marcar no estilo do app: o nome da opção e, embaixo, o que ela faz. */
export function check(id, label, desc = '', on = false) {
  return `<label class="ai-skip"><input type="checkbox" id="${id}"${on ? ' checked' : ''}><span class="chk-text"><b>${label}</b>${desc ? `<small>${desc}</small>` : ''}</span></label>`;
}

/**
 * Montar equipe, numa janela só: o app monta sozinho (sem IA; o pacote só carrega ao tocar no botão) e, no fim, a
 * parte opcional com IA (a chave é do usuário e fica só neste aparelho): comentar a equipe que o app montou, avaliar
 * a equipe atual ou montar do jeito da IA. Fechada até o usuário abrir; os textos
 * que dependem do serviço (link da chave, aviso de privacidade…) são preenchidos em app.js.
 */
export function builderWin(d, providers = []) {
  const noParty = !(d && d.party && d.party.length);
  const free = freeAbilityMode(d && d.game);
  const opts = providers.map(p => `<option value="${esc(p.id)}">${esc(p.label)}</option>`).join('');
  return `<details class="win win-fold tool-win" id="builder-win">
    <summary class="win-title"><h2 id="builder-h">${t('Montar equipe')}</h2><small>${t('app + IA')}</small></summary>
    <p class="ai-intro">${t('Parte de equipes do competitivo (Smogon) e troca os Pokémon que faltam pelos seus (equipe e PC). Sem chave e sem cota.')}</p>
    <div class="export-btns ai-actions ai-actions-one"><button class="btn" type="button" id="builder-run">${t('Montar equipes')}</button></div>
    <div id="builder-out" class="ai-out" aria-live="polite"></div>
    <details class="fold ai-fold" id="ai-win">
      <summary>${t('Com IA (opcional)')} <small id="ai-svc">${t('IA')}</small></summary>
      <p class="ai-intro">${t('Com a sua chave grátis, a IA comenta a equipe que o app montou (botão no resultado), avalia a sua equipe atual ou monta uma do jeito dela.')}</p>
      <div class="ai-form ai-provider">
        <label class="ai-label" for="ai-provider">${t('Serviço de IA')}</label>
        <select id="ai-provider" class="ai-input">${opts}</select>
      </div>
      <div id="ai-setup" class="hidden">
        <p class="ai-intro">${t('Para usar, crie uma chave grátis:')}</p>
        <ol class="ai-steps">
          <li>${t('Abra')} <a id="ai-key-link" href="#" target="_blank" rel="noopener"></a> ${t('e')} <span id="ai-key-steps"></span>.</li>
          <li>${t('Copie a chave e cole abaixo.')}</li>
        </ol>
        <div class="ai-form">
          <label class="sr" for="ai-key">${t('Chave')}</label>
          <input id="ai-key" type="password" autocomplete="off" spellcheck="false">
          <button class="btn" type="button" id="ai-save">${t('Salvar chave')}</button>
        </div>
        <p class="hint">${t('A chave fica guardada só neste aparelho.')}</p>
      </div>
      <div id="ai-main" class="hidden">
        ${free ? check('ai-free', t('Modo livre'), free === 'patch'
    ? t('Considera trocar a habilidade (Ability Capsule e Ability Patch).')
    : t('Considera trocar entre a 1ª e a 2ª habilidade (Ability Capsule).')) : ''}
        <div class="export-btns ai-actions">
          <button class="btn" type="button" data-ai="analyze"${noParty ? ' disabled' : ''}>${t('Analisar minha equipe')}</button>
          <button class="btn" type="button" data-ai="build">${t('Montar com IA')}</button>
        </div>
        <p class="hint" id="ai-privacy"></p>
        <details class="ai-settings fold">
          <summary>${t('Configurações da IA')}</summary>
          <div class="ai-form">
            <label class="ai-label" for="ai-model">${t('Modelo')}</label>
            <input id="ai-model" class="ai-input" type="text" autocomplete="off" spellcheck="false" list="ai-models" placeholder="${t('automático')}">
            <button class="btn btn-ghost btn-small" type="button" id="ai-model-save">${t('Salvar modelo')}</button>
            <datalist id="ai-models"></datalist>
          </div>
          ${check('ai-ask', t('Mostrar o que vai ser enviado antes de enviar'), '', true)}
          <button class="btn btn-ghost btn-small" type="button" id="ai-list">${t('Ver modelos da chave')}</button>
          <p class="hint" id="ai-models-out" role="status"></p>
          <button class="btn btn-ghost btn-small" type="button" id="ai-forget">${t('Apagar chave deste aparelho')}</button>
        </details>
      </div>
      <div id="ai-out" class="ai-out" aria-live="polite"></div>
    </details>
  </details>`;
}
