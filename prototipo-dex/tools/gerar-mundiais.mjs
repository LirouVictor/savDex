// Gera src/nacional/mundiais.json: as equipes da fase final do Mundial de Pokémon (VGC, duplas, divisão Masters), tiradas
// do Victory Road. Entram colocação, nome, país, campanha na fase suíça e as 6 espécies. Apelidos e redes sociais ficam
// lá. Seniors e Juniors ficam de fora: são menores de idade.
//
// E src/nacional/mundiais-sets.json: item, habilidade, Tera, golpes, natureza, EVs e IVs de cada time, da lista que o
// torneio abre aos adversários (vrpastes.com e pokepast.es, com link na página do Victory Road). Só o que a lista traz: o
// que falta fica vazio, nunca completado. Arquivo à parte porque só baixa quem abre um time.
//
// Um nome que a Dex não conhece para a geração das páginas (src/dados/times.js) e o teste.
//
// Uso: npm --prefix prototipo-dex run mundiais   (precisa de rede: victoryroad.pro, pokepast.es e vrpaste-backend.vercel.app; o resultado é versionado)

import { writeFileSync } from 'node:fs';

const ANOS = [[2026, 'San Francisco'], [2025, 'Anaheim'], [2024, 'Honolulu'], [2023, 'Yokohama']];
const SAIDA = new URL('../src/nacional/mundiais.json', import.meta.url);
const limpo = s => s.replace(/<[^>]+>/g, '').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const parar = m => { throw new Error(m); };

const SAIDA_SETS = new URL('../src/nacional/mundiais-sets.json', import.meta.url);
const VR = 'https://victoryroad.pro/wp-content/uploads/2023';
// Times de 2023 publicados só como foto da tela do jogo, lidos da imagem à mão
const DA_IMAGEM = {
  '2023-1': [`${VR}/08/Worlds-Shohei-Kimura-YR75S7.jpg`, `Landorus @ Safety Goggles | Intimidate | Flying | Stomping Tantrum, Tera Blast, U-turn, Protect
Urshifu @ Mystic Water | Unseen Fist | Water | Surging Strikes, Aqua Jet, Protect, Taunt
Flutter Mane @ Choice Specs | Protosynthesis | Grass | Shadow Ball, Dazzling Gleam, Moonblast, Energy Ball
Chien-Pao @ Focus Sash | Sword of Ruin | Ghost | Icicle Crash, Sacred Sword, Sucker Punch, Protect
Amoonguss @ Sitrus Berry | Regenerator | Water | Pollen Puff, Spore, Rage Powder, Protect
Iron Hands @ Assault Vest | Quark Drive | Water | Wild Charge, Volt Switch, Drain Punch, Fake Out`],
  '2023-12': [`${VR}/09/Worlds-Yosuke-Takayanagi-TQ0RPL.jpg`, `Flutter Mane @ Choice Specs | Protosynthesis | Fairy | Moonblast, Dazzling Gleam, Shadow Ball, Thunderbolt
Amoonguss @ Focus Sash | Regenerator | Water | Sludge Bomb, Leaf Storm, Spore, Protect
Torkoal @ Charcoal | Drought | Grass | Eruption, Heat Wave, Earth Power, Protect
Cresselia @ Safety Goggles | Levitate | Fairy | Moonblast, Helping Hand, Trick Room, Lunar Blessing
Iron Hands @ Assault Vest | Quark Drive | Fairy | Fake Out, Drain Punch, Wild Charge, Heavy Slam
Ursaluna @ Flame Orb | Guts | Ghost | Earthquake, Facade, Swords Dance, Protect`],
  '2023-13': [`${VR}/08/Worlds-Emilio-Forbes-V760G5.jpg`, `Tornadus @ Covert Cloak | Prankster | Water | Bleakwind Storm, Tailwind, Taunt, Scary Face
Brambleghast @ Focus Sash | Wind Rider | Ghost | Power Whip, Tera Blast, Shadow Sneak, Strength Sap
Flutter Mane @ Booster Energy | Protosynthesis | Fairy | Moonblast, Dazzling Gleam, Shadow Ball, Protect
Chi-Yu @ Life Orb | Beads of Ruin | Ghost | Heat Wave, Dark Pulse, Overheat, Protect
Urshifu @ Mystic Water | Unseen Fist | Water | Surging Strikes, Close Combat, Aqua Jet, Detect
Gholdengo @ Choice Specs | Good as Gold | Steel | Make It Rain, Shadow Ball, Thunderbolt, Trick`],
};
const daImagem = t => t.split('\n').map(l => { const [cima, h, tera, golpes] = l.split(' | '), [p, i] = cima.split(' @ '); return { p, i, h, tera, m: golpes.split(', ') }; });
/** Texto no formato do Showdown, um Pokémon por bloco. */
function doTexto(texto) {
  return texto.replace(/\r/g, '').trim().split(/\n\s*\n/).map(bloco => {
    const l = bloco.split('\n').map(x => x.trim()), campo = k => l.find(x => x.startsWith(`${k}: `))?.slice(k.length + 2) || '';
    const [cima, i = ''] = l[0].split(' @ ');
    // "Apelido (Espécie) (M)"
    const semGenero = cima.replace(/ \([MF]\)$/, '');
    return { p: /\(([^()]+)\)$/.exec(semGenero)?.[1] ?? semGenero, i, h: campo('Ability'), tera: campo('Tera Type'), m: l.filter(x => x.startsWith('- ')).map(x => x.slice(2)), n: l.map(x => /^(\w+) Nature$/.exec(x)?.[1]).find(Boolean), ev: campo('EVs'), iv: campo('IVs') };
  });
}
const lerJson = async url => { const r = await fetch(url); if (!r.ok) parar(`${url}: HTTP ${r.status}`); return r.json(); };
async function baixarSets(k, linha) {
  if (DA_IMAGEM[k]) return [DA_IMAGEM[k][0], daImagem(DA_IMAGEM[k][1])];
  const vr = /https:\/\/vrpastes\.com\/(\w+)/.exec(linha), pp = /https:\/\/pokepast\.es\/(\w+)/.exec(linha);
  if (vr) {
    const { teams } = await lerJson(`https://vrpaste-backend.vercel.app/api/paste/${vr[1]}?lang=english`);
    return [vr[0], teams.map(x => ({ p: x.species, i: x.item, h: x.ability, tera: x.teraType, m: x.moves, n: x.nature, ev: x.evs && parar(`${k}: agora traz EVs, falta ler`) }))];
  }
  if (pp) return [pp[0], doTexto((await lerJson(`${pp[0]}/json`)).paste)];
  return parar(`${k}: sem a lista do time`);
}
const letras = s => s.toLowerCase().replace(/[^a-z]/g, '');
const comum = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i; };
/** Põe os sets na ordem das espécies da tabela. As duas páginas escrevem as formas de jeitos diferentes: vale o começo do nome. */
function alinhar(k, equipe, sets) {
  if (sets.length !== 6) parar(`${k}: ${sets.length} Pokémon na lista`);
  const resta = [...sets];
  return equipe.map(nome => {
    const notas = resta.map(x => comum(letras(nome), letras(x.p))), i = notas.indexOf(Math.max(...notas)), [x] = resta.splice(i, 1);
    if (notas[i] < Math.min(5, letras(x.p).length) || !x.h || !x.m.length || x.m.length > 4) parar(`${k}: ${nome} não bate com ${x.p}`);
    return [x.i, x.h, x.tera || '', x.m, x.n || '', x.ev || '', x.iv || ''];
  });
}

const mundiais = [], sets = {};
for (const [ano, cidade] of ANOS) {
  const url = `https://victoryroad.pro/${ano}-worlds/`;
  const r = await fetch(url);
  if (!r.ok) parar(`${url}: HTTP ${r.status}`);
  const html = await r.text();
  if (!html.includes(cidade)) parar(`${ano}: a página não cita ${cidade}`);
  // A primeira tabela depois do título "Top cut"
  const daFinal = html.slice(html.search(/<h\d[^>]*>\s*Top cut/i));
  const tabela = /<table[\s\S]*?<\/table>/.exec(daFinal)?.[0] ?? parar(`${ano}: sem a tabela da fase final`);
  const linhas = [...tabela.matchAll(/<tr[\s\S]*?<\/tr>/g)].slice(1);
  const times = linhas.map(([linha], i) => {
    const c = [...linha.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(x => x[1]);
    const pos = Number(limpo(c[0])), suica = limpo(c[1]), pais = /title="([A-Z]{3})"/.exec(c[2])?.[1], nome = limpo(/<b>([\s\S]*?)<\/b>/.exec(c[3])?.[1] ?? '');
    const equipe = [...(/table-team-wrapper[\s\S]*/.exec(c[5])?.[0] ?? '').matchAll(/title="([^"]+)"/g)].map(x => limpo(x[1]));
    if (pos !== i + 1 || !/^\d+-\d+(-\d+)?$/.test(suica) || !pais || !nome || equipe.length !== 6) parar(`${ano}, linha ${i + 1}: não entendi (${[pos, suica, pais, nome, equipe]})`);
    return [pos, nome, pais, suica, equipe];
  });
  if (times.length < 8) parar(`${ano}: só ${times.length} equipes`);
  await Promise.all(times.map(async ([pos, , , , equipe], i) => {
    const k = `${ano}-${pos}`, [u, lista] = await baixarSets(k, linhas[i][0]);
    sets[k] = { u, s: alinhar(k, equipe, lista) };
  }));
  mundiais.push({ ano, cidade, url, times });
  console.log(`${ano}: ${times.length} equipes, campeão ${times[0][1]}`);
}
writeFileSync(SAIDA, `{"fonte":"Victory Road (https://victoryroad.pro/)","lido":"${new Date().toISOString().slice(0, 10)}","mundiais":[\n${mundiais.map(m => `{"ano":${m.ano},"cidade":"${m.cidade}","url":"${m.url}","times":[\n${m.times.map(t => JSON.stringify(t)).join(',\n')}\n]}`).join(',\n')}\n]}\n`);
writeFileSync(SAIDA_SETS, `{\n${mundiais.flatMap(m => m.times.map(([p]) => `"${m.ano}-${p}":${JSON.stringify(sets[`${m.ano}-${p}`])}`)).join(',\n')}\n}\n`);
const todos = Object.values(sets).flatMap(x => x.s);
console.log(`${Object.keys(sets).length} times com sets; ${todos.filter(x => x[4]).length} Pokémon com natureza e ${todos.filter(x => x[5]).length} com EVs, de ${todos.length}`);
