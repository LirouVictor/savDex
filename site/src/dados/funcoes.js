// Monta o guia de funções (/dex/funcoes/) e a parte de funções da página de cada Pokémon: junta os textos
// (funcoes-dados.js) e o que as estatísticas dizem (funcoes-regras.js). Só roda na geração das páginas.

import LISTA, { GRUPOS } from './funcoes-dados.js';
import TEXTOS from './funcoes-textos.json';
import { COM_FUNCAO, NOTAS, PRINCIPAL, idsDaTabela, lerUso } from './funcoes-regras.js';
import { tradutor } from './textos-do-guia.js';
import { chave } from '../chave.js';
import { na } from '../geracoes.js';

export const FUNCOES = LISTA;
export const traduzido = tradutor(TEXTOS, 'funcoes-textos.json');
const POR_ID = new Map(LISTA.map(x => [x.id, x]));
/** "248 HP / 252 Atk / 8 SpD" → "248 HP / 252 Atk": é o que cabe no cartão do exemplo. */
const doisMaiores = evs => { const l = evs.split(' / '), grandes = [...l].sort((a, b) => parseInt(b, 10) - parseInt(a, 10)).slice(0, 2); return l.filter(x => grandes.includes(x)).join(' / '); };
const pct = p => (p == null ? null : Math.round(p * 100));
/** Termos do competitivo, iguais nos três idiomas. */
const TERMOS = ['Revenge killer', 'Wallbreaker', 'Sweeper', 'Tank', 'Wall'];
const nomeDe = x => (TERMOS.includes(x.nome) ? x.nome : traduzido(x.nome));
const cartao = x => ({ url: x.id, nome: nomeDe(x), icone: x.icone });
/** Da mais nova para a mais velha: as gerações com estatísticas em que a função existe. */
export const geracoesDe = x => COM_FUNCAO.filter(g => g >= x.g).reverse();

/** Para a busca geral, como nomesDasEstrategias. */
export const nomesDasFuncoes = () => LISTA.map(x => [x.id, x.nome, ...(TEXTOS[x.nome] || [x.nome, x.nome])]);

/** @param {object} dex as listas com endereço de dex.js, que chama daqui: importar de volta daria uma volta sem fim */
export function montarFuncoes({ especies, megas, golpes, itens, habilidades, etiqueta, etiquetaMega, transformacaoEm }) {
  const porId = l => new Map(l.map(x => [chave(x.n), x])), TABELA = { golpes: porId(golpes), itens: porId(itens), habilidades: porId(habilidades) };
  const idDe = (e, x) => chave(e.n + (x && e.f === 'F' ? 'f' : x ? '' : e.f || '') + (x ? x.n : ''));
  // Endereço → o que é preciso saber de cada um
  const QUEM = new Map();
  for (const e of especies) QUEM.set(e.url, { id: idDe(e), v: e.v, etq: etiqueta(e), em: g => e.g <= g });
  for (const m of megas) QUEM.set(m.url, { id: idDe(m.e, m.x), v: m.x.v, etq: etiquetaMega(m), em: g => transformacaoEm(m.x, g) });
  const DO_ID = new Map([...QUEM.values()].map(x => [x.id, x]));
  const lidos = new Map();
  function ler(q, g) {
    const k = `${q.id} ${g}`;
    if (!lidos.has(k)) lidos.set(k, lerUso(q.id, g, na(q.v, g)?.[1][5]));
    return lidos.get(k);
  }
  const nome = m => m.texto || TABELA[m.tipo].get(m.id).n;
  const motivo = m => [m.tipo, m.tipo && TABELA[m.tipo].get(m.id).url, nome(m), pct(m.p), traduzido(m.nota)];

  /** { geração: { formato, mes, l: [{ url, nome, icone, resumo, principal, motivos }] } }, só com as que têm dados. */
  function doPokemon(url) {
    const q = QUEM.get(url), out = {};
    for (const g of COM_FUNCAO) {
      const u = q.em(g) ? ler(q, g) : null;
      if (u?.l.length) out[g] = { formato: u.formato, mes: u.mes, l: u.l.map(f => ({ ...cartao(POR_ID.get(f.id)), resumo: traduzido(POR_ID.get(f.id).resumo), principal: f.principal, motivos: f.motivos.slice(0, 4).map(motivo) })) };
    }
    return out;
  }

  /** Os que mais usam uma das opções, na ordem de uso: [etiqueta, tipo, o que mostrar embaixo]. */
  function exemplos(id, opcoes, g) {
    const l = idsDaTabela(g).map(k => DO_ID.get(k)).filter(q => q?.em(g)).flatMap(q => {
      const u = ler(q, g), f = u.l.find(x => x.id === id), m = f?.motivos.find(x => opcoes.includes(x.id));
      return m ? [{ q, m, uso: u.uso, forte: (m.p ?? f.p) >= PRINCIPAL }] : [];
    }).sort((a, b) => b.forte - a.forte || b.uso - a.uso);
    // Um de cada espécie: a mega e o Pokémon dela seriam o mesmo exemplo
    const vistos = new Set();
    return l.filter(({ q }) => !vistos.has(q.etq[1]) && vistos.add(q.etq[1])).slice(0, 3).map(({ q, m }) => [q.etq, na(q.v, g)[0][0], m.p == null ? doisMaiores(m.texto) : opcoes.length === 1 ? pct(m.p) : nome(m)]);
  }
  const achar = n => { const mega = / Mega$/.test(n), q = DO_ID.get(chave(n)); if (!q) throw new Error(`funcoes-dados.js: ${n}${mega ? ' (mega)' : ''} não existe`); return q; };
  const porGeracao = (x, f) => geracoesDe(x).reverse().map(g => [g, f(g)]).filter(([, v], i, l) => !i || JSON.stringify(v) !== JSON.stringify(l[i - 1][1]));
  const frases = (l, g) => l.map(c => [].concat(c)).filter(([, de = 0]) => g >= de).map(([frase]) => traduzido(frase));
  const passo = g => ([quem, titulo, frase]) => { const q = achar(quem); return [q.etq, na(q.v, g)[0][0], traduzido(titulo), traduzido(frase)]; };

  return {
    doPokemon, achar, ler,
    /** [grupo, nome, funções], como listaDeEstrategias. */
    lista: () => GRUPOS.map(([k, nome]) => [k, traduzido(nome), LISTA.filter(x => x.grupo === k).map(x => ({ ...cartao(x), curto: traduzido(x.curto) }))]),
    pagina(x) {
      const i = LISTA.indexOf(x);
      return {
        ...cartao(x), resumo: traduzido(x.resumo), gs: geracoesDe(x), viz: [LISTA[i - 1]?.id || null, LISTA[i + 1]?.id || null, i + 1, LISTA.length],
        cena: porGeracao(x, g => x.cena.find(([de, ate]) => g >= de && g <= ate)[2].map(passo(g))),
        jeitos: porGeracao(x, g => x.jeitos.filter(([, , , de = 0]) => g >= de).map(([titulo, frase, opcoes]) => [TEXTOS[titulo] ? traduzido(titulo) : titulo, traduzido(frase), exemplos(x.id, opcoes, g)]).filter(j => j[2].length)),
        sinais: porGeracao(x, g => frases(x.sinais, g)), cuidado: porGeracao(x, g => frases(x.cuidado, g)),
        fonte: porGeracao(x, g => { const u = ler(DO_ID.get(idsDaTabela(g).find(k => DO_ID.has(k))), g); return [u.formato, u.mes]; }),
      };
    },
  };
}

/** Tudo o que precisa de tradução, para o teste. `eDoJogo` = o texto é nome de golpe ou item, que fica igual. */
export const todosOsTextos = eDoJogo => [...new Set([...NOTAS, ...GRUPOS.map(([, nome]) => nome), ...LISTA.flatMap(x => [
  ...(TERMOS.includes(x.nome) ? [] : [x.nome]), x.curto, x.resumo, ...[...x.sinais, ...x.cuidado].map(c => [].concat(c)[0]),
  ...x.cena.flatMap(([, , l]) => l.flatMap(([, titulo, frase]) => [titulo, frase])), ...x.jeitos.flatMap(([titulo, frase]) => (eDoJogo(titulo) ? [frase] : [titulo, frase])),
])])];
