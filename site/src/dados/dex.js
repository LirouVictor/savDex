// Monta as páginas e as listas da Dex nacional a partir das tabelas de src/nacional/. Só roda na geração das páginas.
//
// Uma página por nome, com todas as gerações dentro, e não uma por nome e por geração: assim o link de um Pokémon é um
// só, e a conta fica longe do limite de arquivos do Cloudflare Pages (20 mil por site).

import ESP from '../nacional/especies.json';
import GOL from '../nacional/golpes.json';
import HAB from '../nacional/habilidades.json';
import ITE from '../nacional/itens.json';
import COMPLETOS from '../nacional/textos-completos.json';
import { chave, endereco, vizinhoDaLista } from '../chave.js';
import { ATUAL, COM_HABILIDADE, GERACOES, MARCA, na } from '../geracoes.js';
import { emPortugues } from './textos-pt.js';
import { completoTraduzido, resumoTraduzido } from './textos-completos-pt.js';
import { emEspanhol } from './textos-es.js';
import { itemEmPortugues } from './itens-pt.js';
import { comoEvolui } from './evolucao.js';
import { danoRecebido } from './dano.js';
import { nomeDaCategoria } from '../../../src/pecas/base.jsx';
import { montarUso } from './uso.js';
import { montarFuncoes } from './funcoes.js';
import { getLang, t as traduzir } from '../../../src/i18n.js';
import { porcentagem } from '../../../src/ui/stats-barra.js';

const GS = GERACOES.map(x => x.g).sort((a, b) => a - b);
const b36 = n => n.toString(36);
const desde = (l, g) => GS.filter(x => x >= g).map(x => [x, l(x)]);
/** Tira as gerações em que nada mudou. */
const soMudancas = l => l.filter(([, v], i) => i === 0 || JSON.stringify(v) !== JSON.stringify(l[i - 1][1]));

function comEndereco(lista, nome) {
  const usados = new Set();
  return lista.map((x, i) => {
    const url = endereco(nome(x)) || `n-${i}`;
    if (usados.has(url)) throw new Error(`endereço repetido: ${url}`);
    usados.add(url);
    return { ...x, i, url };
  });
}
export const ESPECIES = comEndereco(ESP, e => (e.f ? `${e.n} ${e.f}` : e.n));
export const GOLPES = comEndereco(GOL, m => m.n);
export const HABILIDADES = comEndereco(HAB, a => a.n);
export const ITENS = comEndereco(ITE, i => i.n);
const itemPorNome = new Map(ITENS.map(i => [chave(i.n), i]));

/** Mega e Primal existem nas gerações 6 e 7 e voltam na 9 (Legends: Z-A), menos Primal; Gigantamax, só na 8. */
export const transformacaoEm = (x, g) => (x.k === 'gmax' ? g === 8 : g >= x.g && g !== 8 && !(x.k === 'primal' && g === 9));
/** Mega e Primal têm página própria: { url, e: o Pokémon que se transforma, x: a transformação }. Gigantamax não, porque os stats base não mudam. */
export const MEGAS = ESPECIES.flatMap(e => (e.x || []).filter(x => x.k !== 'gmax').map(x => ({ url: `${e.url}-${endereco(x.n)}`, e, x })));
for (const m of MEGAS) if (ESPECIES.some(e => e.url === m.url)) throw new Error(`endereço repetido: ${m.url}`);
const megasDe = e => MEGAS.filter(m => m.e === e);

/** O PokeAPI/sprites tem ícone de menu até a Gen 8 (src/ui/sprites.js); o que falhar cai no sprite grande. */
export const temIcone = id => (id > 0 && id <= 898) || (id > 10000 && id <= 10228);
/** [endereço, nome, forma, sprite, tem ícone] */
export const etiqueta = e => [e.url, e.n, e.f || null, e.sp, temIcone(e.sp) ? 1 : 0];
// Meowstic: a mega do macho e a da fêmea têm o mesmo nome, e só a forma separa as duas
const qual = ({ e, x }) => (e.f && MEGAS.some(m => m.e !== e && m.e.num === e.num && m.x.n === x.n) ? ` ${e.f}` : '');
const NOME_X = { Mega: 'Mega', 'Mega-X': 'Mega X', 'Mega-Y': 'Mega Y', 'Mega-Z': 'Mega Z', Gmax: 'Gigantamax', Primal: 'Primal' };
/** "Mega Charizard X" */
const nomeDaMega = m => { const [antes, depois] = NOME_X[m.x.n].split(' '); return `${antes} ${m.e.n}${depois ? ` ${depois}` : ''}${qual(m)}`; };
export const etiquetaMega = m => [m.url, m.e.n, NOME_X[m.x.n] + qual(m), m.x.sp, 0];
export const nomes = () => ESPECIES.map(etiqueta);
/** Tudo o que tem página, para a busca da tela inicial. */
export const nomesDeTudo = () => ({ pokemon: [...nomes(), ...MEGAS.map(etiquetaMega)], ...Object.fromEntries(Object.entries({ golpes: GOLPES, habilidades: HABILIDADES, itens: ITENS }).map(([k, l]) => [k, l.map(x => [x.url, x.n])])) });

// ---------- Textos ----------

/** Descrição curta, para as listas e "O que mudou". `completo` é o texto por extenso da mesma fonte, em inglês: o começo dele
 *  entra quando a frase curta não tem tradução própria. */
function textos(t, completo, outra) {
  const l = emPt(t, completo, outra);
  if (getLang() === 'pt') return l.map(([g, frase]) => [g, frase]);
  if (getLang() === 'es') return l.map(([g, [pt, falta], inteiro]) => { const es = !falta && (inteiro ? resumoTraduzido(inteiro, 'es') : emEspanhol(pt)); return [g, es ? [es, ''] : [na(t, g), 'en']]; });
  // Em inglês vale a frase da fonte. Ela às vezes só foi reescrita de uma geração para outra; se a tradução é a mesma, o
  // efeito não mudou, e vale a frase mais nova.
  const en = t.map(([, x]) => (/^(N\/A|- - -)$/.test(x) ? traduzir('Sem descrição na fonte.') : x.replace(/^\(Gen \d\) /, '')));
  for (let i = en.length - 2; i >= 0; i--) if (l[i][1][0] === l[i + 1][1][0]) en[i] = en[i + 1];
  return t.map(([g], i) => [g, [en[i], '']]);
}
/** [geração, [frase, 'en' se falta tradução], o texto por extenso, quando a frase é o começo dele] */
function emPt(t, completo, outra) {
  return t.map(([g, en]) => {
    const curta = emPortugues(en) || outra?.(en), inteiro = !curta && completo && na(completo, t.find(([x]) => x > g)?.[0] - 1 || ATUAL);
    const pt = curta || (inteiro && resumoTraduzido(inteiro, 'pt'));
    return [g, pt ? [pt, ''] : [en, 'en'], inteiro];
  });
}
/** Quem não está na tabela tem a frase curta igual ao texto por extenso. */
const fonte = (tipo, x) => COMPLETOS[tipo][x.n] || x.t;
const textoGolpe = m => textos(m.t, fonte('golpes', m));
const textoHabilidade = a => textos(a.t, fonte('habilidades', a));
/** A frase da habilidade na lista da geração. A frase curta da fonte às vezes é uma só para todas as gerações, e a tradução
 *  tirada do texto por extenso precisa ser a desta: Shed Shell e Utility Umbrella não existem na 3. */
const fraseDaLista = (a, g) => {
  const curta = na(a.t, g), completo = na(fonte('habilidades', a), g);
  if (getLang() !== 'en' && curta && completo && !emPortugues(curta)) return resumoTraduzido(completo, getLang()) || na(textoHabilidade(a), g)[0];
  return na(textoHabilidade(a), g)?.[0] || '';
};
/** O efeito por extenso, para a página de cada um; listas e "O que mudou" ficam com a frase curta. Os itens só têm em inglês. */
const porExtenso = (tipo, x, curto) => {
  if (getLang() === 'en') return COMPLETOS[tipo][x.n]?.map(([g, s]) => [g, [s, '']]) || curto;
  const l = tipo !== 'itens' && fonte(tipo, x).map(([g, s]) => [g, [completoTraduzido(s, getLang()), '']]);
  return l && l.every(([, [s]]) => s) ? l : curto;
};
const SAVES = [9, 8, 5, 4, 3];
/** Os textos que a Dex do save usa fora do Quetzal (site/tools/gerar-textos-do-save.mjs), no idioma atual, por geração:
 *  { golpes: { nome: texto }, habilidades: { nome: texto ou [texto, frase da lista] } }. A 9 tem tudo; as outras, só o que
 *  é diferente dela. */
export function textosDoSave() {
  const out = {};
  for (const g of SAVES) {
    const doTipo = (tipo, l, curto) => Object.fromEntries(l.filter(x => x.t.length && x.g <= g && !/^(N\/A|- - -)$/.test(x.t[0][1])).map(x => {
      const c = curto(x), texto = (na(porExtenso(tipo, x, c), g) || porExtenso(tipo, x, c)[0][1])[0], frase = tipo === 'habilidades' ? fraseDaLista(x, g) : texto;
      return [chave(x.n), frase === texto ? texto : [texto, frase]];
    }).filter(([n, v]) => g === 9 || JSON.stringify(v) !== JSON.stringify(out[9][tipo][n])));
    out[g] = { golpes: doTipo('golpes', GOLPES, textoGolpe), habilidades: doTipo('habilidades', HABILIDADES, textoHabilidade) };
  }
  return out;
}
const textoItem = i => textos(i.t, null, en => itemEmPortugues(i.n, en));

// ---------- Pokémon ----------

const filhos = new Map();
for (const e of ESPECIES) if (e.evo) filhos.set(e.evo.de, [...(filhos.get(e.evo.de) || []), e.i]);
/** A lista da geração atual também é a de "Todas": nela, Gigantamax fica marcado mesmo sendo só da geração 8. */
const marcas = (e, g) => (e.lend ? MARCA.lendario : 0) | ((filhos.get(e.i) || []).some(i => ESPECIES[i].g <= g) ? MARCA.evolui : 0)
  | ((e.x || []).some(x => x.k === 'gmax' && (g === ATUAL || transformacaoEm(x, g))) ? MARCA.gmax : 0)
  | (e.fora?.includes(g) ? MARCA.fora : 0);

export function linhasPokemon(g) {
  const habs = [], idHab = new Map();
  const hab = a => { if (!idHab.has(a)) { idHab.set(a, habs.length); habs.push(HABILIDADES[a].n); } return idHab.get(a); };
  const linha = (e, et, v, de, m) => { const [tipos, stats, hs] = na(v, g); return [...et, e.num, tipos, stats, de, m, [...new Set((hs || []).filter(a => a >= 0))].map(hab), e.i]; };
  // Mega e Primal logo depois de quem se transforma. Na lista de todas as gerações o Primal entra marcado como fora da atual
  const daMega = m => (transformacaoEm(m.x, g) ? 0 : g === ATUAL ? MARCA.fora : null);
  const linhas = ESPECIES.filter(e => e.g <= g).flatMap(e => [
    linha(e, etiqueta(e), e.v, e.g, marcas(e, g)),
    ...megasDe(e).filter(m => daMega(m) != null).map(m => linha(e, etiquetaMega(m), m.x.v, m.x.g, MARCA.mega | (e.lend ? MARCA.lendario : 0) | daMega(m))),
  ]);
  return { linhas, habs };
}

const ROTULO_HAB = ['Habilidade 1', 'Habilidade 2', 'Oculta', 'Especial'];
const habsDaPagina = hs => hs && hs.map((a, i) => (a >= 0 ? [HABILIDADES[a].url, HABILIDADES[a].n, ROTULO_HAB[i]] : null)).filter(Boolean);

const nomesHabs = hs => (hs || []).filter(a => a >= 0).map(a => HABILIDADES[a].n);

/** Número do TM de cada golpe em cada jogo: "jogo|golpe" → "TM26". */
const TM = new Map();
for (const it of ITENS) for (const [, [vg, m]] of Object.entries(it.tm || {})) if (!TM.has(`${vg}|${m}`)) TM.set(`${vg}|${m}`, it.n);

const lista = s => (s ? s.split(' ') : []);
/** Golpes de um Pokémon numa geração: { vg, nivel: [[nível, golpe]], tm: [golpe], tutor: [golpe], ovo: [golpe] }. */
export function aprende(e, g) {
  const ap = e.ap[g];
  if (!ap) return null;
  const [nivel, tm, tutor, ovo] = ap[1].split(';').map(lista);
  const n = x => parseInt(x, 36);
  return { vg: ap[0], nivel: nivel.map(x => x.split('.').map(n)), tm: tm.map(n), tutor: tutor.map(n), ovo: ovo.map(n) };
}
/** Golpe de ovo vale para a linha toda, mas a lista só vem no primeiro estágio. */
function deOvo(e, g) {
  for (let p = e; p; p = p.evo ? ESPECIES[p.evo.de] : null) { const a = aprende(p, g); if (a?.ovo.length) return a.ovo; }
  return [];
}

/** O que a pré-evolução aprende e ele não: evoluiu, continua sabendo. Só com as duas listas do mesmo jogo. */
function herda(e, g) {
  const a = aprende(e, g);
  if (!a) return [];
  const todos = x => [...x.nivel.map(l => l[1]), ...x.tm, ...x.tutor], seus = new Set([...todos(a), ...deOvo(e, g)]), out = new Set();
  for (let p = e.evo; p; p = ESPECIES[p.de].evo) { const b = aprende(ESPECIES[p.de], g); if (b?.vg === a.vg) for (const m of todos(b)) if (!seus.has(m)) out.add(m); }
  return [...out];
}

/** Quem aprende cada golpe, para o filtro da lista: [[nome do golpe, "posição posição…"], …]. Como na página do Pokémon,
 *  quem não tem lista na geração vale pela última que teve. */
export function linhasAprende(g) {
  const quem = GOLPES.map(() => new Set());
  for (const e of ESPECIES) {
    const de = GS.filter(x => x <= g && x >= e.g && e.ap[x]).at(-1);
    if (!de) continue;
    const a = aprende(e, de);
    for (const m of [...a.nivel.map(x => x[1]), ...a.tm, ...a.tutor, ...deOvo(e, de), ...herda(e, de)]) quem[m].add(e.i);
  }
  return GOLPES.filter(m => quem[m.i].size).map(m => [m.n, [...quem[m.i]].map(b36).join(' ')]);
}

function golpesDaEspecie(e) {
  const dic = [], pos = new Map();
  const idx = m => {
    if (!pos.has(m)) { pos.set(m, dic.length); const x = GOLPES[m]; dic.push([x.url, x.n, soMudancas(x.v.map(([g, v]) => [g, v.slice(0, 3)]))]); }
    return b36(pos.get(m));
  };
  const alfabeto = (a, b) => a - b; // a lista de golpes já está em ordem alfabética
  const por = {};
  for (const g of GS) {
    const a = g >= e.g && aprende(e, g);
    if (!a) continue;
    const tms = a.tm.map(m => [TM.get(`${a.vg}|${m}`) || '', m]).sort((x, y) => x[0].localeCompare(y[0], 'en', { numeric: true }) || x[1] - y[1]);
    por[g] = [a.nivel.map(([n, m]) => `${n}.${idx(m)}`).join(' '), tms.map(([r, m]) => `${r}.${idx(m)}`).join(' '),
      a.tutor.sort(alfabeto).map(idx).join(' '), deOvo(e, g).sort(alfabeto).map(idx).join(' '), herda(e, g).sort(alfabeto).map(idx).join(' ')];
  }
  return { dic, por };
}

const NOME_STAT = ['HP', 'Attack', 'Defense', 'Sp. Atk', 'Sp. Def', 'Speed'];
const listaHabs = hs => (hs || []).filter(a => a >= 0);
/** O que mudou nos valores do Pokémon: [[geração, [[rótulo, antes, depois], …]], …]. Tipo vem como lista. */
export function mudancasEspecie(e) {
  const out = [];
  for (let i = 1; i < e.v.length; i++) {
    const [g, [tipos, stats, hs]] = e.v[i], [ga, [ta, sa, ha]] = e.v[i - 1], l = [];
    if (tipos.join() !== ta.join()) l.push(['Tipo', ta, tipos]);
    // Na geração 1, Sp. Atk e Sp. Def eram um stat só
    if (ga === 1 && g > 1) l.push(['Special', String(sa[3]), `Sp. Atk ${stats[3]} ${traduzir('e')} Sp. Def ${stats[4]}`]);
    stats.forEach((v, k) => { if (v !== sa[k] && !(ga === 1 && (k === 3 || k === 4))) l.push([NOME_STAT[k], String(sa[k]), String(v)]); });
    if (ha && hs) ROTULO_HAB.forEach((r, k) => {
      if (ha[k] === hs[k]) return;
      const nome = a => (a >= 0 ? HABILIDADES[a].n : null);
      l.push([r, nome(ha[k]), nome(hs[k])]);
    });
    if (l.length) out.push([g, l]);
  }
  return out;
}

const ligacao = (it, nome) => (it ? [it.url, it.n] : nome ? [null, nome] : null);
const golpePorNome = new Map(GOLPES.map(m => [chave(m.n), m]));

function linhaEvolutiva(e) {
  let raiz = e;
  while (raiz.evo) raiz = ESPECIES[raiz.evo.de];
  const no = x => ({ e: etiqueta(x), g: x.g, n: x.num, t: soMudancas(desde(g => na(x.v, g)[0][0], x.g)), como: x.evo ? comoEvolui(x.evo) : '', f: (filhos.get(x.i) || []).map(i => no(ESPECIES[i])) });
  return no(raiz);
}

/** Os vizinhos na lista completa: [anterior, próximo, posição, total]. Quem veio de uma lista filtrada usa a ordem dela. */
const vizinhos = (l, i) => [l[i - 1]?.url || null, l[i + 1]?.url || null, i + 1, l.length];

/** O topo da página de um Pokémon mostra a miniatura dos vizinhos (vizinhoDaLista em src/chave.js), com as megas no meio. */
const COM_SPRITE = ESPECIES.flatMap(e => [{ de: e.url, url: vizinhoDaLista(e.url, e.sp, e.num) }, ...megasDe(e).map(m => ({ de: m.url, url: vizinhoDaLista(m.url, m.x.sp, e.num, etiquetaMega(m)[2]) }))]);
const vizinhosDe = url => vizinhos(COM_SPRITE, COM_SPRITE.findIndex(x => x.de === url));

const somaStats = (s, g) => s.reduce((a, b, i) => (g === 1 && i === 4 ? a : a + b), 0);
const colunas = new Map(GS.map(g => {
  const todos = ESPECIES.filter(e => e.g <= g).map(e => { const s = na(e.v, g)[1]; return [...s, somaStats(s, g)]; });
  return [g, [0, 1, 2, 3, 4, 5, 6].map(i => todos.map(s => s[i]).sort((a, b) => a - b))];
}));
/** De quantos % dos Pokémon e formas da geração cada stat (e o total, no fim) é maior. */
export function posicaoDosStats(e, g) {
  const s = na(e.v, g)[1];
  return [...s, somaStats(s, g)].map((v, i) => { const c = colunas.get(g)[i]; return porcentagem(c.findIndex(x => x >= v), c.length); });
}

export const usoDe = montarUso({ especies: ESPECIES, golpes: GOLPES, itens: ITENS, habilidades: HABILIDADES, etiqueta });
/** O guia de funções e as funções de cada Pokémon (funcoes.js). */
export const funcoes = montarFuncoes({ especies: ESPECIES, megas: MEGAS, golpes: GOLPES, itens: ITENS, habilidades: HABILIDADES, etiqueta, etiquetaMega, transformacaoEm });

/** Todos os Pokémon, com as megas, para o versus: [chave, nome, forma, sprite, ícone, gerações, versões]. */
export function linhasVersus() {
  const versoes = v => v.map(([g, [tipos, stats, hs]]) => [g, [tipos, stats, [...new Set(nomesHabs(hs))]]]);
  return ESPECIES.flatMap(e => [
    [e.url, ...etiqueta(e).slice(1), GS.filter(g => g >= e.g), versoes(e.v)],
    // Gigantamax fica de fora: tem os stats da forma normal
    ...(e.x || []).filter(x => x.k !== 'gmax').map(x => {
      const gs = GS.filter(g => transformacaoEm(x, g));
      return [`${e.url}.${endereco(x.n)}`, e.n, NOME_X[x.n], x.sp, 0, gs, versoes(x.v)];
    }),
  ]);
}

export function paginaEspecie(e) {
  const { dic, por } = golpesDaEspecie(e);
  return {
    url: e.url, nome: e.n, forma: e.f || null, num: e.num, g: e.g, fem: e.fem, ovo: e.ovo, kg: e.kg, m: e.m, lend: !!e.lend, sprite: e.sp, fora: e.fora || [],
    v: e.v.map(([g, [tipos, stats, hs]]) => [g, [tipos, stats, habsDaPagina(hs)]]),
    x: (e.x || []).map(x => {
      const [tipos] = x.v.at(-1)[1], gs = GS.filter(g => transformacaoEm(x, g));
      if (x.k === 'gmax') return { k: x.k, nome: `Gigantamax ${e.n}`, sp: x.sp, gs, tipos, golpe: x.golpe ? ligacao(golpePorNome.get(chave(x.golpe)), x.golpe) : null };
      const m = MEGAS.find(o => o.x === x);
      return { k: x.k, url: m.url, nome: nomeDaMega(m), curto: NOME_X[x.n], sp: x.sp, gs, tipos, bst: soMudancas(x.v.map(([g, [, stats]]) => [g, somaStats(stats, g)])) };
    }),
    dano: soMudancas(desde(g => { const [t, , hs] = na(e.v, g); return danoRecebido(t, nomesHabs(hs), g); }, e.g)),
    mudou: mudancasEspecie(e), evo: linhaEvolutiva(e), dic, golpes: por, uso: usoDe(e), funcoes: funcoes.doPokemon(e.url), viz: vizinhosDe(e.url), pos: soMudancas(desde(g => posicaoDosStats(e, g), e.g)),
    formas: ESPECIES.filter(o => o !== e && o.num === e.num).map(o => ({ url: o.url, nome: o.f || o.n, sp: o.sp, g: o.g, tipos: soMudancas(o.v.map(([g, v]) => [g, v[0]])), bst: soMudancas(o.v.map(([g, v]) => [g, somaStats(v[1], g)])) })),
  };
}

/** A página de uma Mega ou Primal: só o que muda. Golpes, evolução e competitivo ficam na do Pokémon. */
export function paginaMega(m) {
  const { e, x } = m, gs = GS.filter(g => transformacaoEm(x, g)).sort((a, b) => b - a);
  const nesta = f => soMudancas([...gs].reverse().map(g => [g, f(g)]));
  return {
    url: m.url, vs: `${e.url}.${endereco(x.n)}`, k: x.k, nome: nomeDaMega(m), num: e.num, sprite: x.sp, g: x.g, gs, novo: !!x.novo, lend: !!e.lend, kg: x.kg, m: x.m,
    de: [e.url, e.f ? `${e.n} (${e.f})` : e.n],
    v: nesta(g => { const [tipos, stats, hs] = na(x.v, g); return [tipos, stats, habsDaPagina(hs)[0]]; }), base: nesta(g => na(e.v, g)[1]),
    dano: nesta(g => { const [t, , hs] = na(x.v, g); return danoRecebido(t, nomesHabs(hs), g); }),
    item: x.item ? ligacao(itemPorNome.get(chave(x.item)), x.item) : null, golpe: x.golpe ? ligacao(golpePorNome.get(chave(x.golpe)), x.golpe) : null, funcoes: funcoes.doPokemon(m.url), viz: vizinhosDe(m.url),
  };
}

// ---------- Golpes ----------

const quemAprende = GOLPES.map(() => ({}));
for (const e of ESPECIES) for (const g of GS) {
  const a = aprende(e, g);
  if (!a) continue;
  const por = (m, k, x) => { ((quemAprende[m][g] ||= [[], [], [], [], []])[k]).push(x); };
  const visto = new Set();
  for (const [n, m] of a.nivel) if (!visto.has(m)) { visto.add(m); por(m, 0, [e.i, n]); }
  for (const m of a.tm) por(m, 1, [e.i]);
  for (const m of a.tutor) por(m, 2, [e.i]);
  for (const m of a.ovo) por(m, 3, [e.i]);
  // O golpe de ovo vem só no primeiro estágio; os seguintes entram aqui, se não aprendem de outro jeito
  const seus = new Set([...a.nivel.map(l => l[1]), ...a.tm, ...a.tutor, ...a.ovo]);
  for (const m of new Set([...deOvo(e, g), ...herda(e, g)])) if (!seus.has(m)) por(m, 4, [e.i]);
}
const quantos = grupos => new Set((grupos || []).flat().map(x => x[0])).size;
export const AMOSTRA = 24;
/** Os nomes das primeiras espécies de cada grupo da geração atual já vão na página; os outros, na lista de nomes. */
const amostra = grupos => Object.fromEntries((grupos || []).flatMap(l => l.slice(0, AMOSTRA)).map(([i]) => [i, etiqueta(ESPECIES[i])]));
const compacto = grupos => grupos.map(l => l.map(x => x.map(b36).join('.')).join(' '));

export const linhasGolpes = g => GOLPES.filter(m => m.g <= g).map(m => {
  const [tipo, cat, poder, prec, pp] = na(m.v, g);
  return [m.url, m.n, tipo, cat, m.k ? 0 : poder, prec, m.k ? 0 : pp, quantos(quemAprende[m.i][g]), m.k || '', m.fora?.includes(g) || m.so && g > 7 ? 1 : 0, m.g];
});

const NOME_VALOR = ['Tipo', 'Categoria', 'Poder', 'Precisão', 'PP', 'Prioridade'];
export function mudancasGolpe(m) {
  const t = textoGolpe(m), out = [];
  for (const g of GS.filter(x => x > m.g)) {
    const a = na(m.v, g - 1), b = na(m.v, g), l = [];
    b.forEach((v, k) => {
      if (v === a[k]) return;
      const mostrar = x => (k === 0 ? [x] : k === 1 ? nomeDaCategoria(x) : k === 3 ? (x ? `${x}%` : traduzir('não erra')) : k === 5 ? (x > 0 ? `+${x}` : String(x)) : x ? String(x) : traduzir('nenhum'));
      l.push([NOME_VALOR[k], mostrar(a[k]), mostrar(v)]);
    });
    const ta = na(t, g - 1), tb = na(t, g);
    if (ta && tb && ta[0] !== tb[0]) l.push(['Efeito', ta[0], tb[0]]);
    if (l.length) out.push([g, l]);
  }
  return out;
}

const zDoTipo = new Map(), maxDoTipo = new Map();
for (const it of ITENS) if (it.z?.length === 1 && it.z[0] >= 0) zDoTipo.set(GOLPES[it.z[0]].v[0][1][0], [GOLPES[it.z[0]], it]);
for (const m of GOLPES) if (m.k === 'max' && m.n !== 'Max Guard') maxDoTipo.set(m.v[0][1][0], m);
const NIVEL = { atk: 'Attack', def: 'Defense', spa: 'Sp. Atk', spd: 'Sp. Def', spe: 'Speed', accuracy: 'precisão', evasion: 'evasão' };
const EFEITO_Z = { clearnegativeboost: 'desfaz as reduções de stats de quem usa', crit2: 'aumenta em 2 níveis a chance de crítico', heal: 'recupera todos os PS de quem usa',
  redirect: 'atrai para si os golpes dos oponentes', healreplacement: 'recupera todos os PS de quem entrar no lugar', curse: 'sobe em 1 o Attack; para o tipo Ghost, recupera todos os PS' };
function comoZ(m) {
  if (m.z === undefined) return null;
  if (typeof m.z === 'number') {
    if (!m.z) return null;
    const [z, item] = zDoTipo.get(na(m.v, 7)[0]) || [];
    return z ? { poder: m.z, golpe: [z.url, z.n], item: [item.url, item.n] } : null;
  }
  const { b, e } = m.z;
  const partes = b ? Object.entries(b) : [];
  const texto = e ? traduzir(EFEITO_Z[e]) : partes.length === 5 ? traduzir('sobe em {n} o Attack, a Defense, o Sp. Atk, a Sp. Def e a Speed', { n: partes[0][1] }) : traduzir('sobe em {n} {stats}', { n: partes[0][1], stats: partes.map(([k]) => (/^(acc|eva)/.test(k) ? traduzir(NIVEL[k]) : NIVEL[k])).join(` ${traduzir('e')} `) });
  return texto ? { texto } : null;
}
const itemDoZ = new Map(ITENS.filter(i => i.z).map(i => [i.z[0], i]));

export function paginaGolpe(m) {
  const z = comoZ(m), quem = quemAprende[m.i];
  const tm = {};
  for (const it of ITENS) for (const [g, [, x]] of Object.entries(it.tm || {})) if (x === m.i) tm[g] = [it.url, it.n];
  const cristal = m.k === 'z' ? itemDoZ.get(m.i) : null;
  const dono = m.k === 'gmax' ? ESPECIES.filter(e => (e.x || []).some(x => x.golpe && chave(x.golpe) === chave(m.n))).map(etiqueta) : null;
  const max = m.max && maxDoTipo.get(na(m.v, 8)[0]);
  return {
    url: m.url, viz: vizinhos(GOLPES, m.i), nome: m.n, g: m.g, k: m.k || null, novo: !!m.novo, so: m.so || null, fora: m.fora || [], v: m.v, t: porExtenso('golpes', m, textoGolpe(m)), mudou: mudancasGolpe(m), tm,
    z, zSigla: ITENS.filter(i => i.z?.[1] === m.i).map(i => [[GOLPES[i.z[0]].url, GOLPES[i.z[0]].n], [i.url, i.n]]),
    max: max ? { poder: m.max, golpe: [max.url, max.n] } : null,
    cristal: cristal ? { item: [cristal.url, cristal.n], base: cristal.z[1] != null ? [GOLPES[cristal.z[1]].url, GOLPES[cristal.z[1]].n] : null } : null, dono,
    quem: Object.fromEntries(Object.entries(quem).map(([g, l]) => [g, compacto(l)])), amostra: amostra(quem[ATUAL]),
  };
}

// ---------- Habilidades ----------

const quemTem = HABILIDADES.map(() => ({}));
for (const e of ESPECIES) for (const g of GS) {
  if (g < COM_HABILIDADE || g < e.g) continue;
  const por = (a, k) => { const l = ((quemTem[a][g] ||= [[], [], [], []])[k]); if (!l.some(x => x[0] === e.i)) l.push([e.i]); };
  const hs = na(e.v, g)[2];
  hs.forEach((a, k) => { if (a >= 0 && !(k === 1 && hs[0] === a)) por(a, [0, 0, 1, 2][k]); });
  for (const x of e.x || []) if (x.k !== 'gmax' && transformacaoEm(x, g)) for (const a of listaHabs(x.v.at(-1)[1][2])) por(a, 3);
}
export const linhasHabilidades = g => HABILIDADES.filter(a => a.g <= g && g >= COM_HABILIDADE).map(a => {
  return [a.url, a.n, quantos(quemTem[a.i][g]), fraseDaLista(a, g), soMudancas(textoHabilidade(a)).length > 1 ? 1 : 0, a.g, !quemTem[a.i][g]?.[0].length && quemTem[a.i][g]?.[1].length ? 1 : 0];
});
export function paginaHabilidade(a) {
  const t = textoHabilidade(a), mudou = [];
  for (let i = 1; i < t.length; i++) if (t[i][1][0] !== t[i - 1][1][0]) mudou.push([t[i][0], [['Efeito', t[i - 1][1][0], t[i][1][0]]]]);
  return { url: a.url, viz: vizinhos(HABILIDADES, a.i), nome: a.n, g: a.g, novo: !!a.novo, t: porExtenso('habilidades', a, t), mudou, quem: Object.fromEntries(Object.entries(quemTem[a.i]).map(([g, l]) => [g, compacto(l)])), amostra: amostra(quemTem[a.i][ATUAL]) };
}

// ---------- Itens ----------

export const GRUPOS_ITEM = ['Poké Bolas', 'Cura', 'Berries', 'Evolução', 'Segurar', 'Treino', 'Mega Stones', 'Z-Crystals', 'TM e HM', 'Itens-chave', 'Outros'];
const evoluiCom = new Map();
for (const e of ESPECIES) if (e.evo?.item) { const k = chave(e.evo.item); evoluiCom.set(k, [...(evoluiCom.get(k) || []), e]); }
const golpeDoTm = (i, g) => { const g2 = i.tm && Object.keys(i.tm).map(Number).filter(x => x <= g).at(-1); return g2 ? GOLPES[i.tm[g2][1]] : null; };

export const linhasItens = g => ITENS.filter(i => i.gs[0] <= g).map(i => {
  const t = na(textoItem(i), g), m = golpeDoTm(i, g);
  return [i.url, i.n, i.c, m ? traduzir('Ensina {golpe}.', { golpe: m.n }) : t ? t[0] : '', i.id && !i.tm ? i.id : '', i.gs.includes(g) ? 0 : 1, i.gs[0]];
});
export function paginaItem(i) {
  const t = textoItem(i), mudou = [];
  for (let k = 1; k < t.length; k++) if (t[k][1][0] !== t[k - 1][1][0]) mudou.push([t[k][0], [['Efeito', t[k - 1][1][0], t[k][1][0]]]]);
  return {
    url: i.url, viz: vizinhos(ITENS, i.i), nome: i.n, sprite: i.id && !i.tm ? i.id : null, grupo: traduzir(GRUPOS_ITEM[i.c]), g: i.gs[0], gs: i.gs, novo: !!i.novo, t: porExtenso('itens', i, t), mudou,
    tm: Object.entries(i.tm || {}).map(([g, [, m]]) => [+g, GOLPES[m].url, GOLPES[m].n]),
    evolui: (evoluiCom.get(chave(i.n)) || []).map(e => [etiqueta(ESPECIES[e.evo.de]), etiqueta(e), comoEvolui(e.evo), e.g]),
    mega: MEGAS.filter(m => m.x.item && chave(m.x.item) === chave(i.n)).map(etiquetaMega),
    z: i.z && i.z[0] >= 0 ? { golpe: [GOLPES[i.z[0]].url, GOLPES[i.z[0]].n], base: i.z[1] != null ? [GOLPES[i.z[1]].url, GOLPES[i.z[1]].n] : null } : null,
  };
}
