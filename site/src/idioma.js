// O idioma das páginas da Dex geral, que saem prontas em todos: /dex/… em português, /dex/en/… em inglês e /dex/es/… em espanhol. Só roda na geração.
import { createHash } from 'node:crypto';
import EN from '../../src/i18n/en.js';
import ES from '../../src/i18n/es.js';
import NOMES from '../../src/i18n/es-nomes.json';
import { getLang, LANGS, setLang } from '../../src/i18n.js';

/** O pedaço do endereço de cada idioma: pages/dex/[...lang]/ */
export const IDIOMAS = [undefined, ...LANGS.slice(1)];
const TEXTOS = { en: EN, es: ES };
/** Vale para tudo o que a página desenha: chame antes de montar os dados. As páginas são geradas uma por vez. */
export const usarIdioma = ({ lang }) => setLang(lang || 'pt', TEXTOS[lang], null, lang === 'es' ? NOMES : null);
/** As mesmas páginas em cada idioma. @param {Array<{ params?: object, props?: object }>} [l] */
export const nosIdiomas = (l = [{}]) => IDIOMAS.flatMap(lang => l.map(x => ({ ...x, params: { ...x.params, lang } })));

const codigo = Object.values(import.meta.glob(['./**/*.{js,jsx,astro}', '../../src/pecas/*.{js,jsx}', '../../src/ui/*.{js,jsx}', '../../src/parser/*.js', '../../src/analysis.js'], { query: '?raw', import: 'default', eager: true })).join('\n').replaceAll("\\'", "'");
/** Só os textos que a Dex geral usa: o dicionário inteiro é quase todo do save. */
export const textosDaDex = lang => Object.fromEntries(Object.entries(TEXTOS[lang]).filter(([pt]) => codigo.includes(pt)));
const nomeDoScript = lang => `textos-${lang}.${createHash('sha256').update(JSON.stringify(textosDaDex(lang))).digest('hex').slice(0, 8)}`;
const SCRIPTS = Object.fromEntries(Object.keys(TEXTOS).map(l => [l, nomeDoScript(l)]));
/** O nome do arquivo deles em /assets/, sem o .js; em português não há. */
export const scriptDosTextos = (lang = getLang()) => SCRIPTS[lang];
/** O script com os nomes do jogo, à parte dos textos: só o espanhol tem, e são mais de 2 mil. */
export const NOMES_ES = `nomes-es.${createHash('sha256').update(JSON.stringify(NOMES)).digest('hex').slice(0, 8)}`;
