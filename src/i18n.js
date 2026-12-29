// Idioma da interface: português (padrão), inglês ou espanhol.
// As chaves são os próprios textos em português; o dicionário de cada um dos outros (src/i18n/en.js e es.js) fica num
// pacote separado, carregado só quando é o idioma da pessoa (loadLang, chamado em main.js antes de mostrar a página).
// Parâmetros vão entre chaves: t('{n} Pokémon', { n: 3 }).

import { criarNomes } from './i18n/nomes.js';

const KEY = 'lang';
export const LANGS = ['pt', 'en', 'es'];
/** Quem não escolheu fica com o do navegador; os que o site não tem abrem em inglês. Base.astro repete esta conta num script da página. */
export const doNavegador = l => (/^(pt|es)\b/i.exec(l || 'pt')?.[1].toLowerCase() || 'en');

function detect() {
  if (typeof document === 'undefined') return 'pt'; // Node (testes e ferramentas)
  // Na Dex geral o idioma é o da página, que já vem pronta nele
  const daPagina = document.documentElement.dataset?.idioma;
  if (LANGS.includes(daPagina)) return daPagina;
  try {
    const saved = localStorage.getItem(KEY);
    if (LANGS.includes(saved)) return saved;
  } catch { /* armazenamento indisponível */ }
  return doNavegador(navigator.language);
}

let lang = detect();
// Na Dex geral os textos do idioma da página chegam antes, por um script dela (site/src/pages/assets/)
const dicts = { [lang]: globalThis.savdexTextos };
// Só o espanhol: os textos que nas tabelas do Quetzal e na de evolução só vêm em português e em inglês (src/i18n/es-dados.js)
let dados = null;
// Também só o espanhol: os nomes do jogo (src/i18n/nomes.js). Na Dex geral chegam por um script da página, como os textos
let nomes = globalThis.savdexNomes ? criarNomes(globalThis.savdexNomes) : null;
/** Os apelidos do save aberto: um Pokémon chamado "Ghost" não vira "Fantasma" numa frase. */
let apelidos = new Set();
export const pouparApelidos = l => { apelidos = new Set(l); };

export const getLang = () => lang;
export const locale = () => ({ pt: 'pt-BR', en: 'en-US', es: 'es-ES' })[lang];

/** Carrega o dicionário do idioma atual (nada a fazer em português). */
export async function loadLang() {
  if (dicts[lang]) return;
  if (lang === 'en') dicts.en = (await import('./i18n/en.js')).default;
  if (lang === 'es') {
    const [textos, d, tabela] = await Promise.all([import('./i18n/es.js'), import('./i18n/es-dados.js'), import('./i18n/es-nomes.json')]);
    dicts.es = textos.default; dados = d.default; nomes = criarNomes(tabela.default);
  }
}

/** Troca o idioma em memória (testes e geração do site) e, se `d` vier, usa esse dicionário nele (e os `ds` de es-dados.js e a tabela `ns` de es-nomes.json). */
export function setLang(l, d = null, ds = null, ns = null) {
  lang = LANGS.includes(l) ? l : 'pt';
  if (d) dicts[lang] = d;
  if (ds) dados = ds;
  if (ns) nomes = criarNomes(ns);
}

/** Guarda a escolha neste aparelho (vale a partir da próxima carga da página). */
export function saveLang(l) {
  try { localStorage.setItem(KEY, l); } catch { /* armazenamento indisponível */ }
}

/** A escolha guardada é outra que não a desta página (trocada em outra tela). */
export function trocouIdioma() {
  try { const l = localStorage.getItem(KEY); return LANGS.includes(l) && l !== lang; } catch { return false; }
}

/** Textos pedidos sem tradução no dicionário (para os testes acharem o que falta traduzir). */
export const missing = new Set();

/** O nome de um golpe, item, habilidade, natureza, tipo, stat ou Pokémon como a tela mostra: em espanhol, o oficial; nos outros idiomas, o inglês. */
export const nome = en => (lang === 'es' && nomes ? nomes.nome(en) : en);
/** O mesmo para o nome de uma forma ("Heat"). */
export const nomeForma = f => (lang === 'es' && nomes && f && typeof f === 'string' ? nomes.forma(f) : f);
/** O mesmo para os nomes no meio de um texto pronto. O que o Preact desenha já passa por aqui (src/pecas/nomes-na-tela.js); o resto (canvas, balão, <title>) chama. */
export const nomesEm = s => (lang !== 'es' || !nomes || typeof s !== 'string' || apelidos.has(s) ? s : nomes.nomesEm(s, apelidos));
/** Para as listas em ordem alfabética, que seguem o nome que aparece. */
export const porNome = (a, b) => nome(a).localeCompare(nome(b));
/** Uma lista que veio na ordem do nome em inglês, na do nome que aparece; `de(linha)` = o nome em inglês. */
export const emOrdem = (l, de) => (lang === 'es' && nomes ? [...l].sort((a, b) => porNome(de(a), de(b))) : l);
/** Para a busca: os dois nomes, porque muita gente que joga em espanhol conhece o do Showdown. */
export const nomesDaBusca = en => { const es = nome(en); return es === en || !en ? en : `${en} ${es}`; };

/** Texto no idioma atual; sem tradução, fica o português. Os nomes do jogo dentro dele saem em inglês, também para o montador e a IA lerem. */
export function t(pt, params) {
  let s = pt;
  const dict = dicts[lang];
  if (lang !== 'pt' && dict) {
    if (dict[pt]) s = dict[pt];
    else missing.add(pt);
  }
  return params ? s.replace(/\{(\w+)\}/g, (m, k) => (k in params ? String(params[k]) : m)) : s;
}

/** Texto de uma tabela que só tem português e inglês, no idioma atual. */
export const fraseDe = (pt, en) => (lang === 'en' ? en : lang === 'es' ? dados?.frase(pt) ?? pt : pt);
/** Nome de um lugar do jogo, também da tabela. */
export const lugarDe = (pt, en) => (lang === 'en' ? en : lang === 'es' ? dados?.lugar(en) ?? pt : pt);

/** Número formatado no idioma atual (1.059.860 / 1,059,860). */
export const num = n => Number(n).toLocaleString(locale());
