// Os nomes do jogo em espanhol, à parte dos textos (src/i18n/nomes.js). Um script comum no <head>, como [textos].js.js, e só nas páginas em espanhol.
import NOMES from '../../../../src/i18n/es-nomes.json';
import { NOMES_ES } from '../../idioma.js';

export const getStaticPaths = () => [{ params: { nomes: NOMES_ES } }];
export const GET = () => new Response(`globalThis.savdexNomes=${JSON.stringify(NOMES)}`, { headers: { 'content-type': 'text/javascript; charset=utf-8' } });
