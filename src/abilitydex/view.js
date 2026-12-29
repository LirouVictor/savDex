// Dex de habilidades (janela "Habilidades" em Ferramentas; este pacote só é carregado ao abrir): as habilidades das
// espécies do jogo do save (as mesmas entradas da Pokédex), com a descrição, quem do save tem e quem pode ter (a espécie
// tem a habilidade em outro espaço: Ability Capsule ou Patch, nos jogos que têm) e todas as espécies que a têm.

import { nomesDaBusca, porNome, t } from '../i18n.js';
import { normName } from '../ui/tips.js';

// Formas que só existem na batalha repetiriam a espécie (a mega tem outra habilidade, mas conta pela forma comum no save)
const BATTLE_FORM = /^(Gigantamax)\b/;
const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/**
 * As habilidades das espécies do jogo: uma linha por habilidade com quem a tem (`normal`: 1ª ou 2ª; `hidden`: oculta) e
 * os Pokémon do save que a têm (`mine`, posições em `all`) ou cuja espécie a tem em outro espaço (`could`).
 */
export function abilityRows(entries, all, entryOf) {
  const rows = new Map();
  const at = name => {
    const k = normName(name);
    return rows.get(k) || rows.set(k, { name, key: k, search: norm(nomesDaBusca(name)), normal: [], hidden: [], mine: [], could: [] }).get(k);
  };
  for (const e of entries) {
    if (BATTLE_FORM.test(e.species.form || '')) continue;
    const ab = e.species.abilities || [];
    const seen = new Set();
    ab.forEach((name, slot) => {
      if (!name || seen.has(normName(name))) return;
      seen.add(normName(name));
      at(name)[slot === 2 ? 'hidden' : 'normal'].push(e);
    });
  }
  all.forEach((m, i) => {
    if (m.egg || !m.ability || !m.ability.name) return;
    const r = rows.get(normName(m.ability.name));
    if (r) r.mine.push(i);
    const e = entryOf(m);
    for (const name of new Set(((e && e.species.abilities) || []).filter(Boolean))) {
      const o = rows.get(normName(name));
      if (o && o !== r) o.could.push(i);
    }
  });
  return [...rows.values()].map(r => ({ ...r, species: r.normal.length + r.hidden.length }));
}

const SORTS = {
  name: (a, b) => porNome(a.name, b.name),
  species: (a, b) => b.species - a.species || porNome(a.name, b.name),
};

/**
 * @param {{ q?: string, mine?: ''|'has'|'could', slot?: ''|'normal'|'hidden', sort?: string }} f  A busca vale para o
 *   nome e a descrição; `slot`: comum (1ª/2ª) em alguma espécie ou só oculta.
 */
export function filterAbilities(rows, f) {
  const q = norm(f.q).trim();
  const out = rows.filter(r => (!q || r.search.includes(q) || norm(r.text).includes(q))
    && (!f.mine || (f.mine === 'has' ? r.mine.length : r.mine.length || r.could.length))
    && (!f.slot || (f.slot === 'normal' ? r.normal.length : !r.normal.length && r.hidden.length)));
  return out.sort(SORTS[f.sort] || SORTS.name);
}

/** Como trocar para esta habilidade no jogo: [etiqueta, explicação] (o item, ou só onde a espécie a tem). */
function swapHow(slot, free) {
  if (slot === 2) return free === 'patch' ? ['Ability Patch', t('oculta da espécie: dê um Ability Patch')] : [t('Oculta'), t('oculta da espécie')];
  return free ? ['Ability Capsule', t('habilidade {n} da espécie: dê uma Ability Capsule', { n: slot + 1 })] : [t('Habilidade {n}', { n: slot + 1 }), t('habilidade {n} da espécie', { n: slot + 1 })];
}

/** Os Pokémon do save que têm a habilidade e os que podem ter (a espécie tem em outro espaço), em grupos como os de meusDoGolpe. */
export function meusDaHabilidade(r, all, entryOf, free) {
  const linhas = (l, etiquetas) => [...l].sort((a, b) => (all[b].level || 0) - (all[a].level || 0)).map(i => ({ m: all[i], etiquetas: etiquetas(all[i]) }));
  const troca = m => {
    const e = entryOf(m), slot = e ? e.species.abilities.findIndex(x => x && normName(x) === r.key) : -1;
    return slot >= 0 ? [swapHow(slot, free)] : [];
  };
  return [
    { titulo: t('Têm'), linhas: linhas(r.mine, () => []) },
    { titulo: t('Podem ter'), nota: free ? t('A espécie tem esta habilidade em outro espaço; o item do jogo troca.') : t('A espécie tem esta habilidade em outro espaço.'), linhas: linhas(r.could, troca) },
  ];
}
