// Monta as páginas do guia de estratégias (/dex/estrategias/): junta os textos (estrategias-dados.js), os times
// (estrategias-times.js) e as tabelas da Dex, e guarda o que vale em cada geração. Só roda na geração das páginas.

import LISTA, { GRUPOS } from './estrategias-dados.js';
import TIMES from './estrategias-times.js';
import TEXTOS from './estrategias-textos.json';
import { ESPECIES, GOLPES, HABILIDADES, ITENS, MEGAS, aprende, etiqueta, etiquetaMega, transformacaoEm } from './dex.js';
import { ATUAL, COM_HABILIDADE, GERACOES, na } from '../geracoes.js';
import { chave } from '../chave.js';
import { TIPOS } from '../../../src/pecas/base.jsx';
import { getLang } from '../../../src/i18n.js';

export const ESTRATEGIAS = LISTA;
const porNome = (l, nome = x => x.n) => new Map(l.map(x => [chave(nome(x)), x]));
const GOLPE = porNome(GOLPES), HABILIDADE = porNome(HABILIDADES), ITEM = porNome(ITENS), ESPECIE = porNome(ESPECIES, e => e.n + (e.f || ''));
const TIPO = new Map(TIPOS.map(k => [k, k]));

/** Os textos do guia são só dele, e por isso ficam fora do dicionário que vai para o aparelho. */
export const traduzido = pt => {
  const i = ['en', 'es'].indexOf(getLang());
  if (i < 0 || !pt) return pt;
  if (!TEXTOS[pt]) throw new Error(`estrategias-textos.json: falta "${pt}"`);
  return TEXTOS[pt][i];
};
export const geracoesDe = x => GERACOES.map(y => y.g).filter(g => g >= x.g);

// ---------- O que cada Pokémon tem e aprende ----------

/** Todos os golpes que ele pode ter na geração: por nível, TM e tutor, os de ovo da linha e os de antes de evoluir. */
const aprendidos = new Map();
export function sabe(e, g) {
  const k = `${e.i} ${g}`;
  if (aprendidos.has(k)) return aprendidos.get(k);
  const a = aprende(e, g), s = new Set();
  if (a) for (let p = e; p; p = p.evo ? ESPECIES[p.evo.de] : null) {
    const b = aprende(p, g);
    if (!b) continue;
    b.ovo.forEach(m => s.add(m));
    if (b.vg === a.vg) [...b.nivel.map(x => x[1]), ...b.tm, ...b.tutor].forEach(m => s.add(m));
  }
  // O golpe que o Rotom ganha ao virar Wash não vem em nenhuma das listas da fonte
  if (a && e.n === 'Rotom' && e.f === 'Wash') s.add(GOLPE.get('hydropump').i);
  aprendidos.set(k, s);
  return s;
}
const existe = (e, g) => e.g <= g && !e.fora?.includes(g) && !!e.ap[g];
const evolui = new Set(ESPECIES.filter(e => e.evo).map(e => `${e.evo.de} ${e.g}`));
const fimDaLinha = (e, g) => !GERACOES.some(x => x.g <= g && evolui.has(`${e.i} ${x.g}`));
/** Quem tem a habilidade na geração, já no último estágio: os comuns, as megas e, no fim, os lendários. @returns {Array<any[]>} etiquetas */
function donos(nome, g) {
  const a = HABILIDADE.get(chave(nome));
  if (!a || g < COM_HABILIDADE || a.g > g) return [];
  const comuns = ESPECIES.filter(e => existe(e, g) && fimDaLinha(e, g) && na(e.v, g)[2].includes(a.i)), umaDeCada = [...new Map(comuns.map(e => [e.num, e])).values()];
  const megas = MEGAS.filter(m => transformacaoEm(m.x, g) && !m.e.fora?.includes(g) && m.x.v.at(-1)[1][2].includes(a.i));
  return [...umaDeCada.filter(e => !e.lend).map(etiqueta), ...megas.filter(m => !m.e.lend).map(etiquetaMega), ...umaDeCada.filter(e => e.lend).map(etiqueta), ...megas.filter(m => m.e.lend).map(etiquetaMega)];
}

// ---------- Times ----------

const daLinha = l => {
  const [quem, hab, golpes, papel] = l.split('|').map(x => x.trim()), [nome, item] = quem.split('@').map(x => x.trim());
  return { nome, item, hab, golpes: golpes.split(',').map(x => x.trim()), papel };
};
/** O que impede o time de existir na geração (lista vazia = vale): Pokémon, golpe, habilidade ou item que ela não tem. */
export function problemas(texto, g) {
  return texto.split('\n').map(daLinha).flatMap(({ nome, item, hab, golpes }) => {
    const mega = / Mega$/.test(nome), e = ESPECIE.get(chave(nome.replace(/ Mega$/, ''))), ruim = [];
    if (!e) return [`Pokémon desconhecido: ${nome}`];
    if (!existe(e, g)) return [`${nome} não existe`];
    const m = mega && MEGAS.find(x => x.e === e), sabidos = sabe(e, g);
    if (mega && !(m && transformacaoEm(m.x, g))) return [`${nome} não existe`];
    for (const n of golpes) if (!sabidos.has(GOLPE.get(chave(n))?.i)) ruim.push(`${nome} não aprende ${n}`);
    const habs = m ? m.x.v.at(-1)[1][2] : na(e.v, g)[2];
    if (g < COM_HABILIDADE ? hab : !habs.some(i => i >= 0 && HABILIDADES[i].n === hab)) ruim.push(`${nome} não tem ${hab || 'habilidade'}`);
    if (!ITEM.get(chave(item))?.gs.includes(g)) ruim.push(`sem ${item}`);
    return ruim;
  });
}
/** O primeiro time que vale na geração: na lista, os mais novos vêm antes. @returns {[string, string] | undefined} [formato, texto] */
export const timeDa = (x, g) => TIMES[x.dados].find(([, texto]) => !problemas(texto, g).length);
const montarTime = (x, g) => {
  const [formato, texto] = timeDa(x, g);
  return [formato, texto.split('\n').map(daLinha).map(({ nome, item, hab, golpes, papel }) => {
    const e = ESPECIE.get(chave(nome.replace(/ Mega$/, ''))), m = / Mega$/.test(nome) && MEGAS.find(y => y.e === e);
    return [m ? etiquetaMega(m) : etiqueta(e), ref('itens', ITEM, item), hab ? ref('habilidades', HABILIDADE, hab) : null, golpes.map(n => ref('golpes', GOLPE, n)), traduzido(papel)];
  })];
};

// ---------- Linhas ----------

const ref = (tipo, mapa, nome) => [tipo, mapa.get(chave(nome)).url, mapa.get(chave(nome)).n];
const TABELAS = [['golpes', GOLPE], ['habilidades', HABILIDADE], ['itens', ITEM]];
/** O nome do jogo como link, null se a geração não o tem, ou undefined se não é nome de nada. */
function doJogo(nome, g, tabelas = TABELAS) {
  const achado = tabelas.find(([, m]) => m.get(chave(nome))?.n === nome);
  if (!achado) return undefined;
  const [tipo, m] = achado, y = m.get(chave(nome));
  const tem = tipo === 'golpes' ? y.g <= g && !y.fora?.includes(g) : tipo === 'itens' ? y.gs.includes(g) : donos(nome, g).length > 0;
  return tem ? ref(tipo, m, nome) : null;
}
const vale = ([, , , de = 0, ate = ATUAL], g) => g >= de && g <= ate;
/** "Drizzle, Rock" → [link, 'rock']; com qualquer outra palavra, é uma frase. */
function partes(valor, g) {
  if (!valor) return [];
  const l = valor.split(', ').map(n => TIPO.get(n.toLowerCase()) || doJogo(n, g));
  return l.includes(undefined) ? [{ frase: traduzido(valor) }] : l.filter(Boolean);
}
/** Efeitos e defesas: [rótulo ou link, valores, nota]. */
const linhas = (l, g) => l.filter(x => vale(x, g)).flatMap(([rot, valor, nota = '']) => {
  const nome = doJogo(rot, g), v = partes(valor, g);
  return nome === null || (valor && !v.length) ? [] : [[nome || traduzido(rot), v, traduzido(nota)]];
});
/** O que combina: [link, valor, nota, quem tem]. */
const nomes = (l, tabela, g) => l.filter(x => vale(x, g)).flatMap(([nome, valor, nota = '']) => {
  const r = doJogo(nome, g, [tabela]);
  return r ? [[r, traduzido(valor), traduzido(nota), tabela[0] === 'habilidades' ? donos(nome, g).slice(0, 4) : []]] : [];
});
/** Quem põe em jogo: [etiqueta, nome da habilidade ou do golpe]; `golpes` = os que fazem o mesmo gastando um turno. */
function quem(q, g) {
  const golpes = [].concat(q.golpes || []).map(n => doJogo(n, g)).filter(Boolean);
  if (q.habs) { const l = q.habs.map(h => donos(h, g).map(e => [e, h])); return { l: l.flatMap(x => x.slice(0, 8 - (l.length - 1))).slice(0, 8), golpes }; }
  const dos = [].concat(q.golpe).map(n => GOLPE.get(chave(n))).filter(m => m.g <= g && !m.fora?.includes(g));
  return { golpes: [], l: q.nomes.map(n => ESPECIE.get(chave(n))).filter(e => existe(e, g)).flatMap(e => { const s = sabe(e, g), m = dos.find(y => s.has(y.i)); return m ? [[etiqueta(e), m.n]] : []; }).slice(0, 8) };
}

/** [[geração, valor], …] só com as mudanças, para `na` ler. */
const porGeracao = (x, f) => geracoesDe(x).reverse().map(g => [g, f(g)]).filter(([, v], i, l) => !i || JSON.stringify(v) !== JSON.stringify(l[i - 1][1]));

const nomeDe = x => (doJogo(x.nome, ATUAL) ? x.nome : traduzido(x.nome));
export const cartao = x => ({ url: x.id, nome: nomeDe(x), tipo: x.tipo, icone: x.icone, g: x.g, curto: traduzido(x.curto) });
export const listaDeEstrategias = () => GRUPOS.map(([k, nome]) => [k, traduzido(nome), LISTA.filter(x => x.grupo === k).map(cartao)]);

/** Para a busca geral, que é um arquivo só para todos os idiomas: [endereço, nome em português, em inglês, em espanhol]. */
export const nomesDasEstrategias = () => LISTA.map(x => [x.id, x.nome, ...(TEXTOS[x.nome] || [x.nome, x.nome])]);

export function paginaEstrategia(x) {
  const i = LISTA.indexOf(x), v = f => porGeracao(x, f);
  return {
    ...cartao(x), viz: [LISTA[i - 1]?.id || null, LISTA[i + 1]?.id || null, i + 1, LISTA.length],
    resumo: v(g => traduzido((x.resumos || []).find(([de, ate]) => g >= de && g <= ate)?.[2] || x.resumo)),
    passos: x.passos.map(traduzido),
    faz: v(g => linhas(x.faz, g)),
    tituloQuem: traduzido(x.quem.titulo), quem: v(g => quem(x.quem, g)),
    habilidades: v(g => (g < COM_HABILIDADE ? [] : nomes(x.habilidades, TABELAS[1], g))),
    golpes: v(g => nomes(x.golpes, TABELAS[0], g)), itens: v(g => nomes(x.itens, TABELAS[2], g)),
    time: v(g => montarTime(x, g)),
    defesa: v(g => linhas(x.defesa, g)),
    mudou: x.mudou.map(([g, texto]) => [g, traduzido(texto)]),
  };
}

/** Tudo o que precisa de tradução, para o teste. */
export const todosOsTextos = () => {
  const s = new Set(GRUPOS.map(([, n]) => n)), por = y => y && s.add(y), nome = n => TABELAS.some(([, m]) => m.get(chave(n))?.n === n);
  for (const x of LISTA) {
    if (!nome(x.nome)) por(x.nome);
    [x.curto, x.resumo, x.quem.titulo, ...x.passos, ...(x.resumos || []).map(r => r[2]), ...x.mudou.map(m => m[1])].forEach(por);
    for (const [rot, valor, nota] of [...x.faz, ...x.defesa]) { if (!nome(rot)) por(rot); if (valor && !valor.split(', ').every(n => TIPO.has(n.toLowerCase()) || nome(n))) por(valor); por(nota); }
    for (const [, valor, nota] of [...x.habilidades, ...x.golpes, ...x.itens]) { por(valor); por(nota); }
    for (const [, texto] of TIMES[x.dados]) texto.split('\n').forEach(l => por(daLinha(l).papel));
  }
  return [...s];
};
