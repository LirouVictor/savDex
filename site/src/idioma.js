// O idioma das páginas da Dex geral, que saem prontas nos dois: /dex/… em português e /dex/en/… em inglês. Só roda na geração.
import { createHash } from 'node:crypto';
import EN from '../../src/i18n/en.js';
import { setLang } from '../../src/i18n.js';

/** O pedaço do endereço de cada idioma: pages/dex/[...lang]/ */
export const IDIOMAS = [undefined, 'en'];
/** Vale para tudo o que a página desenha: chame antes de montar os dados. As páginas são geradas uma por vez. */
export const usarIdioma = ({ lang }) => setLang(lang === 'en' ? 'en' : 'pt', EN);
/** As mesmas páginas nos dois idiomas. @param {Array<{ params?: object, props?: object }>} [l] */
export const nosDoisIdiomas = (l = [{}]) => IDIOMAS.flatMap(lang => l.map(x => ({ ...x, params: { ...x.params, lang } })));

const codigo = Object.values(import.meta.glob(['./**/*.{js,jsx,astro}', '../../src/pecas/*.{js,jsx}', '../../src/ui/*.{js,jsx}', '../../src/parser/*.js', '../../src/analysis.js'], { query: '?raw', import: 'default', eager: true })).join('\n').replaceAll("\\'", "'");
/** Só os textos que a Dex geral usa: o dicionário inteiro é quase todo do save. */
export const textosDaDex = () => Object.fromEntries(Object.entries(EN).filter(([pt]) => codigo.includes(pt)));
/** O nome do arquivo deles em /assets/, sem o .js. */
export const SCRIPT_EN = `textos-en.${createHash('sha256').update(JSON.stringify(textosDaDex())).digest('hex').slice(0, 8)}`;
