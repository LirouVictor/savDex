// Os textos das partes interativas da Dex geral em cada idioma, fora o português. É um script comum no <head> (Base.astro), e não um módulo, para
// estar pronto antes de elas começarem: sem ele, a página em outro idioma passaria para o português ao ligar. Fica em /assets/, com
// a marca do conteúdo no nome, para o navegador guardar e não pedir de novo a cada página.
import { IDIOMAS, scriptDosTextos, textosDaDex } from '../../idioma.js';

export const getStaticPaths = () => IDIOMAS.filter(Boolean).map(lang => ({ params: { textos: scriptDosTextos(lang) }, props: { lang } }));
export const GET = ({ props: { lang } }) => new Response(`globalThis.savdexTextos=${JSON.stringify(textosDaDex(lang))}`, { headers: { 'content-type': 'text/javascript; charset=utf-8' } });
