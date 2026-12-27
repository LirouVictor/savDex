// Idioma da interface: português (padrão), inglês ou espanhol.
// As chaves são os próprios textos em português; o dicionário de cada um dos outros (src/i18n/en.js e es.js) fica num
// pacote separado, carregado só quando é o idioma da pessoa (loadLang, chamado em main.js antes de mostrar a página).
// Parâmetros vão entre chaves: t('{n} Pokémon', { n: 3 }).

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

export const getLang = () => lang;
export const locale = () => ({ pt: 'pt-BR', en: 'en-US', es: 'es-ES' })[lang];

/** Carrega o dicionário do idioma atual (nada a fazer em português). */
export async function loadLang() {
  if (dicts[lang]) return;
  if (lang === 'en') dicts.en = (await import('./i18n/en.js')).default;
  if (lang === 'es') [{ default: dicts.es }, { default: dados }] = await Promise.all([import('./i18n/es.js'), import('./i18n/es-dados.js')]);
}

/** Troca o idioma em memória (testes e geração do site) e, se `d` vier, usa esse dicionário nele (e os `ds` de es-dados.js). */
export function setLang(l, d = null, ds = null) {
  lang = LANGS.includes(l) ? l : 'pt';
  if (d) dicts[lang] = d;
  if (ds) dados = ds;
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

/** Texto no idioma atual; sem tradução, fica o português. */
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
