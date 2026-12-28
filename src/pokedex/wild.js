// Onde encontrar (Quetzal): os lugares da natureza onde a espécie aparece, lidos da ROM (tools/build-quetzal-wild.mjs),
// no mapa da região como o jogo desenha. A tela é Lugares.jsx. Pacote carregado só ao abrir o detalhe de uma espécie de um save do Quetzal.

import { t, fraseDe, lugarDe } from '../i18n.js';
import W from '../data/quetzal-wild.json';
import LR from '../data/quetzal-legend-rules.json';

const MAP_URL = {
  hoenn: new URL('../data/maps/quetzal-hoenn.png', import.meta.url).href,
  johto: new URL('../data/maps/quetzal-johto.png', import.meta.url).href,
  kanto: new URL('../data/maps/quetzal-kanto.png', import.meta.url).href,
  sevii123: new URL('../data/maps/quetzal-sevii123.png', import.meta.url).href,
  sevii45: new URL('../data/maps/quetzal-sevii45.png', import.meta.url).href,
  sevii67: new URL('../data/maps/quetzal-sevii67.png', import.meta.url).href,
};
export const REGIONS = ['hoenn', 'johto', 'kanto', 'sevii123', 'sevii45', 'sevii67'];
export const regionName = r => ({ hoenn: 'Hoenn', johto: 'Johto', kanto: 'Kanto', sevii123: t('Ilhas 1–3'), sevii45: t('Ilhas 4–5'), sevii67: t('Ilhas 6–7') })[r];
export const METHOD = () => [t('Grama ou caverna'), t('Surfando'), t('Escondido (DexNav)'), 'Rock Smash', 'Old Rod', 'Good Rod', 'Super Rod', t('Encontro único')];
/** O jeito "Encontro único", que não tem chance. */
export const STATIC = 7;

/** Onde a espécie (número do Quetzal) aparece: [{ place, region, name, rows: [[jeito, mín., máx., chance]] }]. */
export function wildPlaces(id) {
  const rows = W.wild[id] || [];
  if (!rows.length) return [];
  const by = new Map();
  for (const [p, how, min, max, pct] of rows) {
    const pl = W.places[p];
    if (!by.has(p)) by.set(p, { place: p, region: pl[2], name: lugarDe(pl[1], pl[0]), rows: [] });
    by.get(p).rows.push([how, min, max, pct]);
  }
  return [...by.values()];
}

/**
 * Quem não aparece na natureza: a pré-evolução mais próxima que aparece (pelas evoluções da ROM).
 * @returns {number|null} número do Quetzal
 */
export function wildAncestor(id, Q) {
  const prev = new Map();
  for (const [from, list] of Object.entries(Q.evolutions || {})) for (const e of list) if (e[2] && !prev.has(e[2])) prev.set(e[2], +from);
  const seen = new Set([id]);
  for (let cur = prev.get(id); cur != null && !seen.has(cur); cur = prev.get(cur)) {
    if (W.wild[cur]) return cur;
    seen.add(cur);
  }
  return null;
}

/**
 * O que aparece no jogo, para o filtro da Pokédex: as espécies dos encontros (natureza e encontros únicos) e as que
 * evoluem delas (evoluções da ROM, em qualquer número de passos). A chave é a da lista da Pokédex (Dex Nacional + tipos
 * + stats), então uma forma só de aparência que aparece (Vivillon de outro padrão) conta para a forma da lista.
 * @param {object} Q quetzal.json
 * @param {(id: number) => object} spOf espécie de um número do Quetzal (makeResolver(T).species)
 * @returns {Map<string, 'wild'|'evo'>}
 */
export function obtainable(Q, spOf) {
  const out = new Map();
  const natOf = id => (id <= 898 ? id : (Q.species[id] || [])[5] ?? `q${id}`);
  const mark = (id, how) => {
    const sp = spOf(id);
    if (!sp || !sp.types) return;
    const k = obtainKey(natOf(id), sp);
    if (out.get(k) !== 'wild') out.set(k, how);
  };
  const queue = Object.keys(W.wild).map(Number);
  for (const id of queue) mark(id, 'wild');
  const seen = new Set(queue);
  while (queue.length) {
    const id = queue.shift();
    for (const e of (Q.evolutions || {})[id] || []) {
      if (!e[2] || seen.has(e[2])) continue;
      seen.add(e[2]);
      mark(e[2], 'evo');
      queue.push(e[2]);
    }
  }
  return out;
}

/** O mapa de uma região: o endereço da imagem, o tamanho e onde fica cada lugar nela (índices de W.places), em %.
 * Lugar em 0,0 não tem posição na tabela do jogo (Marine Cave, Terra Cave e as ilhas de evento): pino null. */
export function mapaDe(region, places) {
  const [w, h] = W.meta.maps[region], { x: ox, y: oy, cell } = W.meta.grid, por = (v, total) => `${(v * cell / total * 100).toFixed(2)}%`;
  return { src: MAP_URL[region], w, h, pinos: places.map(p => { const [, , , x, y, pw, ph] = W.places[p]; return !x && !y ? null : { left: por(x + ox, w), top: por(y + oy, h), width: por(pw, w), height: por(ph, h) }; }) };
}

/** Chave de uma entrada da Pokédex para `obtainable` (a mesma em view.js). */
const obtainKey = (nat, sp) => `${nat}|${sp.types.join('/')}|${(sp.baseStats || []).join(',')}`;

export const lv = (a, b) => (!a ? '' : a === b ? `${t('Nv.')} ${a}` : `${t('Nv.')} ${a}–${b}`);

/**
 * Como fazer o encontro único aparecer numa região, tudo lido da ROM (quetzal-legend-rules.json, por região;
 * tools/quetzal-legend-rules.py). Johto: insígnias, Liga e item da tabela de encontros únicos (quetzal-wild.json →
 * legend) e as regras de equipe das funções que conferem o encontro. Hoenn e Kanto (as Ilhas Sete usam as de Kanto):
 * as funções que conferem cada encontro (tools/quetzal-legend-rules-hk.json), com a Liga, as insígnias e as marcas da
 * história nas próprias linhas.
 * @returns {{ linhas: string[], nota: string }|null}
 */
export function requisitos(id, region, Q) {
  const r = regionName(region), doIdioma = (pt, en) => pt.map((x, i) => fraseDe(x, en[i]));
  const key = region.startsWith('sevii') ? 'kanto' : region;
  const rule = (LR.legend[key] || {})[id];
  const rom = region === 'johto' ? (W.legend || {})[id] : null;
  if (!rom && !rule) return null;
  const linhas = [];
  if (rom && rom.badges) linhas.push(t('{n} insígnias de {r}', { n: rom.badges, r }));
  if (rom && rom.league) linhas.push(t('Ter vencido a Liga de {r}', { r }));
  if (rom && rom.item) linhas.push(t('{item} na mochila', { item: (Q.items || {})[rom.item] || '#' + rom.item }));
  if (rule) linhas.push(...doIdioma(rule.pt, rule.en));
  const vis = rule ? doIdioma(rule.vpt, rule.ven) : [];
  const notas = [t('Lido da ROM do jogo; não conferido no jogo.')];
  if (rule && rule.partial) notas.push(t('Em parte: o app ainda não leu tudo o que este encontro pede.'));
  if (region === 'johto') {
    notas.push(vis.length ? t('Com a opção LENDÁRIOS = VISÍVEIS (provável), as regras de equipe e o item não valem; valem as insígnias, a Liga e: {x}', { x: vis.join(' ') })
      : t('Com a opção LENDÁRIOS = VISÍVEIS (provável), só valem as insígnias e a Liga.'));
  } else if (vis.length) {
    notas.push(t('Com a opção LENDÁRIOS = VISÍVEIS (provável), a equipe não é conferida; vale: {x}', { x: vis.join(' ') }));
  }
  return { linhas, nota: notas.join(' ') };
}
