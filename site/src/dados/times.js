// Vitrine de times: Mundial (src/nacional/mundiais.json) e finais de torneio do Smogon (src/data/tourteams/, os mesmos do
// montador). Só roda na geração das páginas. Os sets do Mundial vão à parte (setsDoMundial), para baixar só quem abre um time;
// os do Smogon não existem aqui: o replay não mostra o set inteiro.

import { chave, endereco } from '../chave.js';
import { ESPECIES, GOLPES, HABILIDADES, ITENS, etiqueta } from './dex.js';
import { locale, t } from '../../../src/i18n.js';
import MUNDIAIS from '../nacional/mundiais.json';
import SETS from '../nacional/mundiais-sets.json';
import ou from '../../../src/data/tourteams/gen9ou.json';
import uu from '../../../src/data/tourteams/gen9uu.json';
import ru from '../../../src/data/tourteams/gen9ru.json';
import nu from '../../../src/data/tourteams/gen9nu.json';
import pu from '../../../src/data/tourteams/gen9pu.json';
import nd from '../../../src/data/tourteams/gen9nationaldex.json';

const ACHAR = new Map();
for (const e of ESPECIES) {
  ACHAR.set(chave(e.n + (e.f || '')), etiqueta(e));
  // A mega conta como o Pokémon no filtro (a primeira posição) e abre a página dela (a última)
  for (const x of e.x || []) { const [url, nome] = etiqueta(e); ACHAR.set(chave(e.n + x.n), [url, nome, x.n.replace('-', ' '), x.sp, 0, ...(x.k === 'gmax' ? [] : [`${url}-${endereco(x.n)}`])]); }
}
// Formas que as fontes escrevem e que na Dex são o Pokémon comum
const COMUM = /[ -](Incarnate|Single|Curly|Droopy|Stretchy|Teal|East|West|Resolute)$/;
/** @returns {[string, string, string|null, number, number, string?]|undefined} etiqueta do Pokémon, pelo nome que a fonte usa */
export const acharPokemon = nome => ACHAR.get(chave(nome.replace(COMUM, '').replace(/ Rapid$/, 'Rapid-Strike').replace(/ Female$/, 'F')));

const PAISES = { ARG: 'AR', AUS: 'AU', AUT: 'AT', BEL: 'BE', BRA: 'BR', CAN: 'CA', CHE: 'CH', CHL: 'CL', CHN: 'CN', COL: 'CO', DEU: 'DE', DNK: 'DK', ESP: 'ES', FIN: 'FI', FRA: 'FR', GBR: 'GB', HKG: 'HK', IRL: 'IE', ITA: 'IT', JPN: 'JP', KOR: 'KR', MEX: 'MX', MYS: 'MY', NLD: 'NL', NOR: 'NO', NZL: 'NZ', PER: 'PE', PHL: 'PH', POL: 'PL', PRT: 'PT', SGP: 'SG', SWE: 'SE', THA: 'TH', TWN: 'TW', USA: 'US', ZAF: 'ZA' };
const pais = c => { if (!PAISES[c]) throw new Error(`país sem nome: ${c}`); return new Intl.DisplayNames(locale(), { type: 'region' }).of(PAISES[c]); };
const equipe = l => l.map(n => { const e = acharPokemon(n); if (!e) throw new Error(`fora da Dex: ${n}`); return e; });

const FORMATOS = [[ou, 'OU'], [uu, 'UU'], [ru, 'RU'], [nu, 'NU'], [pu, 'PU'], [nd, 'National Dex']];
/** "Smogon Tour Season 38 (Week 7 [SV OU #1])" → "Smogon Tour 38, semana 7". Os outros nomes ficam como estão. */
export const nomeDoTorneio = s => s.replace(/^Smogon Tour Season (\d+)/, 'Smogon Tour $1').replace(/ \(Week (\d+) .*\)$/, `, ${t('semana {n}', { n: '$1' })}`).replace(/( -)? Playoffs$/, ', playoffs');

/** Cada time: { p: colocação, n: nome, d: detalhe, g: grupo do filtro, u: link da prova, t: equipe }. Do mais novo para o mais antigo. */
export function mundiais() {
  const l = MUNDIAIS.mundiais;
  return {
    grupos: l.map(m => [String(m.ano), `${t('Mundial {ano}', { ano: m.ano })} · ${m.cidade}`, m.url]),
    times: l.flatMap(m => m.times.map(([p, n, c, suica, time]) => ({ p, n, d: `${pais(c)} · ${t('{placar} na fase suíça', { placar: suica.replaceAll('-', t(' a ')) })}`, g: String(m.ano), t: equipe(time) }))),
  };
}

const nomeCerto = l => { const m = new Map(l.map(x => [chave(x.n), x])); return n => { const x = m.get(chave(n)); if (!x || x.url !== endereco(x.n)) throw new Error(`fora da Dex: ${n}`); return x.n; }; };
const oItem = nomeCerto(ITENS), aHabilidade = nomeCerto(HABILIDADES), oGolpe = nomeCerto(GOLPES);
/** { "2026-1": { u: lista publicada, s: [[item, habilidade, tipo Tera, golpes, natureza, EVs, IVs] × 6, na ordem de t] } }. Vazio = não publicado. Os nomes viram endereço com endereco(). */
export function setsDoMundial() {
  return Object.fromEntries(MUNDIAIS.mundiais.flatMap(m => m.times.map(([p, , , , equipe]) => {
    const k = `${m.ano}-${p}`, { u, s } = SETS[k];
    // "As One" são duas habilidades na Dex, uma para cada Calyrex
    return [k, { u, s: s.map(([i, h, tera, golpes, ...resto], n) => [i && oItem(i), aHabilidade(h === 'As One' ? `As One ${/Ice/.test(equipe[n]) ? 'Glastrier' : 'Spectrier'}` : h), tera.toLowerCase(), golpes.map(oGolpe), ...resto]) }];
  })));
}
const mes = d => new Intl.DateTimeFormat(locale(), { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(d)).replace(' de ', ' ');
export function smogon() {
  const times = FORMATOS.flatMap(([{ teams, results }, nome]) => {
    const por = new Map(teams.map(x => [x.id, x]));
    return results.map(r => ({ p: r.placement === 'champion' ? 1 : 2, n: r.player, d: `${nomeDoTorneio(r.event)} · ${mes(r.date)}`, g: nome, u: r.url, data: r.date, t: equipe(por.get(r.team).members.map(m => m.s + (m.mega || ''))) }));
  }).sort((a, b) => b.data.localeCompare(a.data) || a.d.localeCompare(b.d) || a.p - b.p);
  return { grupos: FORMATOS.map(([, n]) => [n, n]), times: times.map(({ data, ...x }) => x) };
}

/** Quem jogou os times, para a busca geral: [o que abre a página já filtrada, nome]. */
export const jogadores = () => [['mundial', mundiais()], ['smogon', smogon()]].flatMap(([de, { times }]) => [...new Set(times.map(x => x.n))].map(n => [`?${new URLSearchParams({ ...(de === 'smogon' ? { de } : {}), jogador: n })}`, n]));

const POR_POKEMON = new Map();
for (const x of mundiais().times) for (const url of new Set(x.t.map(e => e[0]))) POR_POKEMON.set(url, (POR_POKEMON.get(url) || 0) + 1);
/** Em quantos times do Mundial o Pokémon aparece. */
export const timesDe = url => POR_POKEMON.get(url) || 0;
