#!/usr/bin/env node
// Gera as tabelas dos hacks feitos sobre o pokeemerald-expansion, lidas da ROM do jogador: um gerador só para a
// família. Os jogos estão em EXPANSION_GAMES. (O SoulGold é anterior a este script, tem formato próprio e o
// gerador dele: build-soulgold.mjs.)
//
// A ROM NUNCA vai para o repositório (fica em fixtures/rom/, fora do git). Daqui só saem nomes e números.
//
// Onde estão as coisas:
//   - Bloco "RHHEXP" perto do começo da ROM: versão do expansion, quantos golpes, espécies, habilidades e itens há, e
//     onde estão as habilidades.
//   - Cabeçalho da Game Freak (posições fixas): espécies 0x1BC, itens 0x1C8, golpes 0x1CC e as posições do save
//     (tamanho dos blocos, equipe, flags, Pokédex), conferidas aqui com as que src/parser/expansion.js usa.
//   - O tamanho de cada registro muda com a versão: sai da distância entre dois nomes conhecidos.
//   - TM/HM: o golpe está no id secundário do item (1.10) ou numa lista de pares item + golpe (1.17).
//   - Lugares: tabela com Littleroot Town e Oldale Town em sequência (ou New Bark Town e Cherrygrove City, no Heart and Soul).
// Evoluções: o 1.10 usa um método por jeito de evoluir; os mais novos, método + condições. Saem todas no
// formato novo, o mesmo do soulgold.json, para o app ter um texto só (expansionEvoMethod, src/ui/evo-rom.js).
// Formas: a da PokeAPI (sprite, nome no Showdown) pela Dex Nacional + tipos + stats.
// Se algo não bater, o script para sem gravar.
//
// Uso: npm run expansion -- <id do jogo> [rom.gba]   (precisa de rede para a PokeAPI)

import { readFile, readdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { decodeText, encodeText } from '../src/parser/charset.js';
import { EXPANSION_GAMES } from '../src/parser/expansion.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'src/data');
const PAPI = 'https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv';
// O mesmo commit de ICON_COMMIT (src/ui/sprites.js): a pasta sumiu da versão atual
const ICONS = 'https://raw.githubusercontent.com/PokeAPI/sprites/ba403973fdf9d0ac59175813861e6a1f8ed5020c/sprites/pokemon/versions/generation-viii/icons';
const FORMS = path.join(ROOT, 'tools/expansion-forms.json'), LAST_FORM = 1488;
const ROM_BASE = 0x08000000;
const ROM_TYPES = [null, 'normal', 'fighting', 'flying', 'poison', 'ground', 'rock', 'bug', 'ghost', 'steel', null,
  'fire', 'water', 'grass', 'electric', 'psychic', 'ice', 'dragon', 'dark', 'fairy', null];
const LAST_ICON = 898, IF_FRIENDSHIP = 3, IF_IN_MAPSEC = 18, LAST_CONDITION = 38;
const ABILITY_SIZE = 28; // nome (20) + ponteiro da descrição + valor e marcas

const id = process.argv[2];
const G = EXPANSION_GAMES[id];
const fail = msg => { throw new Error(`${G ? G.name : 'expansion'}: ${msg}`); };
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');

async function findRom() {
  if (process.argv[3]) return process.argv[3];
  const dir = path.join(ROOT, 'fixtures/rom');
  const gba = (await readdir(dir).catch(() => [])).find(f => f.toLowerCase().includes(id) && f.endsWith('.gba'));
  return gba ? path.join(dir, gba) : fail(`não achei a ROM. Coloque o .gba em fixtures/rom/ (nome com "${id}") ou passe o caminho`);
}
async function get(url) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`${r.status} ${url}`);
      return await r.text();
    } catch (e) {
      if (i >= 3) throw e;
      await new Promise(res => setTimeout(res, 1000 * 2 ** i));
    }
  }
}
function csv(text) {
  const [head, ...rows] = text.trim().split(/\r?\n/);
  const keys = head.split(',');
  return rows.map(line => Object.fromEntries(line.split(',').map((c, i) => [keys[i], c])));
}
const exists = async url => { try { return (await fetch(url, { method: 'HEAD' })).ok; } catch { return false; } };

// Método do 1.10 (enum EVO_*, o mesmo que o Quetzal mantém) → [método, parâmetro, alvo, condições] do expansion atual
function modernEvolution(method, p, to, dark) {
  const e = (m, v = 0, ...conds) => [m, v, to, ...(conds.length ? [conds] : [])];
  const LEVEL = 1, TRADE = 2, ITEM = 3, BATTLE_END = 7, FRIENDSHIP = [3, 160, 0];
  const DAY = [2, 3, 0], NIGHT = [1, 3, 0], DUSK = [1, 2, 0], MALE = [0, 0, 0], FEMALE = [0, 254, 0], RANDOM = [8, 0, 0];
  switch (method) {
    case 1: return e(LEVEL, 0, FRIENDSHIP);
    case 2: return e(LEVEL, 0, FRIENDSHIP, DAY);
    case 3: return e(LEVEL, 0, FRIENDSHIP, NIGHT);
    case 4: case 13: return e(LEVEL, p);
    case 5: return e(TRADE);
    case 6: return e(TRADE, 0, [7, p, 0]);
    case 7: return e(ITEM, p);
    case 8: return e(LEVEL, p, [4, 0, 0]);
    case 9: return e(LEVEL, p, [5, 0, 0]);
    case 10: return e(LEVEL, p, [6, 0, 0]);
    case 11: case 12: return e(LEVEL, p, RANDOM);
    case 15: return e(LEVEL, 0, [11, p, 0]);
    case 16: return e(LEVEL, p, FEMALE);
    case 17: return e(LEVEL, p, MALE);
    case 18: return e(LEVEL, p, NIGHT);
    case 19: return e(LEVEL, p, DAY);
    case 20: return e(LEVEL, p, DUSK);
    case 21: return e(LEVEL, 0, [7, p, 0], DAY);
    case 22: return e(LEVEL, 0, [7, p, 0], NIGHT);
    case 23: return e(LEVEL, 0, [19, p, 0]);
    case 24: return e(LEVEL, 0, FRIENDSHIP, [23, p, 0]);
    case 25: return e(LEVEL, 0, [IF_IN_MAPSEC, p, 0]);
    case 26: return e(ITEM, p, MALE);
    case 27: return e(ITEM, p, FEMALE);
    case 28: return e(LEVEL, p, [22, 3, 0]);
    case 29: return e(LEVEL, 0, [16, p, 0]);
    case 30: return e(LEVEL, p, [21, dark, 0]);
    case 31: return e(TRADE, 0, [20, p, 0]);
    case 32: return e(LEVEL, 0, [17, p, 0]);
    case 33: return e(LEVEL, p, [25, 0, 0]);
    case 34: return e(LEVEL, p, [26, 0, 0]);
    case 35: return e(BATTLE_END, 0, [29, p, 0]);
    case 39: return e(ITEM, p, NIGHT);
    case 40: return e(ITEM, p, DAY);
    case 41: return e(LEVEL, 0, [7, p, 0]);
    case 42: return e(LEVEL, p, [22, 18, 0]);
    case 43: case 44: return e(LEVEL, 0, [19, p, 0], RANDOM);
    case 45: case 46: return e(LEVEL, p, RANDOM);
    default: return fail(`método de evolução ${method} sem correspondência`);
  }
}

// O Heart and Soul escreve tudo em maiúsculas (BULBASAUR): fica a grafia de outro jogo da família, ou só a inicial maiúscula
let spelling = new Map();
const proper = name => {
  if (!name || /[a-zà-ÿ]/.test(name.replace(/é/g, '')) || !/[A-Z]{2}/.test(name) || /^(TM|HM|PP)\d*$/.test(name)) return name;
  return spelling.get(name.toUpperCase()) || name.toLowerCase().replace(/(^|[\s-])([a-z])/g, (m, a, b) => a + b.toUpperCase());
};

function tables(rom) {
  const u16 = o => rom.readUInt16LE(o), u32 = o => rom.readUInt32LE(o);
  const ptr = o => { const v = u32(o); return v >= ROM_BASE && v < ROM_BASE + rom.length ? v - ROM_BASE : -1; };
  // Quebras de linha (0xFA, 0xFB, 0xFE) viram espaço
  const text = (o, len) => decodeText(rom.subarray(o, o + len).map(b => (b === 0xFA || b === 0xFB || b === 0xFE ? 0 : b)), 0, len).replace(/’/g, "'").replace(/\s+/g, ' ').trim();
  const code = rom.toString('latin1', 0xAC, 0xB0);
  if (code !== G.code) fail(`código ${code} em vez de ${G.code}`);

  const x = rom.indexOf('RHHEXP');
  if (x < 0 || x > 0x400) fail('sem o bloco RHHEXP: não é do pokeemerald-expansion 1.10 ou mais novo');
  const X = { version: `${rom[x + 6]}.${rom[x + 7]}.${rom[x + 8]}`, moves: u16(x + 10) - 1, species: u16(x + 12) - 1, abilities: u16(x + 14) - 1, abil: ptr(x + 16), items: u16(x + 20) - 1 };
  const H = { species: ptr(0x1BC), items: ptr(0x1C8), moves: ptr(0x1CC) };
  if (Object.values(H).some(v => v < 0)) fail('cabeçalho sem as tabelas esperadas');

  // Posições do save: as do leitor precisam ser as desta ROM
  const L = G.save;
  const dexBytes = L.dexBytes ?? Math.ceil(L.dexBits / 8);
  const same = { sb2: u32(0x188), sb1: u32(0x18C), partyCount: u32(0x190), party: u32(0x194), flags: u32(0x150), seen: u32(0x15C), caught: u32(0x15C) + dexBytes, ...(L.dexBytes ? {} : { dexBits: u32(0x170) & 0xFFFF }) };
  if (u32(0x1EC)) same.money = u32(0x1EC) - 8; // o Generation 3 Evolved deixa este campo zerado
  const off = Object.keys(same).filter(k => same[k] !== L[k]);
  if (off.length) fail(`posições do save diferentes das de src/parser/expansion.js: ${off.map(k => `${k} 0x${same[k].toString(16)}`).join(', ')}`);

  // Tamanho do registro: onde o segundo nome conhecido aparece
  const stride = (label, nameAt, first, second) => {
    for (let s = 16; s <= 512; s += 4) if (norm(nameAt(s)) === norm(first) && norm(nameAt(2 * s)) === norm(second)) return s;
    return fail(`${label} fora do lugar`);
  };
  const NAME = 0x2C;
  const sSize = stride('espécies', s => text(H.species + s + NAME, 13), 'Bulbasaur', 'Ivysaur');
  const at = i => H.species + i * sSize;
  const info = i => {
    const o = at(i);
    return {
      name: proper(text(o + NAME, 13)), stats: [0, 1, 2, 4, 5, 3].map(k => rom[o + k]), types: [ROM_TYPES[rom[o + 6]], ROM_TYPES[rom[o + 7]]],
      gender: rom[o + 0x12], growth: rom[o + 0x15], abilities: [0x18, 0x1A, 0x1C].map(k => u16(o + k)), national: u16(o + 0x3C),
    };
  };
  if ([1, 2, 3, 150, 251].some(n => info(n).national !== n)) fail('número da Dex Nacional fora do lugar');

  const named = o => (ptr(o) >= 0 ? text(ptr(o), 24) : '');
  const mSize = stride('golpes', s => named(H.moves + s), 'Pound', 'Karate Chop');
  const raw = i => { const o = H.moves + i * mSize, a = u16(o + 10); return { name: proper(named(o)), type: ROM_TYPES[a & 31], cat: (a >> 5) & 3, power: a >> 7, accuracy: u16(o + 12) & 0x7F, pp: rom[o + 14] }; };
  const firstCat = raw(1).cat; // 0 no 1.10; nos novos o 0 é "nenhuma"
  const move = i => { const m = raw(i); return { ...m, category: Math.max(0, m.cat - firstCat) }; };

  const inline = o => text(o + 20, 20);
  const byPtr = ptr(H.items + 20) >= 0;
  const itemName = byPtr ? o => named(o + 20) : inline;
  const iSize = stride('itens', s => itemName(H.items + s), 'Poké Ball', 'Great Ball');
  const item = i => ({ name: proper(itemName(H.items + i * iSize)), secondary: u16(H.items + i * iSize + 4) });

  const ability = i => proper(text(X.abil + i * ABILITY_SIZE, 20));
  const abilityDesc = i => { const p = ptr(X.abil + i * ABILITY_SIZE + 20); return p < 0 ? '' : text(p, 200); };
  if (norm(ability(1)) !== 'stench' || norm(ability(2)) !== 'drizzle') fail('habilidades fora do lugar');

  // Golpe novo pode vir depois dos Z-Moves, fora da contagem do bloco (Generation 3 Evolved): vale até onde a tabela tem nome
  let lastMove = X.moves;
  while (named(H.moves + (lastMove + 1) * mSize) && raw(lastMove + 1).type) lastMove++;

  // Ponteiros dos golpes e das evoluções: o Heart and Soul tem um campo a mais antes deles. Vale onde o Bulbasaur vira Ivysaur no Nv. 16
  const extra = [0, 4].find(k => { const p = ptr(at(1) + 0xA0 + k); return p >= 0 && u16(p + 2) === 16 && u16(p + 4) === 2; });
  if (extra === undefined) fail('evoluções fora do lugar');
  const LEARNSET = 0x94 + extra, TEACHABLE = 0x98 + extra, EGG = 0x9C + extra, EVOLUTIONS = 0xA0 + extra;

  const learnset = i => {
    const p = ptr(at(i) + LEARNSET); if (p < 0) return null;
    const out = [];
    for (let k = 0; k < 200; k++) { const mv = u16(p + 4 * k); if (mv === 0xFFFF) return out; if (!mv || mv > lastMove) fail(`golpe ${mv} nos golpes por nível da espécie ${i}`); out.push(u16(p + 4 * k + 2), mv); }
    return fail(`golpes por nível da espécie ${i} sem fim`);
  };
  const moveList = (i, o) => {
    const p = ptr(at(i) + o); if (p < 0) return null;
    const out = [];
    for (let k = 0; k < 500; k++) { const mv = u16(p + 2 * k); if (mv === 0xFFFF) return out; if (!mv || mv > lastMove) fail(`golpe ${mv} na lista ${o.toString(16)} da espécie ${i}`); out.push(mv); }
    return fail(`lista de golpes da espécie ${i} sem fim`);
  };
  const oldEvo = u16(ptr(at(1) + EVOLUTIONS) + 8) === 0xFFFF && u16(ptr(at(1) + EVOLUTIONS)) === 4; // Bulbasaur, Nv. 16
  const darkType = ROM_TYPES.indexOf('dark');
  // O fim da lista de condições muda com a versão (39; 40 no Generation 3 Evolved): é o que vem depois da amizade do Golbat
  const golbat = oldEvo ? -1 : ptr(ptr(at(42) + EVOLUTIONS) + 8);
  const conditionsEnd = oldEvo ? 0 : u16(golbat + 8);
  // O Generation 3 Evolved pôs uma condição no lugar da 37 (só o Gimmighoul usa; não sabemos o que confere): vira a 39, sem texto próprio, e as
  // duas empurradas por ela voltam para 37 e 38
  const sameNumber = c => (conditionsEnd <= LAST_CONDITION + 1 || c < 37 ? c : c === 37 ? 39 : c - 1);
  if (!oldEvo && (u16(golbat) !== IF_FRIENDSHIP || conditionsEnd <= LAST_CONDITION || conditionsEnd > 48)) fail('condição de evolução do Golbat fora do esperado');
  const evolutions = i => {
    const p = ptr(at(i) + EVOLUTIONS); if (p < 0) return [];
    const out = [];
    for (let k = 0; k < 100; k++) {
      const o = p + k * (oldEvo ? 8 : 12), method = u16(o);
      if (method === 0xFFFF) return out;
      const p1 = u16(o + 2), to = u16(o + 4);
      if (to > X.species) fail(`evolução da espécie ${i} para ${to}`);
      if (!method) continue; // desligada pelo jogo
      if (oldEvo) { out.push(modernEvolution(method, p1, to, darkType)); continue; }
      const evo = [method, p1, to], c = ptr(o + 8), conds = [];
      if (c >= 0) for (let j = 0; ; j++) {
        const cond = u16(c + 8 * j);
        if (cond === conditionsEnd) break;
        if (cond > conditionsEnd || j > 8) fail(`condição de evolução estranha na espécie ${i}`);
        // A 31 (derrotar N de uma espécie com um item) usa os três valores
        conds.push([sameNumber(cond), u16(c + 8 * j + 2), u16(c + 8 * j + 4), ...(cond === 31 ? [u16(c + 8 * j + 6)] : [])]);
      }
      if (conds.length) evo.push(conds);
      out.push(evo);
    }
    return fail(`evoluções da espécie ${i} sem fim`);
  };

  // TM/HM → golpe
  const machines = [];
  for (let i = 1; i <= X.items; i++) { const m = /^(TM|HM)\d+$/.exec(item(i).name); if (m) machines.push(i); }
  if (machines.length < 50) fail('TMs não encontrados');
  let pairs = null;
  const isMachine = it => it <= X.items && /^(TM|HM)\d+$/.test(item(it).name);
  if (!item(machines[0]).secondary) {
    const sig = Buffer.alloc(4); sig.writeUInt16LE(machines[0], 0);
    for (let o = rom.indexOf(sig.subarray(0, 2)); o >= 0 && !pairs; o = rom.indexOf(sig.subarray(0, 2), o + 1)) {
      if (o % 2) continue;
      const m = new Map(); let k = 0;
      for (; k < machines.length; k++) { const it = u16(o + 4 * k), mv = u16(o + 4 * k + 2); if (!isMachine(it) || !mv || mv > lastMove || it === mv) break; m.set(it, mv); }
      // Lista completa, ou com TMs do fim sem golpe (Super Emerald): aí ela tem todos os HMs e termina em zeros
      const hms = machines.filter(i => item(i).name.startsWith('HM'));
      if (m.size === machines.length || (m.size >= 50 && !u32(o + 4 * k) && hms.every(i => m.has(i)))) pairs = m;
    }
    if (!pairs) fail('lista de golpes dos TMs não encontrada');
  }
  const tm = {}, empty = [];
  for (const i of machines) { const mv = pairs ? pairs.get(i) : item(i).secondary; if (!mv) { empty.push(item(i).name); continue; } if (mv > lastMove) fail(`${item(i).name} com o golpe ${mv}`); tm[mv] ||= item(i).name; }
  if (empty.length) console.log(`TMs que o jogo deixou sem golpe: ${empty.join(', ')}`);

  // Lugares
  const placeList = [];
  for (const [a, b] of [['LITTLEROOT TOWN', 'OLDALE TOWN'], ['Littleroot Town', 'Oldale Town'], ['NEW BARK TOWN', 'CHERRYGROVE CITY']]) {
    const e = Buffer.from([...encodeText(a, a.length), 0xFF]);
    for (let n = rom.indexOf(e); n >= 0 && !placeList.length; n = rom.indexOf(e, n + 1)) {
      const q = Buffer.alloc(4); q.writeUInt32LE(n + ROM_BASE);
      for (let r = rom.indexOf(q); r >= 0 && !placeList.length; r = rom.indexOf(q, r + 1)) {
        if (r % 4 || ptr(r + 8) < 0 || text(ptr(r + 8), 30) !== b) continue;
        // No Heart and Soul, Kanto vem antes de Johto, e há lugares vazios (tudo zero) no meio da tabela
        const entry = k => ptr(r + 8 * k) >= 0 || (b.startsWith('CHERRY') && !u32(r + 8 * k) && !u32(r + 8 * k - 4));
        let first = 0;
        while (b.startsWith('CHERRY') && entry(first - 1)) first--;
        for (let k = first; entry(k); k++) placeList.push(ptr(r + 8 * k) >= 0 ? proper(text(ptr(r + 8 * k), 30)) : null);
      }
    }
  }
  if (!placeList.length) fail('nomes dos lugares não encontrados');
  return { X, lastMove, info, move, item, ability, abilityDesc, learnset, teachable: i => moveList(i, TEACHABLE), eggMoves: i => moveList(i, EGG), evolutions, tm, placeList, sizes: { sSize, mSize, iSize } };
}

// Nome no Showdown e rótulo da forma a partir do identificador da PokeAPI (raichu-alola → Raichu-Alola)
const parts = (ident, sp, drop) => ident.slice(sp.length).replace(/^-/, '').split('-').filter(p => p && !drop.includes(p));
const cap = p => p[0].toUpperCase() + p.slice(1);
const showdownName = (name, ident, sp) => [name, ...parts(ident, sp, ['breed', 'male']).map(p => (p === 'female' ? 'F' : cap(p)))].join('-');
const formLabel = (ident, sp) => parts(ident, sp, ['breed']).map(cap).join(' ') || null;

async function main() {
  if (!G || !G.save) throw new Error(`uso: npm run expansion -- ${Object.keys(EXPANSION_GAMES).filter(k => EXPANSION_GAMES[k].save).join('|')} [rom.gba]`);
  const romPath = await findRom();
  const rom = await readFile(romPath);
  const sha1 = createHash('sha1').update(rom).digest('hex');
  if (id !== 'imperium') {
    const ref = JSON.parse(await readFile(path.join(DATA, 'imperium.json'), 'utf8'));
    spelling = new Map([...ref.species.map(r => r?.[0]), ...ref.abilities, ...ref.items].filter(Boolean).map(n => [n.toUpperCase(), n]));
  }
  const T = tables(rom), X = T.X;
  console.log(`ROM: ${path.basename(romPath)} (sha1 ${sha1.slice(0, 12)}), expansion ${X.version}, registros ${JSON.stringify(T.sizes)}`);

  const [pPokemon, pTypes, pPokemonTypes, pStats, pSpecies] = await Promise.all(['pokemon', 'types', 'pokemon_types', 'pokemon_stats', 'pokemon_species'].map(f => get(`${PAPI}/${f}.csv`)));
  const read = f => readFile(path.join(DATA, f), 'utf8').then(JSON.parse);
  const [appTypes, appMoves, appItems] = await Promise.all([read('types.json'), read('moves.json'), read('items.json')]);
  const typeIdx = t => Math.max(0, appTypes.indexOf(t));
  const typeIdent = new Map(csv(pTypes).map(r => [+r.id, r.identifier]));
  const speciesIdent = new Map(csv(pSpecies).map(r => [+r.id, r.identifier]));
  const pokemon = csv(pPokemon).map(r => ({ id: +r.id, ident: r.identifier, species: +r.species_id, types: [], stats: [0, 0, 0, 0, 0, 0] }));
  const byId = new Map(pokemon.map(p => [p.id, p]));
  for (const r of csv(pPokemonTypes)) { const p = byId.get(+r.pokemon_id); if (p) p.types[+r.slot - 1] = typeIdent.get(+r.type_id); }
  for (const r of csv(pStats)) { const p = byId.get(+r.pokemon_id); if (p && +r.stat_id >= 1 && +r.stat_id <= 6) p.stats[+r.stat_id - 1] = +r.base_stat; }

  // Espécies, no formato do soulgold.json
  // Forma que o jogo mudou não bate com a PokeAPI; os IDs das formas são iguais em todos os jogos da família até LAST_FORM,
  // então vale a forma já reconhecida em outro deles (tools/expansion-forms.json: ID → [Dex Nacional, ID na PokeAPI])
  const known = JSON.parse(await readFile(FORMS, 'utf8').catch(() => '{}'));
  const species = [], showdown = {}, icons = [], stat = { padrao: 0, forma: 0, aparencia: 0, sem: 0 };
  for (let i = 1; i <= X.species; i++) {
    const s = T.info(i);
    if (!s.name || !s.national || s.national > 1025 || !s.types[0]) continue;
    const types = s.types[1] && s.types[1] !== s.types[0] ? s.types : [s.types[0]];
    const cands = pokemon.filter(p => p.species === s.national && p.types.filter(Boolean).join() === types.join() && p.stats.join() === s.stats.join());
    const sIdent = speciesIdent.get(s.national);
    let spriteId = s.national, icon = s.national <= LAST_ICON, label = null;
    if (i === s.national) stat.padrao++; // até o 905 o ID é o da Dex Nacional, mesmo se o jogo mudou os stats
    else if (cands.length === 1 || (!cands.length && known[i]?.[0] === s.national)) {
      const form = cands[0] || byId.get(known[i][1]);
      if (cands[0] && i <= LAST_FORM && form.id !== s.national) known[i] ||= [s.national, form.id];
      if (form.id !== s.national) { spriteId = form.id; label = formLabel(form.ident, sIdent); showdown[i] = showdownName(s.name, form.ident, sIdent); icon = false; icons.push(i); stat.forma++; } else stat.padrao++;
    } else if (cands.some(p => p.id === s.national)) stat.padrao++;
    else if (cands.length > 1) stat.aparencia++;
    else stat.sem++;
    species[i] = [s.name, label, s.national, spriteId, icon ? 1 : 0, typeIdx(types[0]), types[1] ? typeIdx(types[1]) : 0, ...s.abilities, s.gender, s.growth, ...s.stats];
  }
  for (let i = 0; i < icons.length; i += 32) await Promise.all(icons.slice(i, i + 32).map(async k => { if (await exists(`${ICONS}/${species[k][3]}.png`)) species[k][4] = 1; }));

  const appMoveByName = new Map(); appMoves.moves.forEach((r, i) => { if (r && !appMoveByName.has(norm(r[0]))) appMoveByName.set(norm(r[0]), i); });
  const moves = [], moveData = [];
  // Depois da contagem só entram os golpes que alguma espécie aprende (o resto são Z-Moves e golpes Max)
  const used = new Set();
  if (T.lastMove > X.moves) species.forEach((r, i) => { if (!r) return; (T.learnset(i) || []).forEach((v, k) => k % 2 && used.add(v)); [...(T.teachable(i) || []), ...(T.eggMoves(i) || [])].forEach(v => used.add(v)); });
  for (let i = 1; i <= T.lastMove; i++) {
    if (i > X.moves && !used.has(i)) continue;
    const m = T.move(i);
    if (!m.name) continue; // vaga vazia
    moves[i] = appMoveByName.get(norm(m.name)) ?? m.name;
    moveData[i] = [m.type ? typeIdx(m.type) : null, m.power === 1 ? 0 : m.power, m.accuracy, m.pp, m.category];
  }
  const nameOf = i => (typeof moves[i] === 'number' ? appMoves.moves[moves[i]][0] : moves[i]);

  // Itens: o nome do app quando é o mesmo
  const appItemByName = new Map(appItems.items.filter(Boolean).map(n => [norm(n), n]));
  // Nome cortado para caber ("WeaknssPolicy"): o item de nome mais longo que tem as mesmas letras na mesma ordem, se for um só
  const inside = (a, b) => { let k = 0; for (const c of b) if (c === a[k]) k++; return k === a.length; };
  const uncut = name => {
    const n = norm(name);
    if (name.length < 11 || /^TM\d/.test(name)) return null;
    const c = [...appItemByName].filter(([k]) => k.length > n.length && k[0] === n[0] && k.at(-1) === n.at(-1) && inside(n, k));
    return c.length === 1 ? c[0][1] : null;
  };
  const items = [], balls = [];
  for (let i = 1; i <= X.items; i++) {
    const it = T.item(i);
    if (!it.name || /^\?+$/.test(it.name)) continue;
    items[i] = appItemByName.get(norm(it.name)) || uncut(it.name) || it.name;
    if (/ Ball$/.test(it.name) && i < 28) balls[i] = items[i];
  }
  const abilities = [null], abilityText = {};
  for (let i = 1; i <= X.abilities; i++) { abilities[i] = T.ability(i) || null; const d = T.abilityDesc(i); if (norm(abilities[i]) && d) abilityText[norm(abilities[i])] = d; }

  const setsOf = (listOf, key = l => l.join()) => {
    const sets = [null], index = new Map(), of = [];
    species.forEach((r, i) => {
      const l = r && listOf(i);
      if (!l || !l.length) return;
      const k = key(l);
      if (!index.has(k)) { index.set(k, sets.length); sets.push(l); }
      of[i] = index.get(k);
    });
    return { sets, species: of };
  };
  const learn = setsOf(T.learnset);
  const teach = setsOf(i => { const l = T.teachable(i); return l && [...new Set(l)].sort((a, b) => a - b); });
  const evolutions = {}, egg = {};
  species.forEach((r, i) => {
    if (!r) return;
    const evo = T.evolutions(i).filter(e => species[e[2]]);
    if (evo.length) evolutions[i] = evo;
    const el = T.eggMoves(i);
    if (el && el.length) egg[i] = el;
  });
  const prevo = {};
  for (const [i, list] of Object.entries(evolutions)) for (const e of list) prevo[e[2]] ||= +i;
  const eggOf = [];
  species.forEach((r, i) => { if (!r) return; let b = i; for (let k = 0; k < 4 && prevo[b]; k++) b = prevo[b]; if (egg[b]) eggOf[i] = b; });
  const places = {};
  for (const list of Object.values(evolutions)) for (const e of list) for (const [c, a] of e[3] || []) if (c === IF_IN_MAPSEC) places[a] = T.placeList[a];
  const dex = [...new Set(species.filter(Boolean).map(r => r[2]))].sort((a, b) => a - b);

  // Conferências
  const problems = [], check = (ok, msg) => { if (!ok) problems.push(msg); };
  const mid = name => moves.findIndex((m, i) => i && nameOf(i) === name);
  check(species[1][0] === 'Bulbasaur' && species[25][0] === 'Pikachu' && species[905]?.[0] === 'Enamorus' && species.some(r => r?.[0] === 'Pecharunt' && r[2] === 1025), 'espécies fora de ordem');
  check(moveData[mid('Pound')].join() === [typeIdx('normal'), 40, 100, 35, 0].join(), 'Pound diferente de Normal 40/100/35 físico');
  check(moveData[mid('Thunderbolt')][0] === typeIdx('electric') && moveData[mid('Thunderbolt')][4] === 1, 'Thunderbolt não é Electric especial');
  check(moveData[mid('Growl')][4] === 2, 'Growl não é de status');
  check(balls[1] === 'Poké Ball' && balls[4] === 'Master Ball' && balls[27] === 'Cherish Ball', 'Poké Balls fora de ordem');
  check(evolutions[1]?.[0]?.slice(0, 3).join() === '1,16,2', 'Bulbasaur não evolui no Nv. 16');
  check(['106:4', '107:6', '237:5'].every(v => { const [to, c] = v.split(':').map(Number); return evolutions[236]?.find(e => e[2] === to)?.[3]?.[0]?.[0] === c; }), 'condições do Tyrogue fora do esperado');
  check(eggOf[3] === 1, 'ovo do Bulbasaur não herdado pelo Venusaur');
  check(dex.length === 1025, `Dex Nacional com ${dex.length} espécies`);
  if (problems.length) fail(`a ROM não bate com o esperado (nada foi gravado):\n  ${problems.join('\n  ')}`);

  const meta = { generatedAt: new Date().toISOString().slice(0, 10), rom: { file: path.basename(romPath), sha1 }, expansion: X.version, source: `ROM do ${G.name} (tools/build-expansion.mjs; a ROM não é versionada) + PokeAPI` };
  const out = {
    [`${id}.json`]: { meta, species: Array.from(species, r => r ?? null), showdown, abilities, moves, moveData, items, balls, dex, evolutions, places },
    [`${id}-learn.json`]: { meta: { rom: meta.rom, generatedAt: meta.generatedAt }, ...learn },
    [`${id}-teach.json`]: { meta: { rom: meta.rom, generatedAt: meta.generatedAt }, teach, tm: T.tm, egg, eggOf },
    [`${id}-ability-text.json`]: abilityText,
  };
  for (const [f, d] of Object.entries(out)) await writeFile(path.join(DATA, f), JSON.stringify(d) + '\n');
  await writeFile(FORMS, `{\n${Object.entries(known).map(([k, v]) => `"${k}":${JSON.stringify(v)}`).join(',\n')}\n}\n`);
  const own = moves.filter(m => typeof m === 'string');
  console.log(`espécies ${species.filter(Boolean).length} (${JSON.stringify(stat)}), golpes ${X.moves} (sem par no app: ${own.join(', ') || 'nenhum'}), itens ${items.filter(Boolean).length}, habilidades ${X.abilities}`);
  console.log(`golpes por nível ${learn.sets.length - 1} listas, TM/tutor ${teach.sets.length - 1} listas, ${Object.keys(T.tm).length} golpes em TM/HM, ovo ${Object.keys(egg).length}, evoluções ${Object.keys(evolutions).length}, lugares ${JSON.stringify(places)}`);
}

main().catch(e => { console.error(e.message); process.exit(1); });
