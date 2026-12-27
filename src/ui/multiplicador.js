import { getLang } from '../i18n.js';

const FRACAO = { 0.125: '⅛', 0.25: '¼', 0.5: '½' };
/** Multiplicador de dano como texto: 4×, 1,5×, ½×, 0×. */
export const muLabel = x => `${FRACAO[x] || (getLang() === 'en' ? x : String(x).replace('.', ','))}×`;
