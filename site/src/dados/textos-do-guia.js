// Os textos dos guias (estratégias e funções) são só das páginas deles: ficam fora do dicionário que vai para o aparelho.
import { getLang } from '../../../src/i18n.js';

/** @param {Record<string, [string, string]>} textos português → [inglês, espanhol] */
export const tradutor = (textos, arquivo) => pt => {
  const i = ['en', 'es'].indexOf(getLang());
  if (i < 0 || !pt) return pt;
  if (!textos[pt]) throw new Error(`${arquivo}: falta "${pt}"`);
  return textos[pt][i];
};
