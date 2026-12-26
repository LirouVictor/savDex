// Junta os jogos numa página por espécie, golpe, habilidade e item. Só roda na geração das páginas.
//
// Uma página por nome, com os dados de todos os jogos dentro, e não uma por nome e por jogo: a conta por jogo passaria
// perto do limite de arquivos do Cloudflare Pages (20 mil por site) assim que entrasse outro idioma ou outro jogo.

import { JOGOS } from './jogos.js';
import { chave, endereco, chaveEspecie } from '../chave.js';
import { moveInfo, makeResolver } from '../../../src/parser/describe.js';
import { dexIds, evolutionHtml } from '../../../src/ui/dex.js';
import { evoMethod, unboundEvoMethod, soulgoldEvoMethod } from '../../../src/ui/evo-rom.js';
import { moveText, abilityText } from '../../../src/ui/tips.js';
import { speciesMon, genOf, isLegendary, femalePct, evolvesFn, statRanks } from '../../../src/pokedex/view.js';
import { bst } from '../../../src/pokedex/entries.js';
import { defenseWithAbility, abilityChangesDefense } from '../../../src/analysis.js';
import { wildHtml, wildPlaces, wildAncestor } from '../../../src/pokedex/wild.js';

export const BASE = '/dex/';
const nomeCompleto = sp => (sp.form ? `${sp.name} (${sp.form === '?' ? 'forma ?' : sp.form})` : sp.name);

// ---------- Espécies ----------

/** @type {Map<string, { chave, url, nome, forma, nat, jogos: Record<string, object> }>} */
export const ESPECIES = new Map();
/** Entrada da Pokédex de um jogo → a página dela. */
export const paginaDe = new Map();

// Os jogos dão nomes diferentes à mesma forma (Lycanroc "N" no Unbound, "Midnight" no Quetzal) e o SoulGold deixa
// algumas sem nome. Formas da mesma espécie com os mesmos tipos e stats, únicas nos dois jogos, são a mesma página.
const corpo = e => `${e.nat}|${[...e.species.types].sort().join('/')}|${e.species.baseStats.join(',')}`;
const corposUsados = new Map();
for (const j of JOGOS) {
  const vezes = new Map();
  for (const e of j.especies) if (e.species.form) vezes.set(corpo(e), (vezes.get(corpo(e)) || 0) + 1);
  for (const e of j.especies) {
    const sp = e.species;
    let k = chaveEspecie(sp);
    let url = endereco(sp.form ? `${sp.name} ${sp.form}` : sp.name);
    const semNome = sp.form === '?';
    const unico = sp.form && vezes.get(corpo(e)) === 1;
    if (semNome || !ESPECIES.has(k)) {
      const igual = unico ? corposUsados.get(corpo(e)) : null;
      if (igual && !igual.jogos[j.id]) k = igual.chave;
      else if (semNome) {
        let n = 1;
        while (ESPECIES.has(`${k}forma${n}`)) n++;
        k = `${k}forma${n}`; url = `${url}-forma-${n}`;
      }
    }
    let p = ESPECIES.get(k);
    if (!p) ESPECIES.set(k, p = { chave: k, url, nome: sp.name, forma: sp.form || null, nat: e.nat, jogos: {} });
    p.jogos[j.id] = e;
    paginaDe.set(e, p);
    if (unico && !corposUsados.has(corpo(e))) corposUsados.set(corpo(e), p);
  }
}

const porId = new Map(JOGOS.map(j => {
  const m = new Map();
  for (const e of j.especies) if (!m.has(e.id)) m.set(e.id, e); // no DS a forma padrão vem primeiro
  return [j.id, m];
}));
const posicao = new Map(JOGOS.map(j => [j.id, new Map(j.especies.map((e, i) => [e, i]))]));

const icone = sp => [sp.spriteId || 0, sp.hasIcon ? 1 : 0];
/** Espécie numa lista de "quem aprende" ou "quem tem": [endereço, nome, forma, sprite, tem ícone]. */
export const etiqueta = e => { const p = paginaDe.get(e); return [p.url, p.nome, p.forma, ...icone(e.species)]; };

/** Linhas da lista de Pokémon de um jogo, na ordem da Dex Nacional. */
export function linhasPokemon(j) {
  const evolui = evolvesFn(j.T, j.dex, j.especies);
  const habs = [];
  const idHab = new Map();
  const hab = a => { if (!idHab.has(a)) { idHab.set(a, habs.length); habs.push(a); } return idHab.get(a); };
  const linhas = j.especies.map(e => {
    const sp = e.species;
    return [...etiqueta(e), e.nat, sp.types, sp.baseStats, genOf(e.nat) ?? 0, (isLegendary(sp) ? 1 : 0) | (evolui && evolui(e) ? 2 : 0),
      [...new Set(sp.abilities.filter(Boolean))].map(hab), e.id];
  });
  return { linhas, habs };
}

function golpesDaEspecie(j, e, dic) {
  const { dex, T } = j;
  const idx = id => {
    const x = typeof id === 'number' ? moveInfo(id, T) : { name: String(id) };
    const p = GOLPES.get(chave(x.name));
    const linha = [p && p.jogos[j.id] ? p.url : null, x.name, x.type || null, x.category ?? null, x.power || 0];
    const k = JSON.stringify(linha);
    if (!dic.pos.has(k)) { dic.pos.set(k, dic.lista.length); dic.lista.push(linha); }
    return dic.pos.get(k);
  };
  const porNome = ids => [...new Set(ids || [])].map(idx).sort((a, b) => dic.lista[a][1].localeCompare(dic.lista[b][1]));
  const pid = dex.rom ? e.id : dexIds(speciesMon(e), dex).pid;
  const lv = (pid && dex.learn[pid]) || [];
  const nivel = [];
  for (let i = 1; i < lv.length; i += 2) nivel.push([lv[i], idx(lv[i + 1])]);
  const ensina = (dex.tutor && dex.tutor[e.id]) || [];
  return {
    fonte: dex.rom ? null : dex.versions[lv[0]] || null,
    nivel,
    tm: dex.tm ? ensina.filter(id => dex.tm[id]).map(id => [dex.tm[id], idx(id)]).sort((a, b) => a[0].localeCompare(b[0])) : [],
    tutor: porNome(dex.tm ? ensina.filter(id => !dex.tm[id]) : ensina),
    ovo: porNome(dex.egg && dex.egg[e.id]),
  };
}

const semInfo = html => html.replace(/<button[^>]*data-tip="i[^>]*>[\s\S]*?<\/button>/g, '');

/** A linha evolutiva do app, com cada Pokémon virando link para a página dele. */
function evolucaoHtml(j, e) {
  const ids = porId.get(j.id);
  return semInfo(evolutionHtml(speciesMon(e), j.dex, j.T)).replace(/<div ([^>]*class="evo-node[^>]*?) ?data-evo-id="(\d+)[^"]*">([\s\S]*?)<\/div>/g, (tudo, attrs, id, dentro) => {
    const alvo = ids.get(+id);
    return alvo ? `<a ${attrs} href="${BASE}pokemon/${paginaDe.get(alvo).url}/">${dentro}</a>` : tudo;
  });
}

const faixas = new Map(JOGOS.map(j => [j.id, statRanks(j.especies)]));

/** Tudo o que a página de uma espécie mostra: o que muda por jogo vai em `jogos`. */
export function paginaEspecie(p) {
  const dic = { lista: [], pos: new Map() };
  const jogos = {}, evolucao = {};
  for (const j of JOGOS) {
    const e = p.jogos[j.id];
    if (!e) continue;
    const sp = e.species, r = faixas.get(j.id), [a1, a2, oculta] = sp.abilities;
    const dano = {};
    for (const ab of [null, ...new Set(sp.abilities.filter(abilityChangesDefense))]) dano[ab ?? ''] = defenseWithAbility(sp.types, { types: j.T.types, chart: j.T.typechart }, ab);
    jogos[j.id] = {
      id: e.id, forma: sp.form || null, tipos: sp.types, stats: sp.baseStats, bst: bst(sp), sprite: sp.spriteId || 0,
      faixa: [0, 1, 2, 3, 4, 5].map(i => r.pct(i, sp.baseStats[i])), total: r.n,
      habilidades: [[a1, 'Habilidade 1'], [a2 !== a1 && a2, 'Habilidade 2'], [oculta !== a1 && oculta !== a2 && oculta, 'Oculta']]
        .filter(([a]) => a).map(([a, tipo]) => [HABILIDADES.get(chave(a)).url, a, tipo]),
      habilidadesProvaveis: !!sp.abilitiesProbable || !!j.gen && j.gen > 3,
      femeas: femalePct(sp), dano, golpes: golpesDaEspecie(j, e, dic),
    };
    evolucao[j.id] = evolucaoHtml(j, e);
  }
  const q = p.jogos.quetzal, TQ = JOGOS[0].T;
  const R = makeResolver(TQ);
  return {
    dados: { url: p.url, nome: p.nome, forma: p.forma, nat: p.nat, geracao: genOf(p.nat), lendario: isLegendary(Object.values(p.jogos)[0].species), jogos, golpes: dic.lista },
    evolucao,
    onde: q ? semInfo(wildHtml(q.id, TQ.quetzal, { nameOf: R.species })) : null,
    lugares: q ? wildPlaces(q.id).length || (wildAncestor(q.id, TQ.quetzal) != null ? 0 : null) : null,
  };
}

/** Outras formas da mesma espécie, para os links da página. */
export const outrasFormas = p => (p.nat == null ? [] : [...ESPECIES.values()].filter(o => o !== p && o.nat === p.nat))
  .map(o => [o.url, nomeCompleto({ name: o.nome, form: o.forma })]);

// ---------- Golpes ----------

export const GOLPES = new Map();
for (const j of JOGOS) for (const id of j.golpes) {
  const x = moveInfo(id, j.T);
  if (!x.known) continue;
  const k = chave(x.name);
  let p = GOLPES.get(k);
  if (!p) GOLPES.set(k, p = { chave: k, url: endereco(x.name), nome: x.name, jogos: {} });
  // Dois números com o mesmo nome no jogo (golpes repetidos por dentro): vale o que alguém aprende
  if (!p.jogos[j.id] || (!j.aprende.has(p.jogos[j.id].id) && j.aprende.has(id))) p.jogos[j.id] = { id, info: x };
}

const quemAprende = (j, id) => {
  const L = j.aprende.get(id), pos = posicao.get(j.id);
  if (!L) return { nivel: [], tutor: [], ovo: [] };
  return { nivel: L.lv.map(([e, n]) => [pos.get(e), n]), tutor: L.tutor.map(e => pos.get(e)), ovo: L.egg.map(e => pos.get(e)) };
};

export const linhasGolpes = j => [...GOLPES.values()].filter(p => p.jogos[j.id]).map(p => {
  const { id, info } = p.jogos[j.id], q = quemAprende(j, id);
  return [p.url, info.name, info.type, info.category, info.power || 0, info.accuracy || 0, info.pp || 0,
    new Set([...q.nivel.map(x => x[0]), ...q.tutor, ...q.ovo]).size];
}).sort((a, b) => a[1].localeCompare(b[1]));

export const AMOSTRA = 24;
/** As primeiras espécies de cada grupo já vão na página; o resto vem da lista do jogo quando a pessoa pede. */
const amostra = (j, grupos) => Object.fromEntries(grupos.flatMap(g => g.slice(0, AMOSTRA)).map(x => (Array.isArray(x) ? x[0] : x)).map(i => [i, etiqueta(j.especies[i])]));

export async function paginaGolpe(p) {
  const jogos = {};
  for (const j of JOGOS) {
    const g = p.jogos[j.id];
    if (!g) continue;
    const { type, category, power, accuracy, pp } = g.info;
    const { text, note } = await moveText(g.id, { game: j.texto, T: j.T });
    const quem = quemAprende(j, g.id);
    jogos[j.id] = { tipo: type, categoria: category, poder: power || 0, precisao: accuracy || 0, pp: pp || 0, texto: text, nota: note, tm: (j.dex.tm && j.dex.tm[g.id]) || null, quem };
  }
  const primeiro = JOGOS.find(j => jogos[j.id]);
  const q = jogos[primeiro.id].quem;
  return { url: p.url, nome: p.nome, jogos, amostra: { jogo: primeiro.id, especies: amostra(primeiro, [q.nivel, q.tutor, q.ovo]) } };
}

// ---------- Habilidades ----------

export const HABILIDADES = new Map();
for (const j of JOGOS) j.especies.forEach((e, i) => {
  const vistas = new Set();
  e.species.abilities.forEach((a, espaco) => {
    if (!a || vistas.has(chave(a))) return;
    vistas.add(chave(a));
    let p = HABILIDADES.get(chave(a));
    if (!p) HABILIDADES.set(chave(a), p = { chave: chave(a), url: endereco(a), nome: a, jogos: {} });
    const g = (p.jogos[j.id] ||= { comum: [], oculta: [] });
    g[espaco === 2 ? 'oculta' : 'comum'].push(i);
  });
});

export const linhasHabilidades = async j => Promise.all([...HABILIDADES.values()].filter(p => p.jogos[j.id]).sort((a, b) => a.nome.localeCompare(b.nome))
  .map(async p => [p.url, p.nome, p.jogos[j.id].comum.length + p.jogos[j.id].oculta.length, (await abilityText(p.nome, { game: j.texto })).text || '']));

export async function paginaHabilidade(p) {
  const jogos = {};
  for (const j of JOGOS) {
    const g = p.jogos[j.id];
    if (!g) continue;
    const { text, note } = await abilityText(p.nome, { game: j.texto });
    jogos[j.id] = { texto: text, nota: note, provavel: !!j.gen && j.gen > 3, quem: g };
  }
  const primeiro = JOGOS.find(j => jogos[j.id]);
  const q = jogos[primeiro.id].quem;
  return { url: p.url, nome: p.nome, jogos, amostra: { jogo: primeiro.id, especies: amostra(primeiro, [q.comum, q.oculta]) } };
}

// ---------- Itens ----------

// Onde cada tabela de evolução guarda o número do item: [método → itens]
const ITEM_QUETZAL = new Set([6, 7, 21, 22, 26, 27, 39, 40, 41]);
const ITEM_UNBOUND = new Set([6, 7, 24, 25, 34, 36, 39]);
const itensDaEvolucao = {
  quetzal: ([m, p]) => (ITEM_QUETZAL.has(m) ? [p] : []),
  unbound: ([m, p, , x]) => [...(ITEM_UNBOUND.has(m) ? [p] : []), ...(m === 35 || m === 36 ? [x] : [])],
  soulgold: ([m, p, , conds = []]) => [...(m === 3 ? [p] : []), ...conds.filter(c => c[0] === 7 || c[0] === 36).map(c => c[1])],
};
const textoDaEvolucao = {
  quetzal: (T, R) => ([m, p]) => evoMethod(m, p, T, R),
  unbound: T => ([m, p, , x]) => unboundEvoMethod(m, p, x, T),
  soulgold: T => evo => soulgoldEvoMethod(evo, T),
};

export const GRUPOS_ITEM = ['Poké Bolas', 'Berries', 'TM e HM', 'Usados para evoluir', 'Outros'];
const grupoDoItem = (nome, evolui) => (/ Ball$/.test(nome) && !/^(Iron|Light|Smoke) Ball$/.test(nome) ? 0 : / Berry$/.test(nome) ? 1 : /^(TM|HM)\d/.test(nome) ? 2 : evolui ? 3 : 4);

export const ITENS = new Map();
for (const j of JOGOS) {
  const evolui = new Map();
  const tabela = j.T[j.id];
  if (itensDaEvolucao[j.id]) {
    const texto = textoDaEvolucao[j.id](j.T, makeResolver(j.T));
    for (const [de, lista] of Object.entries(tabela.evolutions)) for (const evo of lista) for (const item of itensDaEvolucao[j.id](evo)) {
      const a = porId.get(j.id).get(+de), b = porId.get(j.id).get(evo[2]);
      if (!a || !b) continue; // forma só de aparência ou espécie que o jogo não tem
      if (!evolui.has(item)) evolui.set(item, []);
      evolui.get(item).push([etiqueta(a), etiqueta(b), texto(evo)]);
    }
  }
  const golpeDoTm = new Map(Object.entries(j.dex.tm || {}).map(([id, tm]) => [tm, moveInfo(+id, j.T).name]));
  j.itens.forEach((cru, id) => {
    if (!cru || /\?/.test(cru)) return; // itens sem nome na tabela do jogo
    const tm = /^(?:TM|HM)\d+/.exec(cru); // o SoulGold escreve o golpe no nome ("TM01 Work Up")
    const nome = tm ? tm[0] : cru;
    const k = chave(nome);
    if (!k) return;
    let p = ITENS.get(k);
    if (!p) ITENS.set(k, p = { chave: k, url: endereco(nome), nome, jogos: {} });
    const g = (p.jogos[j.id] ||= { ids: [], evolui: [], ensina: null });
    g.ids.push(id);
    g.evolui.push(...(evolui.get(id) || []));
    const golpe = tm && golpeDoTm.get(tm[0]);
    if (golpe) { const m = GOLPES.get(chave(golpe)); g.ensina = [m.url, golpe]; }
  });
}

export const linhasItens = j => [...ITENS.values()].filter(p => p.jogos[j.id]).map(p => {
  const n = p.jogos[j.id].evolui.length;
  return [p.url, p.nome, grupoDoItem(p.nome, n), n];
}).sort((a, b) => a[1].localeCompare(b[1], 'en', { numeric: true }));

export const paginaItem = p => ({ url: p.url, nome: p.nome, jogos: Object.fromEntries(Object.entries(p.jogos).map(([id, g]) => [id, { evolui: g.evolui, ensina: g.ensina }])) });
