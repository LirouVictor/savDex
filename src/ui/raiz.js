import { getLang } from '../i18n.js';

/** Onde a Dex geral fica no site. É uma função porque o idioma muda de uma página para a outra na geração do site. */
export const raiz = (lang = getLang()) => (lang === 'en' ? '/dex/en/' : '/dex/');
