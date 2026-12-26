// Templates HTML da interface. Strings simples, sem framework.

import { spriteSrc, iconSrc, spriteUrl, badgeUrl } from './sprites.js';
import { SHOWDOWN_ORDER, STAT_LABEL, formName } from '../export.js';
import { analyzeTeam, defenseWithAbility, abilityChangesDefense } from '../analysis.js';
import { t, num, getLang } from '../i18n.js';
import { freeAbilityMode } from '../ai/free.js';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad5 = n => String(n).padStart(5, '0');
const PROBABLE = 'provável';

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

function badge(conf) {
  if (conf === PROBABLE) return ` <span class="badge" title="${t('Identificação provável, ainda não confirmada')}">${t('provável')}</span>`;
  if (conf === 'desconhecido') return ` <span class="badge" title="${t('ID ainda não mapeado')}">?</span>`;
  return '';
}

function speciesLabel(sp) {
  return esc(sp.name) + (sp.form ? ` <span class="form">(${esc(sp.form === '?' ? t('forma ?') : formName(sp.form))})</span>` : '');
}

function portrait(m, size = 96) {
  const sp = m.species;
  const tc = sp.types[0] ? ` t-${esc(sp.types[0])}` : '';
  // Sprite shiny com o normal como alternativa, se a versão shiny não existir
  const next = m.shiny && sp.spriteId ? ` data-next="${esc(spriteSrc(sp))}"` : '';
  return `<div class="portrait${tc}"><img data-sprite="1" data-fit${next} src="${esc(spriteSrc(sp, m.shiny))}" width="${size}" height="${size}" alt="" decoding="async" loading="lazy" crossorigin="anonymous"></div>`;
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

function movesList(moves) {
  if (!moves.length) return `<p class="hint">${t('Sem golpes.')}</p>`;
  return `<ul class="moves">${moves.map(mv => {
    const power = mv.power ? mv.power : '—';
    const acc = mv.accuracy ? mv.accuracy + '%' : '—';
    const cat = categoryName(mv.category) || '—';
    // Poder, precisão e PP em colunas com rótulo (alinhadas entre os golpes); tocar mostra a descrição
    const val = (k, v) => `<span class="mv-n"><small>${k}</small>${v}</span>`;
    return `<li><details class="move t-${esc(mv.type || 'none')}">
      <summary><span class="mv-name">${esc(mv.name)}</span>
        <span class="mt">${esc(mv.type || '—')} · ${esc(cat)}</span>
        <span class="mv-nums">${val(t('Poder'), power)}${val(t('Precisão'), acc)}${val('PP', mv.pp ?? '—')}</span></summary>
      <div class="move-info"><p class="move-desc" data-move="${mv.id}"></p></div>
    </details></li>`;
  }).join('')}</ul>`;
}

/** Tabela de stats com colunas fixas: rótulo, [valor], barra, IV, EV. */
function statRows(m, { withStats }) {
  const max = withStats ? Math.max(...SHOWDOWN_ORDER.map(k => m.stats[k]), 1) : 31;
  const nat = m.nature;
  const rows = SHOWDOWN_ORDER.map(k => {
    const cls = nat && nat.plus === k ? 'plus' : nat && nat.minus === k ? 'minus' : '';
    const mark = cls === 'plus' ? '+' : cls === 'minus' ? '−' : '';
    const iv = m.ivs[k];
    const value = withStats ? m.stats[k] : iv;
    // HP atual só quando o Pokémon está ferido (HP cheio repetiria o máximo)
    const hurt = withStats && k === 'hp' && m.hp != null && m.hp < m.stats.hp;
    const num = hurt ? `<span title="${esc(t('HP atual / máximo'))}">${m.hp}<small>/${m.stats.hp}</small></span>` : withStats ? m.stats[k] : '';
    return `<tr>
      <th class="${cls}" scope="row">${STAT_LABEL[k]}${mark}</th>
      ${withStats ? `<td class="num${hurt ? ' hurt' : ''}">${num}</td>` : ''}
      <td><div class="bar"><i style="width:${Math.round(value / max * 100)}%;--h:${Math.round(Math.min(1, value / max) * 120)}"></i></div></td>
      <td class="iv${iv === 31 ? ' max' : ''}">${iv}</td>
      <td class="ev">${m.evs[k]}</td>
    </tr>`;
  }).join('');
  const head = `<thead><tr><td></td>${withStats ? '<td></td>' : ''}<td></td><th scope="col" class="iv">IV</th><th scope="col" class="ev">EV</th></tr></thead>`;
  const caption = t(!withStats ? 'Barras = IV (0–31). Stats não calculados (espécie sem stats base conhecidos).'
    : 'Barras relativas ao maior stat deste Pokémon.');
  return `<table class="stats"><caption>${caption}</caption>${head}<tbody>${rows}</tbody></table>`;
}

const ivEvTable = m => statRows(m, { withStats: false });
const statsTable = m => statRows(m, { withStats: true });

export function monHeader(m, headingTag = 'h3', idAttr = '') {
  const sp = m.species;
  const title = m.hasNickname ? esc(m.nickname) : speciesLabel(sp);
  const sub = [
    m.hasNickname ? speciesLabel(sp) : null,
    `#${m.dexNo ?? m.speciesId}`,
  ].filter(Boolean).join(' · ');
  return `<div class="mon-head">
    ${portrait(m)}
    <div>
      <${headingTag} class="mon-name"${idAttr}>${title}${genderIcon(m.gender)}${m.shiny ? ' <span class="shiny" title="Shiny">★<span class="sr"> shiny</span></span>' : ''}${badge(sp.confidence)}</${headingTag}>
      <div class="mon-sub">${sub}${m.level ? ` · <span class="lv"${m.levelFromExp ? ` title="${t('Calculado pela experiência')}"` : ''}>${t('Nv.')} ${m.level}</span>` : ''}</div>
      ${typeChips(sp.types)}
    </div>
  </div>`;
}

export function trainerWin(d, fileName) {
  const tr = d.trainer;
  // Números de consulta numa linha discreta; o destaque fica para o nome, o jogo e o resumo
  const kv = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
  const game = d.game ? d.game.name : '';
  return `<section class="win trainer" aria-labelledby="trainer-h">
    <h2 class="sr" id="trainer-h">${t('Treinador')}</h2>
    <div class="tr-head">
    <div><p class="trainer-name pixel">${esc(tr.name || '—')}</p>
    ${game ? `<p class="game-chip"><span class="sr">${t('Jogo')}: </span><b>${esc(game)}</b></p>` : ''}
    <small class="file" title="${esc(fileName)}">${esc(fileName)}</small></div>
    <dl class="kv">
      ${kv('ID', pad5(tr.tid))}${kv('SID', pad5(tr.sid))}${tr.saveIndex != null ? kv(t('Save nº'), tr.saveIndex) : ''}
    </dl></div>
    ${summaryHtml(d.summary)}
  </section>`;
}

/** Resumo do save (só os campos lidos neste jogo): blocos de tempo, dinheiro, insígnias e Pokédex. */
export function summaryHtml(s) {
  if (!s || !Object.keys(s).length) return '';
  const icon = id => `<svg class="sum-ico" viewBox="0 0 16 16" width="20" height="20" aria-hidden="true" shape-rendering="crispEdges"><use href="#${id}"/></svg>`;
  const tile = (cls, ico, label, value, f, extra = '') => `<div class="sum-tile ${cls}">
    <dt>${icon(ico)}<span>${label}</span></dt>
    <dd><b class="sum-v" style="--n:${value.replace(/<[^>]+>/g, '').length}">${value}</b>${badge(f.confidence)}${extra}</dd>
  </div>`;
  const tiles = [];
  if (s.playTime) tiles.push(tile('st-time', 'clock', t('Tempo de jogo'), `${s.playTime.h}<small>h</small> ${String(s.playTime.m).padStart(2, '0')}<small>m</small>`, s.playTime));
  if (s.money) tiles.push(tile('st-money', 'coin', t('Dinheiro'), `<small>₽</small> ${num(s.money.value)}`, s.money));
  if (s.badges) {
    const b = s.badges;
    const has = i => (b.got ? b.got[i] : i < b.count);
    // Com a região conhecida, as próprias insígnias (as que faltam, apagadas); senão, pinos
    const extra = b.icons
      ? `<span class="bdgs" aria-hidden="true">${b.icons.map((id, i) => `<img class="bdg${has(i) ? '' : ' off'}" src="${esc(badgeUrl(id))}" width="24" height="24" alt="" loading="lazy" decoding="async">`).join('')}</span>`
      : `<span class="pips" aria-hidden="true">${Array.from({ length: b.total }, (_, i) => `<i${has(i) ? ' class="on"' : ''}></i>`).join('')}</span>`;
    tiles.push(tile('st-badges', 'medal', t('Insígnias'), `${b.count}<small>/${b.total}</small>`, b, extra));
  }
  if (s.dex) {
    const pct = Math.round(Math.min(1, s.dex.owned / s.dex.total) * 100);
    tiles.push(tile('st-dex', 'dex-ico', t('Pokédex (capturados)'), `${num(s.dex.owned)}<small>/${num(s.dex.total)}</small>`, s.dex,
      `<span class="sum-bar" aria-hidden="true"><span style="width:${pct}%"></span></span><small class="sum-pct">${pct}%</small>`));
  }
  const falta = s.dex && s.dex.caught && s.dex.owned < s.dex.total
    ? `<button class="btn btn-ghost btn-small sum-falta" type="button" data-dex><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" shape-rendering="crispEdges"><use href="#dex-ico"/></svg><span>${t('Ver o que falta na Pokédex')}</span></button>` : '';
  return `<dl class="sum">${tiles.join('')}</dl>${falta}`;
}

/** Exportar: no fim da página, compacto. */
export function exportWin() {
  return `<section class="win export" id="export-win" aria-labelledby="export-h">
    <div class="win-title"><h2 id="export-h">${t('Exportar')}</h2><small>${t('equipe + PC')}</small></div>
    <div class="export-btns">
      <button class="btn btn-ghost btn-small" type="button" data-exp="csv">${t('Planilha')}<small>CSV</small></button>
      <button class="btn btn-ghost btn-small" type="button" data-exp="txt">Showdown<small>TXT</small></button>
      <button class="btn btn-ghost btn-small" type="button" data-exp="json">${t('Dados')}<small>JSON</small></button>
      <button class="btn btn-ghost btn-small" type="button" data-copy="party">${t('Copiar equipe (Showdown)')}</button>
    </div>
    <p class="status" id="status" role="status"></p>
  </section>`;
}

// Tipos abreviados como nas telas dos jogos (cabem dois no cartão da equipe)
const TYPE_ABBR = { normal: 'NOR', fighting: 'FIG', flying: 'FLY', poison: 'POI', ground: 'GRO', rock: 'ROC', bug: 'BUG', ghost: 'GHO',
  steel: 'STE', fire: 'FIR', water: 'WAT', grass: 'GRA', electric: 'ELE', psychic: 'PSY', ice: 'ICE', dragon: 'DRA', dark: 'DAR', fairy: 'FAI', stellar: 'STL' };

/** Barra de HP só quando o Pokémon está ferido (verde, amarela abaixo da metade, vermelha abaixo de 1/5). */
function hpBar(m) {
  const max = m.stats && m.stats.hp;
  if (!max || m.hp == null || m.hp >= max) return '';
  const r = Math.max(0, m.hp) / max;
  return `<span class="ptile-hp${r < 0.2 ? ' low' : r < 0.5 ? ' mid' : ''}" title="${esc(t('HP atual / máximo'))}: ${m.hp}/${max}"><i style="width:${Math.round(r * 100)}%"></i></span>`;
}

/** Bloco de Pokémon com sprite grande (equipe e equipes da IA). */
export function monTile(m, attrs = '') {
  const sp = m.species;
  const tc = sp.types[0] ? ` t-${esc(sp.types[0])}` : '';
  const hurt = m.stats && m.hp != null && m.hp < m.stats.hp ? `, HP ${m.hp}/${m.stats.hp}` : '';
  const label = `${m.hasNickname ? m.nickname + ' (' + sp.name + ')' : sp.name}${m.shiny ? ', shiny' : ''}${m.level ? ', ' + t('nível {n}', { n: m.level }) : ''}${sp.types.length ? ', ' + sp.types.join('/') : ''}${hurt}`;
  const next = m.shiny && sp.spriteId ? ` data-next="${esc(spriteSrc(sp))}"` : '';
  return `<button class="ptile${tc}" type="button" ${attrs} aria-label="${esc(label)}">
    <img data-sprite="1"${next} src="${esc(spriteSrc(sp, m.shiny))}" width="96" height="96" alt="" decoding="async" loading="lazy" crossorigin="anonymous">
    <span class="ptile-marks">${m.shiny ? '<span class="shiny" aria-hidden="true">★</span>' : ''}${genderIcon(m.gender)}</span>
    <span class="ptile-name${(m.hasNickname ? m.nickname : sp.name).length > 10 ? ' ptile-long' : ''}">${monShort(m)}</span>
    ${m.level ? `<span class="ptile-lv">${t('Nv.')} ${m.level}</span>` : ''}
    ${sp.types.length ? `<span class="ptile-types" aria-hidden="true">${sp.types.map(ty => `<i class="t-${esc(ty)}" title="${esc(ty)}">${TYPE_ABBR[ty] || esc(ty.slice(0, 3))}</i>`).join('')}</span>` : ''}
    ${hpBar(m)}
  </button>`;
}

/** Barra fixa embaixo com os blocos da página (a Dex é uma área própria, de tela inteira). */
export function navBar() {
  const item = (id, ico, label) => `<button type="button" data-go="${id}"><svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true" shape-rendering="crispEdges"><use href="#${ico}"/></svg><span>${label}</span></button>`;
  return `<nav class="nav" aria-label="${t('Seções')}">
    ${item('grp-summary', 'card', t('Resumo'))}${item('grp-party', 'party', t('Equipe'))}${item('grp-pc', 'box', 'PC')}${item('grp-dex', 'dex-ico', 'Dex')}
  </nav>`;
}

/**
 * Abas da Dex: as dex do jogo (Pokémon, Golpes, Habilidades) e as ferramentas (Montar equipe, Buscar); cada uma abre
 * a janela dela. Sai pela barra de baixo, pelo Voltar do celular ou pelo botão "Dex" do topo (computador).
 */
export const DEX_TABS = ['pokedex-win', 'moves-win', 'abilities-win', 'builder-win'];
export function dexHead() {
  const tabs = [['pokedex-win', 'dex-ico', 'Pokémon'], ['moves-win', 'bolt', t('Golpes')], ['abilities-win', 'spark', t('Habilidades')],
    ['builder-win', 'party', t('Montar')]];
  return `<div class="dex-head">
    <h2 class="sr" id="dex-h">Dex</h2>
    <div class="dex-tabs" role="tablist" aria-labelledby="dex-h">
      ${tabs.map(([id, ico, label]) => `<button type="button" role="tab" data-dex-tab="${id}" aria-controls="${id}" aria-selected="false"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" shape-rendering="crispEdges"><use href="#${ico}"/></svg><span>${label}</span></button>`).join('')}
    </div>
  </div>`;
}

export function warningsWin(warnings) {
  if (!warnings.length) return '';
  return `<section class="win warnings" aria-labelledby="warn-h">
    <div class="win-title"><h2 id="warn-h">${t('Avisos')}</h2></div>
    <ul>${warnings.map(w => `<li>${esc(w)}</li>`).join('')}</ul>
  </section>`;
}

/** @param {{ canSave?: boolean }} [opts] canSave = mostrar "Salvar equipe" (não no save de exemplo) */
export function partyWin(d, { canSave = false } = {}) {
  const tiles = d.party.map((m, i) => `<li>${monTile(m, `data-party="${i}"`)}</li>`).join('');
  const empty = Array.from({ length: Math.max(0, 6 - d.party.length) }, () => '<li class="ptile-empty" aria-hidden="true"></li>').join('');
  return `<section class="win solta" id="party-win" aria-labelledby="party-h">
    <div class="win-title"><h2 id="party-h">${t('Equipe')}</h2><small>${t('{n} de 6 · toque para ver detalhes', { n: d.party.length })}</small></div>
    ${d.party.length ? `<ul class="party-grid">${tiles}${empty}</ul>` : `<p class="hint">${t('Nenhum Pokémon na equipe.')}</p>`}
    ${d.party.length ? `<div class="export-btns party-actions"><button class="btn btn-ghost btn-small" type="button" data-team-image>${t('Imagem da equipe')}</button>${canSave ? `<button class="btn btn-ghost btn-small" type="button" data-save-team>${t('Salvar equipe')}</button>` : ''}</div>
    ${canSave ? '<p class="hint team-msg" role="status"></p>' : ''}` : ''}
  </section>`;
}

/**
 * PC com a busca: uma caixa por vez e, em cima, a busca e os filtros (como na Dex). Com algo digitado, um filtro ou
 * outra ordem, a lista de toda a equipe e de todas as caixas fica no lugar da caixa; limpar volta para a caixa.
 */
export function pcWin(d, T) {
  // A legenda do quadradinho só aparece se algum Pokémon do PC tem a marca (nos saves com a ROM, nenhum)
  const probable = d.pc.boxes.some(b => b.slots.some(s => s.species.confidence !== 'confirmado'));
  const options = d.pc.boxes.map(b => `<option value="${b.index}">${esc(b.name)} · ${b.slots.length ? b.slots.length + '/30' : t('vazia')}${b.partial ? ` (${t('parcial')})` : ''}</option>`).join('');
  const typeList = T.types.filter(x => x && x !== 'stellar' && !((T.gen3 || T.nds) && x === 'fairy'));
  const typeOpts = typeList.map(x => `<option value="${esc(x)}">${esc(x)}</option>`).join('');
  const fem = '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" shape-rendering="crispEdges"><use href="#female"/></svg>';
  const male = '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" shape-rendering="crispEdges"><use href="#male"/></svg>';
  return `<section class="win" id="pc-win" aria-labelledby="pc-h">
    <div class="win-title"><h2 id="pc-h">PC</h2><small id="pc-count"></small></div>
    <div class="search-form pc-search">
      <label class="sr" for="q">${t('Buscar na equipe e no PC')}</label>
      <input id="q" type="search" placeholder="${t('Pokémon, golpe, habilidade ou item')}" autocomplete="off" enterkeyhint="search">
      <div class="pdx-bar">
        <button class="btn btn-ghost btn-small" type="button" id="pc-ftoggle" aria-expanded="false" aria-controls="pc-filters">${t('Filtros')} <span class="pdx-on" id="pc-on"></span></button>
        <label class="sr" for="f-sort">${t('Ordem')}</label>
        <select id="f-sort">
          <option value="pos">${t('Posição')}</option>
          <option value="level">${t('Nível (maior)')}</option>
          <option value="name">${t('Nome')}</option>
          <option value="dex">${t('Nº da espécie')}</option>
        </select>
      </div>
      ${quickRow([quickChip('f-flag', 'shiny', '★ Shiny'), quickChip('f-flag', 'hidden', t('Hab. oculta')), quickChip('f-flag', 'female', `${fem} ${t('Fêmeas')}`), quickChip('f-flag', 'male', `${male} ${t('Machos')}`), quickChip('f-flag', 'iv31', t('6 IVs 31'))])}
      <div class="pdx-filters" id="pc-filters" hidden>
        <fieldset class="pdx-types">
          <legend>${t('Tipo')}</legend>
          <select id="f-type" hidden><option value="">${t('Todos os tipos')}</option>${typeOpts}</select>
          ${typeGrid('pc-tgrid', typeList)}
        </fieldset>
        <select id="f-flag" hidden><option value="">${t('Todas as características')}</option><option value="shiny">Shiny</option><option value="hidden">${t('Hab. oculta')}</option><option value="female">${t('Fêmeas')}</option><option value="male">${t('Machos')}</option><option value="iv31">${t('6 IVs 31')}</option></select>
        <button class="btn btn-ghost btn-small" type="button" id="pc-clear">${t('Limpar filtros')}</button>
      </div>
    </div>
    <div class="pdx-active" id="pc-active" aria-label="${t('Filtros ligados')}"></div>
    <div id="pc-box">
      <div class="box-nav">
        <button class="btn btn-ghost btn-icon" type="button" data-box-step="-1" aria-label="${t('Caixa anterior')}">◀</button>
        <label class="sr" for="box-select">${t('Caixa')}</label>
        <select id="box-select">${options}</select>
        <button class="btn btn-ghost btn-icon" type="button" data-box-step="1" aria-label="${t('Próxima caixa')}">▶</button>
      </div>
      <div class="box-grid" id="box-grid" role="grid" aria-label="${t('Pokémon na caixa')}"></div>
      <p class="box-meta">${t('Toque num Pokémon para ver os detalhes.')}${probable ? ` <span class="legend-q" aria-hidden="true"></span> = ${t('espécie com identificação provável.')}` : ''}</p>
    </div>
    <div id="pc-list" hidden>
      <div class="pc-list-head"><p class="hint" id="search-count" role="status"></p><button class="btn btn-ghost btn-small" type="button" id="pc-back">◀ ${t('Ver a caixa')}</button></div>
      <ul class="results" id="results"></ul>
      <nav class="pager hidden" id="pager" aria-label="${t('Páginas dos resultados')}">
        <button class="btn btn-ghost btn-small" type="button" data-page="-1">‹ ${t('Anterior')}</button>
        <span id="page-info"></span>
        <button class="btn btn-ghost btn-small" type="button" data-page="1">${t('Próxima')} ›</button>
      </nav>
    </div>
  </section>`;
}

export function boxGrid(box) {
  const bySlot = new Map(box.slots.map(s => [s.slot, s]));
  let cells = '';
  for (let i = 1; i <= 30; i++) {
    const s = bySlot.get(i);
    if (!s) { cells += `<div class="slot empty" role="gridcell" aria-label="${t('Posição {n}, vazia', { n: i })}"></div>`; continue; }
    const sp = s.species;
    const label = `${s.hasNickname ? s.nickname + ' (' + sp.name + ')' : sp.name}${s.shiny ? ', shiny' : ''}, ${t('posição {n}', { n: i })}`;
    const next = sp.spriteId && sp.hasIcon ? spriteUrl(sp.spriteId) : '';
    cells += `<button class="slot" type="button" role="gridcell" data-slot="${i}" aria-label="${esc(label)}">
      <img${next ? ' class="ico"' : ''} data-sprite="1" data-next="${esc(next)}" src="${esc(iconSrc(sp))}" alt="" decoding="async" crossorigin="anonymous">
      ${sp.spriteId ? '' : `<span class="lbl">${esc(s.nickname)}</span>`}
      ${sp.confidence !== 'confirmado' ? '<span class="q" aria-hidden="true"></span>' : ''}
      ${s.shiny ? '<span class="star" aria-hidden="true">★</span>' : ''}
    </button>`;
  }
  return cells;
}

/** Fraquezas e resistências deste Pokémon (só pelos tipos). */
const FRACTION = { 0.125: '⅛', 0.25: '¼', 0.5: '½' };
/** Rótulo do multiplicador de dano (4×, 1,5×, ½, 0). */
export const muLabel = x => FRACTION[x] || (x === 0 ? '0' : `${getLang() === 'en' ? x : String(x).replace('.', ',')}×`);

/** Dano recebido por tipo; com `ability`, conta a habilidade (Levitate, Thick Fat, Filter…). */
export function matchupTable(m, T, ability = null) {
  const ab = abilityChangesDefense(ability) ? ability : null;
  const rows = defenseWithAbility(m.species.types, { types: T.types, chart: T.typechart }, ab)
    .map(([x, types]) => `<div class="mu-row"><span class="mu-x ${x > 1 ? 'weak' : x > 0 ? 'resist' : 'immune'}">${muLabel(x)}</span><span class="mu-types">${types.map(typeChip).join(' ')}</span></div>`)
    .join('');
  if (!rows) return '';
  const hint = ab ? t('Com a habilidade {a}; não considera item.', { a: ab }) : t('Só pelos tipos; não considera habilidade (Levitate etc.) nem item.');
  const short = ab ? t('Com a habilidade {a}.', { a: ab }) : t('Só pelos tipos.');
  return `<section class="dsec mu-sec"><h3>${t('Dano recebido')} ${infoBtn(t('Dano recebido'), hint)}</h3>${rows}<p class="hint mu-note">${esc(short)}</p></section>`;
}

/** Natureza, item, habilidade, bola e Hidden Power numa grade de duas colunas. */
function factsGrid(m) {
  const row = (k, v, cls = '') => `<div${cls ? ` class="${cls}"` : ''}><dt>${k}</dt><dd>${v}</dd></div>`;
  const unread = t('não lida');
  const n = m.nature;
  const nat = n ? `<b>${esc(n.name)}</b> <span class="k">${n.plus ? `+${STAT_LABEL[n.plus]} −${STAT_LABEL[n.minus]}` : t('neutra')}</span>` : unread;
  const natTitle = m.pidNature ? ` title="${esc(t('Natureza tirada dos stats salvos (o PID indica {name}).', { name: m.pidNature.name }))}"` : '';
  const ab = m.ability;
  return `<dl class="facts-grid">
    <div${natTitle}><dt>${t('Natureza')}</dt><dd>${nat}</dd></div>
    ${row('Item', m.item ? `<b>${esc(m.item.name)}</b>${badge(m.item.confidence)}` : t('nenhum'))}
    ${row(t('Habilidade'), ab ? `${tipBtn('a', ab.name, `<b>${esc(ab.name)}</b>`)}${ab.hidden ? ` <span class="k">${t('oculta')}</span>` : ''}${badge(ab.confidence)}` : unread, ab ? '' : 'unread')}
    ${row(t('Bola'), m.ball ? `<b>${esc(m.ball.name)}</b>${badge(m.ball.confidence)}` : unread, m.ball ? '' : 'unread')}
    ${m.hiddenPower ? row('Hidden Power', typeChip(m.hiddenPower)) : ''}
  </dl>`;
}

export function monDetail(m, T) {
  const sp = m.species;
  const where = `${m.location === 'party' ? t('Equipe') : m.where}, ${t('posição {n}', { n: m.slot })}`;
  const tc = sp.types[0] ? ` t-${esc(sp.types[0])}` : '';
  // Barra fixa no topo (copiar e fechar sempre à mão; o nome aparece nela quando o cabeçalho sai da tela)
  return `<div class="sheet-bar${tc}">
    <b class="sheet-bar-name" aria-hidden="true">${m.hasNickname ? esc(m.nickname) : esc(sp.name)}</b>
    <button class="btn btn-ghost btn-icon" type="button" data-copy="mon" aria-label="${t('Copiar (Showdown)')}" title="${t('Copiar (Showdown)')}"><svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true" shape-rendering="crispEdges"><use href="#copy"/></svg></button>
    <button class="btn btn-ghost btn-icon close" type="button" data-close aria-label="${t('Fechar')}">✕</button>
  </div>
  <div class="mon">
    <div class="mon-hero${tc}">
      ${monHeader(m, 'h2', ' id="detail-title"')}
      <p class="mon-sub">${esc(where)}</p>
    </div>
    <div class="mon-cols">
      <div>${factsGrid(m)}${movesList(m.moves)}</div>
      <div>${m.stats ? statsTable(m) : ivEvTable(m)}${T ? matchupTable(m, T, m.ability && m.ability.name) : ''}</div>
    </div>
    <div class="dex-slot" data-dex></div>
    <details class="fold adv"><summary>${t('Avançado')}</summary>
      ${sp.evidence ? `<p class="evidence"><span class="k">${t('Como a espécie foi identificada')}</span> ${esc(t(sp.evidence))}</p>` : ''}
      <p class="raw"><span class="k">${t('Bytes do registro')}</span> ${esc(m.raw)}</p>
    </details>
  </div>`;
}

export const typeChip = t => `<span class="type t-${esc(t)}">${esc(t)}</span>`;
export const monShort = m => esc(m.hasNickname ? m.nickname : m.species.name);

/** Fraquezas/resistências por tipo de ataque e cobertura dos golpes da equipe. */
export function analysisWin(d, T) {
  if (!d.party.length) return '';
  const a = analyzeTeam(d.party, { types: T.types, chart: T.typechart });
  const X = { 4: '4×', 2: '2×', 0.5: '½', 0.25: '¼', 0: '0' };
  // Quem é afetado por cada tipo de ataque: abre logo abaixo da linha tocada, com ícone, nome e multiplicador
  const who = (r, list, cls, label) => (list.length ? `<div class="tt-grp ${cls}"><b>${label}</b><ul>${list.map(m => {
    const sp = m.species;
    return `<li><img data-sprite="1" src="${esc(iconSrc(sp))}"${sp.hasIcon ? ' class="ico"' : ''} alt="" width="40" height="30" loading="lazy" decoding="async" crossorigin="anonymous"><span>${monShort(m)}</span><i>${X[r.mult.get(m)] ?? ''}</i></li>`;
  }).join('')}</ul></div>` : '');
  // Grade de 18 blocos (um por tipo de ataque) com as três contagens; tocar num bloco mostra quem, embaixo da grade
  const n = (list, cls) => `<i class="${cls}${list.length ? '' : ' zero'}">${list.length || '·'}</i>`;
  const cells = a.defense.map((r, i) => {
    const any = r.weak.length + r.resist.length + r.immune.length;
    const label = `${r.type}: ${r.weak.length} ${t('Fracos').toLowerCase()}, ${r.resist.length} ${t('Resistem').toLowerCase()}, ${r.immune.length} ${t('Imunes').toLowerCase()}`;
    return `<button type="button" class="tcell${r.alert ? ' alert' : ''}" ${any ? `data-tt="${i}" aria-expanded="false" aria-controls="tt-panel"` : 'disabled'} aria-label="${esc(label)}">
      ${typeChip(r.type)}<span class="tc-n">${n(r.weak, 'weak')}${n(r.resist, 'resist')}${n(r.immune, 'immune')}</span>
    </button>${any ? `<template data-tt-who="${i}">${who(r, r.weak, 'weak', t('Fracos'))}${who(r, r.resist, 'resist', t('Resistem'))}${who(r, r.immune, 'immune', t('Imunes'))}</template>` : ''}`;
  }).join('');
  const covered = new Set(a.coverage);
  return `<section class="win" id="analysis-win" aria-labelledby="analysis-h">
    <div class="win-title"><h2 id="analysis-h">${t('Análise da equipe')}</h2><small>${t('tipos')}</small></div>
    <details class="analysis fold">
      <summary>${t('Fraquezas e resistências')}</summary>
      <p class="tt-legend"><span><i class="weak"></i>${t('Fracos')}</span><span><i class="resist"></i>${t('Resistem')}</span><span><i class="immune"></i>${t('Imunes')}</span></p>
      <div class="tgrid">${cells}</div>
      <div class="tt-panel" id="tt-panel" hidden></div>
      <p class="hint">${t('Toque num tipo para ver quem. Em vermelho: tipos que acertam muitos membros em cheio. Só pelos tipos (sem habilidades nem itens).')}</p>
    </details>
    <details class="analysis fold">
      <summary>${t('Cobertura dos golpes')}</summary>
      <p class="cov-head">${t('Golpes de dano da equipe')}</p>
      <div class="cov-grid">${a.moveTypes.length ? a.moveTypes.map(x => `<span class="cov">${typeChip(x)}</span>`).join('') : '—'}</div>
      <p class="cov-head">${t('Super efetivo contra {n} de {total} tipos', { n: a.coverage.length, total: a.coverage.length + a.gaps.length })}</p>
      <div class="cov-grid">${a.defense.map(r => r.type).map(x => `<span class="cov${covered.has(x) ? '' : ' off'}">${typeChip(x)}</span>`).join('')}</div>
      ${a.gaps.length ? `<p class="hint">${t('Apagados: nenhum golpe da equipe acerta em cheio.')}</p>` : ''}
    </details>
  </section>`;
}

// Jogos com a tabela de megas da ROM (o montador conta com as megapedras que o Pokémon ainda não segura)
export const MEGA_GAMES = ['quetzal', 'unbound', 'soulgold'];

/** Explicação embaixo do seletor de preparo (app.js troca ao mudar a escolha). */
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

/** Atalho de filtro à vista (Pokédex, Golpes, Habilidades): liga (ou desliga) o valor `v` do filtro `sel`. */
const quickChip = (sel, v, label, title = '') => `<button type="button" class="pdx-qchip" data-quick="${sel}:${v}" aria-pressed="false"${title ? ` title="${esc(title)}"` : ''}>${label}</button>`;
const quickRow = chips => `<div class="pdx-quick" role="group" aria-label="${t('Atalhos de filtro')}">${chips.filter(Boolean).join('')}</div>`;
/** Grade colorida de tipos dos filtros (as escolhas ficam nos `<select hidden>` do filtro). */
const typeGrid = (id, types, extra = '') => `<div class="pdx-tgrid" id="${id}">${types.map(x => `<button type="button" class="type t-${esc(x)}" data-type="${esc(x)}" aria-pressed="false">${esc(x)}</button>`).join('')}${extra}</div>`;

/**
 * Pokédex do jogo do save (Dex): busca entre todas as espécies do jogo, com os dados de cada uma. Fechada até o
 * usuário abrir; a lista e os dados ficam num pacote à parte (src/pokedex/), carregado só ao abrir.
 */
export function pokedexWin(d, T) {
  const gen3 = !!(T.gen3 || T.nds);
  const typeOpts = T.types.filter(x => x && x !== 'stellar' && !(gen3 && x === 'fairy')).map(x => `<option value="${esc(x)}">${esc(x)}</option>`).join('');
  const caught = d.summary && d.summary.dex && d.summary.dex.caught;
  // Gerações que existem no jogo do save (as próprias do hack por último) e se há megas/formas regionais
  const gens = T.gen3 ? [1, 2, 3] : T.nds ? (T.nds && d.game && d.game.gen >= 5 ? [1, 2, 3, 4, 5] : [1, 2, 3, 4]) : T.unbound ? [1, 2, 3, 4, 5, 6, 7, 8] : [1, 2, 3, 4, 5, 6, 7, 8, 9];
  if (T.quetzal) gens.push('hack');
  const mega = !!(T.quetzal || T.unbound || T.soulgold), regional = mega;
  const typeList = T.types.filter(x => x && x !== 'stellar' && !(gen3 && x === 'fairy'));
  // Atalhos à vista: cada um liga (ou desliga) um valor de um dos filtros
  const q = quickChip;
  const quick = [
    caught && q('pdx-caught', 'no', t('Não capturados')),
    T.quetzal && q('pdx-where', 'evo', t('Aparece no jogo'), t('Aparece ou evolui de quem aparece')),
    q('pdx-cat', 'legend', t('Lendários')),
    mega && q('pdx-cat', 'mega', t('Megas')),
    regional && q('pdx-cat', 'regional', t('Regionais')),
    q('pdx-evo', 'yes', t('Ainda evolui')),
  ];
  return `<details class="win win-fold tool-win" id="pokedex-win">
    <summary class="win-title"><h2 id="pokedex-h">${t('Pokédex')}</h2><small>${t('todas as espécies do jogo')}</small></summary>
    <div class="search-form">
      <label class="sr" for="pdx-q">${t('Pokémon ou habilidade')}</label>
      <input id="pdx-q" type="search" placeholder="${t('Pokémon ou habilidade')}" autocomplete="off" enterkeyhint="search">
      <div class="pdx-bar">
        <button class="btn btn-ghost btn-small" type="button" id="pdx-ftoggle" aria-expanded="false" aria-controls="pdx-filters">${t('Filtros')} <span class="pdx-on" id="pdx-on"></span></button>
        <label class="sr" for="pdx-sort">${t('Ordem')}</label>
        <select id="pdx-sort">
          <option value="dex">${t('Nº da Pokédex')}</option>
          <option value="name">${t('Nome')}</option>
          <option value="bst">${t('Total dos stats base')}</option>
          ${SHOWDOWN_ORDER.map(k => `<option value="${k}">${t('{s} base', { s: STAT_LABEL[k] })}</option>`).join('')}
        </select>
      </div>
      ${quickRow(quick)}
      <div class="pdx-filters" id="pdx-filters" hidden>
        <label class="sr" for="pdx-move">${t('Aprende os golpes')}</label>
        <input id="pdx-move" type="search" placeholder="${t('Aprende os golpes (ex.: Surf, Ice Beam)')}" autocomplete="off" enterkeyhint="search">
        <fieldset class="pdx-types">
          <legend>${t('Tipo (toque em até 2)')}</legend>
          <select id="pdx-type" hidden><option value="">${t('Todos os tipos')}</option>${typeOpts}</select>
          <select id="pdx-type2" hidden><option value="">${t('Qualquer segundo tipo')}</option><option value="none">${t('Só um tipo')}</option>${typeOpts}</select>
          ${typeGrid('pdx-tgrid', typeList, `<button type="button" class="pdx-mono" data-type="none" aria-pressed="false">${t('Só um tipo')}</button>`)}
        </fieldset>
        <div class="search-row">
          ${T.quetzal ? `<label class="sr" for="pdx-where">${t('Onde conseguir')}</label>
          <select id="pdx-where" class="pdx-wide"><option value="">${t('Aparece no jogo ou não')}</option><option value="evo">${t('Aparece ou evolui de quem aparece')}</option><option value="wild">${t('Aparece na natureza ou em encontro único')}</option><option value="none">${t('Não aparece nos encontros do jogo')}</option></select>` : ''}
          ${caught ? `<label class="sr" for="pdx-caught">${t('Capturados')}</label>
          <select id="pdx-caught"><option value="">${t('Capturados e não capturados')}</option><option value="yes">${t('Só capturados')}</option><option value="no">${t('Só não capturados')}</option></select>` : ''}
          <label class="sr" for="pdx-resist">${t('Resiste a')}</label>
          <select id="pdx-resist"><option value="">${t('Resiste a qualquer tipo')}</option>${typeOpts.replace(/>([a-z]+)</g, (_, x) => `>${t('Resiste a {t}', { t: x })}<`)}</select>
          <label class="sr" for="pdx-gen">${t('Geração')}</label>
          <select id="pdx-gen"><option value="">${t('Todas as gerações')}</option>${gens.map(g => `<option value="${g}">${g === 'hack' ? t('Próprias do jogo') : t('Geração {n}', { n: g })}</option>`).join('')}</select>
          <label class="sr" for="pdx-evo">${t('Evolução')}</label>
          <select id="pdx-evo"><option value="">${t('Evoluídos e não evoluídos')}</option><option value="yes">${t('Ainda evolui')}</option><option value="no">${t('Não evolui mais')}</option></select>
          <label class="sr" for="pdx-cat">${t('Categoria')}</label>
          <select id="pdx-cat"><option value="">${t('Todas as categorias')}</option><option value="nolegend">${t('Sem lendários e míticos')}</option><option value="legend">${t('Só lendários e míticos')}</option><option value="base">${t('Só formas padrão')}</option>${mega ? `<option value="mega">${t('Só megaevoluções')}</option>` : ''}${regional ? `<option value="regional">${t('Só formas regionais')}</option>` : ''}</select>
        </div>
        <div class="pdx-min">
          <label for="pdx-stat">${t('Stat base mínimo')}</label>
          <select id="pdx-stat"><option value="bst">${t('Total')}</option>${SHOWDOWN_ORDER.map(k => `<option value="${k}">${STAT_LABEL[k]}</option>`).join('')}</select>
          <label class="sr" for="pdx-min">${t('Valor mínimo')}</label>
          <input id="pdx-min" type="number" inputmode="numeric" min="0" max="999" step="10" placeholder="${t('ex.: 100')}">
        </div>
        <button class="btn btn-ghost btn-small" type="button" id="pdx-clear">${t('Limpar filtros')}</button>
      </div>
    </div>
    <div class="pdx-active" id="pdx-active" aria-label="${t('Filtros ligados')}"></div>
    <p class="hint pdx-count"><span id="pdx-count" role="status"></span> <span id="pdx-note"></span></p>
    <ul class="results" id="pdx-results"></ul>
    <nav class="pager hidden" id="pdx-pager" aria-label="${t('Páginas da Pokédex')}">
      <button class="btn btn-ghost btn-small" type="button" data-page="-1">‹ ${t('Anterior')}</button>
      <span class="page-info" id="pdx-page"></span>
      <button class="btn btn-ghost btn-small" type="button" data-page="1">${t('Próxima')} ›</button>
    </nav>
    <div class="pdx-cmp hidden" id="pdx-cmp" role="status"></div>
  </details>`;
}

/**
 * Golpedex (Dex): todos os golpes do jogo do save, com quem aprende cada um, no mesmo formato da Pokédex (atalhos,
 * tipos em grade, filtros recolhidos). A lista e o detalhe ficam num pacote à parte (src/movedex/), carregado ao abrir.
 */
export function movesWin(T) {
  const gen3 = !!(T.gen3 || T.nds);
  const typeList = T.types.filter(x => x && x !== 'stellar' && !(gen3 && x === 'fairy'));
  const typeOpts = typeList.map(x => `<option value="${esc(x)}">${esc(x)}</option>`).join('');
  return `<details class="win win-fold tool-win" id="moves-win">
    <summary class="win-title"><h2 id="moves-h">${t('Golpes')}</h2><small>${t('todos os golpes do jogo')}</small></summary>
    <div class="search-form">
      <label class="sr" for="mv-q">${t('Nome do golpe')}</label>
      <input id="mv-q" type="search" placeholder="${t('Nome do golpe')}" autocomplete="off" enterkeyhint="search">
      <div class="pdx-bar">
        <button class="btn btn-ghost btn-small" type="button" id="mv-ftoggle" aria-expanded="false" aria-controls="mv-filters">${t('Filtros')} <span class="pdx-on" id="mv-on"></span></button>
        <label class="sr" for="mv-sort">${t('Ordem')}</label>
        <select id="mv-sort"><option value="name">${t('Nome')}</option><option value="power">${t('Poder (maior)')}</option><option value="accuracy">${t('Precisão (maior)')}</option><option value="pp">${t('PP (maior)')}</option><option value="species">${t('Mais espécies aprendem')}</option></select>
      </div>
      ${quickRow([quickChip('mv-mine', 'can', t('Seus Pokémon aprendem'), t('Algum Pokémon seu sabe ou aprende')), quickChip('mv-cat', '0', t('Físico')), quickChip('mv-cat', '1', t('Especial')), quickChip('mv-cat', '2', t('Status'))])}
      <div class="pdx-filters" id="mv-filters" hidden>
        <fieldset class="pdx-types">
          <legend>${t('Tipo')}</legend>
          <select id="mv-type" hidden><option value="">${t('Todos os tipos')}</option>${typeOpts}</select>
          ${typeGrid('mv-tgrid', typeList)}
        </fieldset>
        <div class="search-row">
          <label class="sr" for="mv-cat">${t('Categoria')}</label>
          <select id="mv-cat"><option value="">${t('Todas as categorias')}</option><option value="0">${t('Físico')}</option><option value="1">${t('Especial')}</option><option value="2">${t('Status')}</option></select>
          <label class="sr" for="mv-mine">${t('Seus Pokémon')}</label>
          <select id="mv-mine" class="pdx-wide"><option value="">${t('Todos os golpes')}</option><option value="can">${t('Algum Pokémon seu sabe ou aprende')}</option><option value="know">${t('Algum Pokémon seu já sabe')}</option></select>
        </div>
        <button class="btn btn-ghost btn-small" type="button" id="mv-clear">${t('Limpar filtros')}</button>
      </div>
    </div>
    <div class="pdx-active" id="mv-active" aria-label="${t('Filtros ligados')}"></div>
    <p class="hint pdx-count"><span id="mv-count" role="status"></span> <span id="mv-note"></span></p>
    <ul class="results" id="mv-results"></ul>
    <nav class="pager hidden" id="mv-pager" aria-label="${t('Páginas dos golpes')}">
      <button class="btn btn-ghost btn-small" type="button" data-page="-1">‹ ${t('Anterior')}</button>
      <span class="page-info" id="mv-page"></span>
      <button class="btn btn-ghost btn-small" type="button" data-page="1">${t('Próxima')} ›</button>
    </nav>
  </details>`;
}

/**
 * Dex de habilidades (Dex): as habilidades das espécies do jogo do save, com a descrição e quem tem, no mesmo formato
 * da Pokédex. A lista e o detalhe ficam num pacote à parte (src/abilitydex/), carregado só ao abrir.
 */
export function abilitiesWin() {
  return `<details class="win win-fold tool-win" id="abilities-win">
    <summary class="win-title"><h2 id="abilities-h">${t('Habilidades')}</h2><small>${t('todas as habilidades do jogo')}</small></summary>
    <div class="search-form">
      <label class="sr" for="ab-q">${t('Nome ou efeito da habilidade')}</label>
      <input id="ab-q" type="search" placeholder="${t('Nome ou efeito (ex.: chuva)')}" autocomplete="off" enterkeyhint="search">
      <div class="pdx-bar">
        <button class="btn btn-ghost btn-small" type="button" id="ab-ftoggle" aria-expanded="false" aria-controls="ab-filters">${t('Filtros')} <span class="pdx-on" id="ab-on"></span></button>
        <label class="sr" for="ab-sort">${t('Ordem')}</label>
        <select id="ab-sort"><option value="name">${t('Nome')}</option><option value="species">${t('Mais espécies têm')}</option></select>
      </div>
      ${quickRow([quickChip('ab-mine', 'has', t('Seus Pokémon têm'), t('Algum Pokémon seu tem')), quickChip('ab-mine', 'could', t('Seus Pokémon podem ter'), t('Algum Pokémon seu tem ou pode ter')), quickChip('ab-slot', 'hidden', t('Só oculta'), t('Só como oculta'))])}
      <div class="pdx-filters" id="ab-filters" hidden>
        <div class="search-row">
          <label class="sr" for="ab-mine">${t('Seus Pokémon')}</label>
          <select id="ab-mine"><option value="">${t('Todas as habilidades')}</option><option value="could">${t('Algum Pokémon seu tem ou pode ter')}</option><option value="has">${t('Algum Pokémon seu tem')}</option></select>
          <label class="sr" for="ab-slot">${t('Comum ou oculta')}</label>
          <select id="ab-slot"><option value="">${t('Comum ou oculta')}</option><option value="normal">${t('Comum em alguma espécie')}</option><option value="hidden">${t('Só como oculta')}</option></select>
        </div>
        <button class="btn btn-ghost btn-small" type="button" id="ab-clear">${t('Limpar filtros')}</button>
      </div>
    </div>
    <div class="pdx-active" id="ab-active" aria-label="${t('Filtros ligados')}"></div>
    <p class="hint pdx-count"><span id="ab-count" role="status"></span></p>
    <ul class="results" id="ab-results"></ul>
    <nav class="pager hidden" id="ab-pager" aria-label="${t('Páginas das habilidades')}">
      <button class="btn btn-ghost btn-small" type="button" data-page="-1">‹ ${t('Anterior')}</button>
      <span class="page-info" id="ab-page"></span>
      <button class="btn btn-ghost btn-small" type="button" data-page="1">${t('Próxima')} ›</button>
    </nav>
  </details>`;
}

export function resultRow(m, i) {
  const sp = m.species;
  const where = m.location === 'party' ? `${t('Equipe')} ${m.slot}` : `${esc(m.where)} · ${m.slot}`;
  const g = genderIcon(m.gender);
  return `<li><button class="result" type="button" data-i="${i}">
    <img data-sprite="1" src="${esc(iconSrc(sp))}"${sp.hasIcon ? ' class="ico"' : ''} alt="" decoding="async" loading="lazy" crossorigin="anonymous">
    <span class="r-main"><b>${monShort(m)}</b>${g}${m.shiny ? ' <span class="shiny">★</span>' : ''}
      <span class="r-sub">${m.hasNickname ? esc(sp.name) + ' · ' : ''}${where}</span></span>
    <span class="r-lv">${t('Nv.')} ${m.level ?? '?'}</span>
  </button></li>`;
}
