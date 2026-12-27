// Os textos em inglês das partes interativas da Dex geral. É um script comum no <head> (Base.astro), e não um módulo, para
// estar pronto antes de elas começarem: sem ele, a página em inglês passaria para o português ao ligar. Fica em /assets/, com
// a marca do conteúdo no nome, para o navegador guardar e não pedir de novo a cada página.
import { SCRIPT_EN, textosDaDex } from '../../idioma.js';

export const getStaticPaths = () => [{ params: { textos: SCRIPT_EN } }];
export const GET = () => new Response(`globalThis.savdexTextos=${JSON.stringify(textosDaDex())}`, { headers: { 'content-type': 'text/javascript; charset=utf-8' } });
