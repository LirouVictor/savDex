// Gera as tabelas da Dex nacional por geração (src/nacional/*.json).
//
//   npm run dados
//
// Fontes: @pkmn/dex (dados do Pokémon Showdown, MIT) para os valores de cada geração, e os CSV do PokeAPI, num commit
// fixo, para sprites, itens fora de batalha, número dos TMs e golpes aprendidos em cada jogo. Nada de sets do Smogon.
// A lista de quem já pode ser usado no jogo de batalhas atual, no repositório do Showdown, diz quais megas novas já saíram.
// Confere as duas fontes entre si e para se não baterem.

import { mkdir, writeFile } from 'node:fs/promises';
import { Dex } from '@pkmn/dex';
import { chave } from '../src/chave.js';
import { emOrdemDoJogo } from '../../tools/ordem-golpes.mjs';

const COMMIT = 'acf7a9d3a061c6865648e8dc6ce970ae664962fc';
const CSV = `https://raw.githubusercontent.com/PokeAPI/pokeapi/${COMMIT}/data/v2/csv`;
const SHOWDOWN = '3d8b6ce765e3545403a6f0e69b916681716b59ee';
const LIBERADOS = `https://raw.githubusercontent.com/smogon/pokemon-showdown/${SHOWDOWN}/data/mods/champions/formats-data.ts`;
const SAIDA = new URL('../src/nacional/', import.meta.url);
const GERACOES = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const INGLES = '9';
const parar = m => { throw new Error(m); };

function lerCsv(texto) {
  const linhas = [];
  let campo = '', linha = [], aspas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (aspas) { if (c !== '"') campo += c; else if (texto[i + 1] === '"') { campo += '"'; i++; } else aspas = false; }
    else if (c === '"') aspas = true;
    else if (c === ',') { linha.push(campo); campo = ''; }
    else if (c === '\n') { linha.push(campo.replace(/\r$/, '')); linhas.push(linha); linha = []; campo = ''; }
    else campo += c;
  }
  if (campo || linha.length) linhas.push([...linha, campo]);
  const cab = linhas.shift();
  return linhas.map(l => Object.fromEntries(cab.map((k, i) => [k, l[i]])));
}
const baixar = async nome => {
  const r = await fetch(`${CSV}/${nome}.csv`);
  if (!r.ok) parar(`${nome}: HTTP ${r.status}`);
  return lerCsv(await r.text());
};
const NOMES = ['pokemon', 'pokemon_abilities', 'abilities', 'pokemon_species', 'pokemon_stats', 'pokemon_types', 'types', 'moves', 'move_names', 'pokemon_moves', 'version_groups', 'machines',
  'items', 'item_names', 'item_prose', 'item_flavor_text', 'item_game_indices', 'item_categories'];
const T = Object.fromEntries(await Promise.all(NOMES.map(async n => [n, await baixar(n)])));
const liberados = await fetch(LIBERADOS).then(r => (r.ok ? r.text() : parar(`lista do Showdown: HTTP ${r.status}`)));
/** A mega nova já pode ser usada em jogo? Sem a linha dela na lista, o formato do arquivo mudou. */
const liberada = id => { const b = new RegExp(`\\n\\t${id}: \\{([\\s\\S]*?)\\n\\t\\}`).exec(liberados) || parar(`${id}: fora da lista do Showdown`); return !b[1].includes('isNonstandard'); };
const agrupar = (l, k) => { const m = new Map(); for (const x of l) (m.get(x[k]) || m.set(x[k], []).get(x[k])).push(x); return m; };

const D = Object.fromEntries(GERACOES.map(g => [g, Dex.forGen(g)]));
const FORA = new Set(['CAP', 'Custom']);
/** Valor de cada geração, guardando só quando muda: [[geração, valor], …]. */
function versoes(de, ler) {
  const out = [];
  let anterior;
  for (const g of GERACOES) {
    if (g < de) continue;
    const v = ler(g), s = JSON.stringify(v);
    if (v == null || s === anterior) continue;
    out.push([g, v]);
    anterior = s;
  }
  return out;
}

// ---------- Golpes ----------

const CAT = { Physical: 0, Special: 1, Status: 2 };
const golpes = D[9].moves.all().filter(m => m.gen > 0 && !FORA.has(m.isNonstandard) && !/^Hidden Power ./.test(m.name)).map(m => {
  const na = g => D[g].moves.get(m.name);
  const especial = m.isMax ? (m.isMax === true ? 'max' : 'gmax') : m.isZ ? 'z' : null;
  const g = {
    n: m.name, num: m.num, g: m.gen, k: especial || undefined,
    v: versoes(m.gen, ge => { const x = na(ge); return [x.type.toLowerCase(), CAT[x.category], x.basePower, x.accuracy === true ? 0 : x.accuracy, x.pp, x.priority]; }),
    t: versoes(m.gen, ge => na(ge).shortDesc || na(ge).desc || null),
  };
  if (m.isNonstandard === 'LGPE') g.so = "Let's Go";
  else if (m.isNonstandard === 'Future') g.novo = 1;
  const fora = [8, 9].filter(ge => ge >= m.gen && na(ge).isNonstandard === 'Past');
  if (fora.length) g.fora = fora;
  if (!especial && m.gen <= 7 && !g.so) {
    const z = na(7).zMove;
    if (z) g.z = z.basePower ? z.basePower : z.boost ? { b: z.boost } : z.effect ? { e: z.effect } : 0;
  }
  if (!especial && m.gen <= 8 && !g.so) { const x = na(8); if (x.maxMove?.basePower && x.category !== 'Status') g.max = x.maxMove.basePower; }
  if (m.isMax && m.isMax !== true) g.de = m.isMax;
  return g;
}).sort((a, b) => a.n.localeCompare(b.n));
const posGolpe = new Map(golpes.map((m, i) => [chave(m.n), i]));
if (posGolpe.size !== golpes.length) parar('dois golpes com a mesma chave');
const golpeDaApi = new Map(T.move_names.filter(x => x.local_language_id === INGLES).map(x => [x.move_id, posGolpe.get(chave(x.name))]));

// ---------- Habilidades ----------

const habilidades = D[9].abilities.all().filter(a => a.gen > 0 && a.name !== 'No Ability' && !FORA.has(a.isNonstandard)).map(a => ({
  n: a.name, g: Math.max(3, a.gen), novo: a.isNonstandard === 'Future' ? 1 : undefined,
  t: versoes(Math.max(3, a.gen), g => { const x = D[g].abilities.get(a.name); return x.shortDesc || x.desc || null; }),
})).sort((a, b) => a.n.localeCompare(b.n));
const posHab = new Map(habilidades.map((a, i) => [a.n, i]));

// ---------- Espécies ----------

const daApi = new Map(T.pokemon.map(x => [x.identifier, x]));
const padraoDe = new Map(T.pokemon.filter(x => x.is_default === '1').map(x => [x.species_id, x]));
const idApi = s => s.normalize('NFD').replace(/[̀-ͯ'’.:%]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
const APELIDO = {
  'Tauros-Paldea-Combat': 'tauros-paldea-combat-breed', 'Tauros-Paldea-Blaze': 'tauros-paldea-blaze-breed', 'Tauros-Paldea-Aqua': 'tauros-paldea-aqua-breed',
  'Darmanitan-Galar': 'darmanitan-galar-standard', 'Greninja-Bond': 'greninja-battle-bond', 'Meowstic-F': 'meowstic-female', 'Meowstic-M-Mega': 'meowstic-male-mega',
  'Meowstic-F-Mega': 'meowstic-female-mega', "Oricorio-Pa'u": 'oricorio-pau', 'Rockruff-Dusk': 'rockruff-own-tempo', 'Minior-Meteor': 'minior-red-meteor', Minior: 'minior-red',
  'Necrozma-Dusk-Mane': 'necrozma-dusk', 'Necrozma-Dawn-Wings': 'necrozma-dawn', 'Toxtricity-Gmax': 'toxtricity-amped-gmax', 'Urshifu-Gmax': 'urshifu-single-strike-gmax',
  'Indeedee-F': 'indeedee-female', 'Basculegion-F': 'basculegion-female', 'Oinkologne-F': 'oinkologne-female', 'Squawkabilly-Yellow': 'squawkabilly-yellow-plumage',
  'Squawkabilly-White': 'squawkabilly-white-plumage', 'Squawkabilly-Blue': 'squawkabilly-blue-plumage', 'Ogerpon-Wellspring': 'ogerpon-wellspring-mask', 'Ogerpon-Hearthflame': 'ogerpon-hearthflame-mask',
  'Ogerpon-Cornerstone': 'ogerpon-cornerstone-mask', 'Ogerpon-Teal-Tera': 'ogerpon', 'Ogerpon-Wellspring-Tera': 'ogerpon-wellspring-mask',
  'Ogerpon-Hearthflame-Tera': 'ogerpon-hearthflame-mask', 'Ogerpon-Cornerstone-Tera': 'ogerpon-cornerstone-mask',
};
const naApi = s => (APELIDO[s.name] ? daApi.get(APELIDO[s.name]) : null) || daApi.get(idApi(s.name)) || (s.forme ? null : padraoDe.get(String(s.num)));
const STATS = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'];
const valores = x => [x.types.map(t => t.toLowerCase()), STATS.map(k => x.baseStats[k])];
const ESPACOS = ['0', '1', 'H', 'S'];
const habsDe = (x, g) => (g < 3 ? undefined : ESPACOS.map(k => (x.abilities[k] && posHab.has(x.abilities[k]) ? posHab.get(x.abilities[k]) : -1)));
const retrato = (s, de) => versoes(de, g => { const x = D[g].species.get(s.name); return x.exists ? [...valores(x), habsDe(x, g)] : null; });

const todas = D[9].species.all().filter(s => s.num > 0 && !FORA.has(s.isNonstandard) && s.isNonstandard !== 'LGPE');
const EMBUTIDA = /-(Mega(?:-[XYZ])?|Gmax|Primal)$/;
const igual = s => { const b = D[9].species.get(s.baseSpecies); return JSON.stringify([valores(s), s.abilities]) === JSON.stringify([valores(b), b.abilities]); };
// Fora: Totem (é a mesma espécie, só maior), as roupas do Pikachu e do Pichu, os tipos de Arceus e Silvally e formas que só mudam a aparência
const pagina = s => !EMBUTIDA.test(s.name) && (!s.forme || !(/Totem/.test(s.forme) || ['Pikachu', 'Pichu', 'Arceus', 'Silvally'].includes(s.baseSpecies) || igual(s)));
const LEND = new Set(['Restricted Legendary', 'Sub-Legendary', 'Mythical']);

const escolhidas = todas.filter(pagina).sort((a, b) => a.num - b.num || (a.forme ? 1 : 0) - (b.forme ? 1 : 0) || a.gen - b.gen);
const posEsp = new Map(escolhidas.map((s, i) => [s.name, i]));
const semSprite = [];
const spriteDe = s => { const x = naApi(s); if (!x) { semSprite.push(s.name); return 0; } return +x.id; };
const NOME_CERTO = { 'Nidoran-F': 'Nidoran♀', 'Nidoran-M': 'Nidoran♂' };
const especies = escolhidas.map(s => {
  const base = D[9].species.get(s.baseSpecies), api = naApi(s);
  const e = {
    n: NOME_CERTO[s.baseSpecies] || s.baseSpecies, f: s.forme || undefined, num: s.num, g: s.gen, sp: spriteDe(s),
    fem: s.gender === 'N' ? null : s.gender === 'F' ? 100 : s.gender === 'M' ? 0 : s.genderRatio.F * 100,
    ovo: s.eggGroups, kg: s.weightkg, m: api ? +api.height / 10 : undefined,
    lend: (s.tags.length ? s.tags : base.tags).some(t => LEND.has(t)) ? 1 : undefined,
    v: retrato(s, s.gen),
  };
  const evo = {};
  if (s.prevo && posEsp.has(s.prevo)) evo.de = posEsp.get(s.prevo);
  if (s.evoType) evo.t = s.evoType;
  if (s.evoLevel) evo.nv = s.evoLevel;
  if (s.evoItem) evo.item = s.evoItem;
  if (s.evoMove) evo.golpe = s.evoMove;
  if (s.evoCondition) evo.cond = s.evoCondition;
  if (evo.de != null) e.evo = evo;
  return e;
});

const nomeHabApi = new Map(T.abilities.map(x => [x.id, chave(x.identifier)]));
const habApi = new Map(T.pokemon_abilities.filter(x => x.slot === '1').map(x => [x.pokemon_id, nomeHabApi.get(x.ability_id)]));
const pedrasEmJogo = new Set();
// Mega, Primal e Gigantamax entram na página de quem se transforma
// A forma que vira mega, quando não é a normal
const DE_FORMA = { 'Floette-Mega': 'Floette-Eternal', 'Zygarde-Mega': 'Zygarde-Complete' };
for (const s of todas.filter(x => EMBUTIDA.test(x.name))) {
  const dono = posEsp.get(DE_FORMA[s.name]) ?? posEsp.get(s.name.replace(EMBUTIDA, '')) ?? (/^(Meowstic-M|Tatsugiri-Curly)-Mega$/.test(s.name) ? posEsp.get(s.baseSpecies) : undefined);
  if (dono == null) continue; // a mesma mega em outra cor
  const [, tipo] = EMBUTIDA.exec(s.name), gmax = tipo === 'Gmax';
  const de = gmax ? 8 : s.gen;
  const x = { k: gmax ? 'gmax' : tipo === 'Primal' ? 'primal' : 'mega', n: tipo, g: de, sp: spriteDe(s), v: retrato(s, de), item: s.requiredItem || undefined };
  if (!gmax) {
    x.kg = s.weightkg; x.m = +naApi(s).height / 10;
    // A mega nunca muda o HP: se mudou, a forma de origem está errada
    if (x.v.at(-1)[1][1][0] !== especies[dono].v.at(-1)[1][1][0]) parar(`${s.name}: HP diferente do de ${especies[dono].n}`);
  }
  if (s.isNonstandard === 'Future') {
    // Já em jogo e com a mesma habilidade no PokeAPI: confirmada. Senão, a tela diz "provável".
    if (!liberada(s.id)) x.novo = 1;
    else if (habApi.get(String(x.sp)) !== chave(s.abilities[0])) parar(`${s.name}: habilidade ${s.abilities[0]} no Showdown e ${habApi.get(String(x.sp))} no PokeAPI`);
    else { delete habilidades[posHab.get(s.abilities[0])].novo; pedrasEmJogo.add(s.requiredItem); }
  }
  if (s.requiredMove) x.golpe = s.requiredMove;
  if (gmax) x.golpe = s.canGigantamax || golpes.find(m => m.de === s.name.replace(/-Gmax$/, ''))?.n || golpes.find(m => m.de === s.baseSpecies)?.n;
  (especies[dono].x ||= []).push(x);
}
if (semSprite.length) parar(`sem par no PokeAPI: ${semSprite.join(', ')}`);

// As duas fontes têm de concordar em tipos e stats da geração mais recente
const NOME_TIPO = new Map(T.types.map(x => [x.id, x.identifier]));
const stApi = agrupar(T.pokemon_stats, 'pokemon_id'), tyApi = agrupar(T.pokemon_types, 'pokemon_id');
const difere = [];
for (const e of [...especies, ...especies.flatMap(p => (p.x || []).map(x => ({ ...x, n: `${p.n} ${x.n}` })))]) {
  const [tipos, stats] = e.v.at(-1)[1], id = String(e.sp);
  if (/-Tera$/.test(e.f || '')) continue; // sem linha própria no PokeAPI
  const st = stApi.get(id).sort((a, b) => a.stat_id - b.stat_id).slice(0, 6).map(x => +x.base_stat);
  const ty = tyApi.get(id).sort((a, b) => a.slot - b.slot).map(x => NOME_TIPO.get(x.type_id));
  if (st.join() !== stats.join() || ty.join() !== tipos.join()) difere.push(`${e.n} ${e.f || ''}: ${stats} ${tipos} × ${st} ${ty}`);
}
if (difere.length) parar(`Showdown e PokeAPI discordam:\n${difere.join('\n')}`);

// ---------- Golpes aprendidos ----------

// Um jogo por geração, para a lista ser a de um jogo de verdade; o seguinte só entra para quem não está no primeiro
const JOGOS = { 1: [2, 1], 2: [4, 3], 3: [6, 7, 5], 4: [10, 9, 8], 5: [14, 11], 6: [16, 15], 7: [18, 17], 8: [20, 23, 24], 9: [25, 30] };
const NOME_JOGO = { 1: 'Red e Blue', 2: 'Yellow', 3: 'Gold e Silver', 4: 'Crystal', 5: 'Ruby e Sapphire', 6: 'Emerald', 7: 'FireRed e LeafGreen', 8: 'Diamond e Pearl', 9: 'Platinum',
  10: 'HeartGold e SoulSilver', 11: 'Black e White', 14: 'Black 2 e White 2', 15: 'X e Y', 16: 'Omega Ruby e Alpha Sapphire', 17: 'Sun e Moon', 18: 'Ultra Sun e Ultra Moon',
  20: 'Sword e Shield', 23: 'Brilliant Diamond e Shining Pearl', 24: 'Legends: Arceus', 25: 'Scarlet e Violet', 30: 'Legends: Z-A' };
const METODO = { 1: 0, 4: 1, 3: 2, 2: 3, 6: 3 };
const b36 = n => n.toString(36);
const porMon = new Map();
for (const x of T.pokemon_moves) {
  const m = golpeDaApi.get(x.move_id);
  if (m === undefined || !NOME_JOGO[x.version_group_id]) continue;
  const k = `${x.pokemon_id}|${x.version_group_id}`;
  const l = porMon.get(k) || porMon.set(k, [[], new Set(), new Set(), new Set()]).get(k);
  const onde = METODO[x.pokemon_move_method_id];
  if (onde === undefined) continue;
  if (onde === 0) l[0].push(x); else l[onde].add(m);
}
/** "nível.golpe nível.golpe;tm tm;tutor;ovo", tudo em base 36: centenas de milhares de pares num arquivo só. */
const juntar = (l, reserva) => [[...new Set(emOrdemDoJogo(l[0], reserva).map(x => `${b36(+x.level)}.${b36(golpeDaApi.get(x.move_id))}`))], ...[1, 2, 3].map(i => [...l[i]].sort((a, b) => a - b).map(b36))].map(x => x.join(' ')).join(';');
especies.forEach((e, i) => {
  const ap = {}, presente = [];
  // Forma de batalha sem lista própria (Tera da Ogerpon, Zen Mode): a página usa a da forma normal
  for (const g of GERACOES) {
    if (g < e.g) continue;
    const vg = JOGOS[g].find(v => porMon.has(`${e.sp}|${v}`));
    if (vg) ap[g] = [vg, juntar(porMon.get(`${e.sp}|${vg}`), JOGOS[g].filter(v => v !== vg).map(v => porMon.get(`${e.sp}|${v}`)?.[0]).find(Boolean))];
    const no = D[g].species.get(escolhidas[i].name);
    if (g < 8 || vg || !no.isNonstandard) presente.push(g);
  }
  e.ap = ap;
  const fora = GERACOES.filter(g => g >= e.g && !presente.includes(g));
  if (fora.length) e.fora = fora;
});
const semGolpe = especies.filter(e => !Object.keys(e.ap).length).map(e => `${e.n}-${e.f}`);

// ---------- Itens ----------

const geracaoDoVg = new Map(T.version_groups.map(x => [x.id, +x.generation_id]));
const juntas = (l, k, ler) => { const m = new Map(); for (const x of l) (m.get(x[k]) || m.set(x[k], new Set()).get(x[k])).add(ler(x)); return m; };
const indices = juntas(T.item_game_indices, 'item_id', x => +x.generation_id);
const flavor = agrupar(T.item_flavor_text.filter(x => x.language_id === INGLES), 'item_id');
const maquinas = agrupar(T.machines, 'item_id');
const prosa = new Map(T.item_prose.filter(x => x.local_language_id === INGLES).map(x => [x.item_id, x.short_effect]));
const nomeItem = new Map(T.item_names.filter(x => x.local_language_id === INGLES).map(x => [x.item_id, x.name]));
const categoria = new Map(T.item_categories.map(x => [x.id, x.identifier]));
const limpar = s => s && s.replace(/\[([^\]]*)\]\{\w+:([^}]*)\}/g, (_, a, b) => a || b.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())).replace(/[\n\f\u00ad]+/g, ' ').replace(/\s+/g, ' ').trim();
const doShowdown = new Map(D[9].items.all().filter(i => i.gen > 0 && !FORA.has(i.isNonstandard)).map(i => [chave(i.name), i]));
const GRUPO = { 'standard-balls': 0, 'special-balls': 0, 'apricorn-balls': 0, healing: 1, 'status-cures': 1, revival: 1, 'pp-recovery': 1, evolution: 3, 'mega-stones': 6, 'z-crystals': 7, 'all-machines': 8,
  vitamins: 5, 'nature-mints': 5, 'species-candies': 5, 'effort-training': 5, training: 5, 'held-items': 4, choice: 4, 'bad-held-items': 4, plates: 4, 'species-specific': 4, 'type-enhancement': 4, jewels: 4, memories: 4, scarves: 4,
  'plot-advancement': 9, gameplay: 9, 'event-items': 9, 'apricorn-box': 9 };
const itens = new Map();
for (const x of T.items) {
  const nome = nomeItem.get(x.id), cat = categoria.get(x.category_id);
  if (!nome || cat === 'unused' || /^\?+$/.test(nome)) continue;
  const k = chave(nome);
  if (!k) continue;
  const it = itens.get(k) || itens.set(k, { n: nome, id: x.identifier, c: / Berry$/.test(nome) ? 2 : GRUPO[cat] ?? 10, gs: new Set(), tm: {}, api: [] }).get(k);
  for (const g of indices.get(x.id) || []) it.gs.add(g);
  for (const f of flavor.get(x.id) || []) { it.gs.add(geracaoDoVg.get(f.version_group_id)); if (f.version_group_id === '30') it.za = true; }
  const jogos = maquinas.get(x.id) || [];
  for (const m of jogos) it.gs.add(geracaoDoVg.get(m.version_group_id));
  for (const g of GERACOES) {
    const vg = JOGOS[g].find(v => jogos.some(m => m.version_group_id === String(v)));
    const m = vg && golpeDaApi.get(jogos.find(j => j.version_group_id === String(vg)).move_id);
    if (m !== undefined && vg) it.tm[g] = [vg, m];
  }
  const ultimo = (flavor.get(x.id) || []).sort((a, b) => a.version_group_id - b.version_group_id).at(-1);
  // O texto dos Dynamax Crystals vem com variáveis do jogo que o PokeAPI não resolveu
  it.api.push(cat === 'dynamax-crystals' ? 'Causes a specific Max Raid Battle at the Watchtower Lair.' : limpar(prosa.get(x.id)) || limpar(ultimo?.flavor_text) || null);
}
for (const [k, i] of doShowdown) if (!itens.has(k)) itens.set(k, { n: i.name, id: null, c: i.megaStone ? 6 : i.zMove ? 7 : / Berry$/.test(i.name) ? 2 : 4, gs: new Set(), tm: {}, api: [] });
const listaItens = [...itens].map(([k, it]) => {
  const s = doShowdown.get(k);
  // O índice do PokeAPI é o da tabela interna do jogo, que guarda itens que a geração não usa mais (Mega Stones na 8), e
  // junta itens que mudaram de nome (Berry e Oran Berry). Onde o Showdown conhece o item, vale ele; num TM, a lista de TMs.
  if (s) it.gs = new Set(GERACOES.filter(g => { const x = D[g].items.get(s.name); return x.exists && x.gen <= g && (!x.isNonstandard || (g === 9 && x.isNonstandard !== 'Past')); }));
  // O Showdown segue Scarlet/Violet, sem Mega; em Legends: Z-A as Mega Stones voltaram, e o PokeAPI tem o texto delas de lá
  if (s?.megaStone && it.za) it.gs.add(9);
  if (!s && it.c === 8 && Object.keys(it.tm).length) it.gs = new Set(Object.keys(it.tm).map(Number));
  const gs = [...it.gs].sort((a, b) => a - b);
  const out = { n: it.n, id: it.id || undefined, c: it.c, gs };
  if (s && it.c === 10) out.c = 4;
  if (Object.keys(it.tm).length) out.tm = it.tm;
  out.t = s ? versoes(gs[0] ?? s.gen, g => { const x = D[g].items.get(s.name); return x.exists && x.gen <= g ? x.shortDesc || x.desc || null : null; }) : [];
  if (!out.t.length) { const t = it.api.find(Boolean); if (t) out.t = [[gs[0] ?? 9, t]]; }
  if (s?.isNonstandard === 'Future' && !pedrasEmJogo.has(s.name)) out.novo = 1;
  if (typeof s?.zMove === 'string') out.z = [posGolpe.get(chave(s.zMove)), posGolpe.get(chave(s.zMoveFrom))];
  else if (s?.zMove) out.z = [golpes.findIndex(m => m.k === 'z' && m.v[0][1][0] === s.zMoveType.toLowerCase() && D[9].moves.get(m.n).isZ === s.id)];
  return out;
}).filter(i => i.gs.length).sort((a, b) => a.n.startsWith('★') - b.n.startsWith('★') || a.n.localeCompare(b.n, 'en', { numeric: true }));

// ---------- Tipos ----------

const TIPOS = ['normal', 'fire', 'water', 'electric', 'grass', 'ice', 'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'];
const VEZES = { 0: 1, 1: 2, 2: 0.5, 3: 0 };
const maiuscula = t => t[0].toUpperCase() + t.slice(1);
/** tabela[ataque][defesa] */
const tipos = versoes(1, g => {
  const existe = t => D[g].types.get(maiuscula(t)).exists && !D[g].types.get(maiuscula(t)).isNonstandard;
  return TIPOS.map(a => TIPOS.map(d => (existe(a) && existe(d) ? VEZES[D[g].types.get(maiuscula(d)).damageTaken[maiuscula(a)]] : null)));
});

if (new Set(especies.map(e => e.num)).size !== 1025) parar('faltou alguma das 1025 espécies');
await mkdir(SAIDA, { recursive: true });
const linhas = l => `[\n${l.map(x => JSON.stringify(x)).join(',\n')}\n]\n`; // uma linha por registro, para o diff do git ser legível
await Promise.all([
  writeFile(new URL('especies.json', SAIDA), linhas(especies)),
  writeFile(new URL('golpes.json', SAIDA), linhas(golpes)),
  writeFile(new URL('habilidades.json', SAIDA), linhas(habilidades)),
  writeFile(new URL('itens.json', SAIDA), linhas(listaItens)),
  writeFile(new URL('tipos.json', SAIDA), `${JSON.stringify({ tipos: TIPOS, tabelas: tipos })}\n`),
  writeFile(new URL('fonte.json', SAIDA), `${JSON.stringify({ pokeapi: COMMIT, showdown: SHOWDOWN, jogos: NOME_JOGO }, null, 1)}\n`),
]);
const conta = k => especies.flatMap(e => e.x || []).filter(x => x.k === k).length;
console.log(`${especies.length} páginas de Pokémon (${especies.filter(e => e.f).length} formas), ${conta('mega')} megas, ${conta('primal')} primais, ${conta('gmax')} Gigantamax`);
console.log(`${golpes.length} golpes, ${habilidades.length} habilidades, ${listaItens.length} itens, ${tipos.length} tabelas de tipos`);
if (semGolpe.length) console.log(`sem lista própria de golpes: ${semGolpe.join(', ')}`);
