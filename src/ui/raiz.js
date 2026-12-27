import { getLang, LANGS } from '../i18n.js';

/** Onde a Dex geral fica no site. É uma função porque o idioma muda de uma página para a outra na geração do site. */
export const raiz = (lang = getLang()) => (lang === 'pt' ? '/dex/' : `/dex/${lang}/`);
const RAIZ = new RegExp(`^/dex/(?:(?:${LANGS.slice(1).join('|')})/)?`);
/** Em que idioma está um endereço da Dex geral: a raiz dele. */
export const raizDe = pathname => RAIZ.exec(pathname)?.[0];
