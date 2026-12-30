// Funções dos Pokémon na Dex geral (/dex/funcoes/ e a parte da página de cada um): a regra que as decide pelas estatísticas
// do Smogon, os exemplos de cada geração e os textos nos três idiomas.
import { describe, it, expect, afterAll, beforeAll } from 'vitest';
import { h } from 'preact';
import desenhar from 'preact-render-to-string';
import TEXTOS from '../site/src/dados/funcoes-textos.json';
import { COM_FUNCAO, acharFuncoes } from '../site/src/dados/funcoes-regras.js';
import { FUNCOES, geracoesDe, nomesDasFuncoes, todosOsTextos } from '../site/src/dados/funcoes.js';
import { ESPECIES, GOLPES, ITENS, MEGAS, funcoes, paginaEspecie } from '../site/src/dados/dex.js';
import { problemas } from '../site/src/dados/estrategias.js';
import { na } from '../site/src/geracoes.js';
import { usarIdioma } from '../site/src/idioma.js';
import { DAS_FUNCOES, SO_DO_GUIA, icones } from '../site/src/pecas/icones.js';
import { CartaoDeFuncoes, Etiquetas, Funcao, Lista } from '../site/src/ilhas/Funcoes.jsx';
import { achar, enderecoDe } from '../src/busca.js';
import { missing, setLang } from '../src/i18n.js';

const marcas = s => (s.match(/\{\w+\}/g) || []).sort();
const principais = (url, g) => (funcoes.doPokemon(url)[g]?.l || []).filter(x => x.principal).map(x => x.url).sort();
const texto = html => html.replace(/<[^>]+>/g, ' ').replace(/&\w+;/g, ' ').replace(/\s+/g, ' ');

describe('a regra', () => {
  const regra = (u, o = {}) => acharFuncoes(Object.fromEntries(['golpes', 'itens', 'habs', 'spreads'].map(k => [k, new Map(Object.entries(u[k] || {}))])), { g: 9, speed: 80, ...o });
  const de = (l, id) => l.find(x => x.id === id);

  it('metade ou mais é principal; de um quarto à metade, às vezes; menos que isso não conta', () => {
    const f = p => de(regra({ golpes: { stealthrock: p } }), 'poe-armadilhas')?.principal;
    expect([.5, .49, .25, .24].map(f)).toEqual([true, false, false, undefined]);
  });

  it('Defog só tira armadilhas a partir da geração 6, e Teleport só é pivô a partir da 8', () => {
    const tem = (golpe, id, g) => !!de(regra({ golpes: { [golpe]: .9 } }, { g }), id);
    expect([5, 8].map(g => tem('defog', 'tira-armadilhas', g))).toEqual([false, true]);
    expect([5, 8].map(g => tem('teleport', 'pivo', g))).toEqual([false, true]);
  });

  it('Grassy Glide só tem prioridade com Grassy Surge', () => {
    const f = habs => !!de(regra({ golpes: { grassyglide: .9 }, habs }), 'revenge-killer');
    expect([f({}), f({ grassysurge: .9 })]).toEqual([false, true]);
  });
});

describe('na página do Pokémon', () => {
  it('sai o que se espera de Pokémon conhecidos', () => {
    expect(principais('scizor', 9)).toEqual(['pivo', 'revenge-killer', 'tank']);
    expect(principais('blissey', 4)).toContain('wall');
    expect(principais('skarmory', 3)).toContain('poe-armadilhas');
  });

  it('nenhuma função se repete, e toda uma tem motivo', () => {
    const ruins = [...ESPECIES, ...MEGAS].flatMap(({ url }) => Object.entries(funcoes.doPokemon(url)).filter(([, { l }]) => new Set(l.map(x => x.url)).size !== l.length || l.some(x => !x.motivos.length)).map(([g]) => `${url} na ${g}`));
    expect(ruins).toEqual([]);
  });

  it('sem dados do Smogon na geração, o topo e o Competitivo não ganham nada', () => {
    const d = paginaEspecie(ESPECIES.find(e => e.url === 'scizor'));
    expect(Object.keys(d.funcoes).map(Number)).toEqual(COM_FUNCAO);
    expect(d.funcoes[7]).toBeUndefined();
    expect(desenhar(h(Etiquetas, { f: d.funcoes[7] })) + desenhar(h(CartaoDeFuncoes, { f: d.funcoes[7] }))).toBe('');
  });

  it('as etiquetas são até três principais, e o "+N" conta o resto', () => {
    const f = funcoes.doPokemon('scizor')[9], html = desenhar(h(Etiquetas, { f }));
    expect(html.match(/<button/g).length).toBe(4);
    expect(html).toContain(`>+${f.l.length - 3}<`);
    // Nenhuma chega à metade: um atalho só, para o cartão
    const t = desenhar(h(Etiquetas, { f: funcoes.doPokemon('tyranitar')[9] }));
    expect(t.match(/<button/g).length).toBe(1);
    expect(t).toContain('2 funções às vezes');
  });
});

describe('páginas do guia', () => {
  it('os ícones existem, e nenhum sobra', () => {
    const ids = icones().map(([id]) => id);
    expect(FUNCOES.map(x => x.icone).sort()).toEqual([...DAS_FUNCOES].sort());
    expect(DAS_FUNCOES.filter(x => !ids.includes(x) || !SO_DO_GUIA.includes(x))).toEqual([]);
  });

  it('cada função está num grupo da lista', () => {
    expect(funcoes.lista().flatMap(([, , l]) => l.map(x => x.url))).toEqual(FUNCOES.map(x => x.id));
    expect(funcoes.lista().filter(([, , l]) => !l.length)).toEqual([]);
  });

  it('toda geração tem a jogada, exemplos em cada jeito, sinais e a fonte', () => {
    const vazias = FUNCOES.flatMap(x => { const p = funcoes.pagina(x); return geracoesDe(x).filter(g => na(p.cena, g).length !== 3 || !na(p.jeitos, g).length || na(p.jeitos, g).some(j => !j[2].length) || !na(p.sinais, g).length || !na(p.fonte, g)[0]).map(g => `${x.id} na ${g}`); });
    expect(vazias).toEqual([]);
  });

  it('quem aparece na jogada existe na geração e aprende o golpe citado', () => {
    const nomes = new Set(GOLPES.map(x => x.n)), ruins = [];
    for (const x of FUNCOES) for (const g of geracoesDe(x)) for (const [quem, , , golpe] of x.cena.find(([de, ate]) => g >= de && g <= ate)[2]) {
      if (!funcoes.achar(quem).em(g)) ruins.push(`${quem} não existe na ${g}`);
      if (golpe && !nomes.has(golpe)) ruins.push(golpe);
      // A conferência é a dos times do guia: item e habilidade vão de enfeite, e só interessa o golpe
      if (golpe) ruins.push(...problemas(`${quem} @ Leftovers | x | ${golpe} | x`, g).filter(p => p.includes(golpe) || p.includes('existe')).map(p => `${x.id}, ${g}: ${p}`));
    }
    expect(ruins).toEqual([]);
  });
});

describe('textos', () => {
  it('todos têm inglês e espanhol, e não sobra nenhum', () => {
    const doJogo = new Set([...GOLPES, ...ITENS].map(x => x.n)), usados = todosOsTextos(x => doJogo.has(x));
    expect(usados.filter(x => TEXTOS[x]?.length !== 2 || TEXTOS[x].some(y => !y || marcas(y).join() !== marcas(x).join()))).toEqual([]);
    expect(Object.keys(TEXTOS).filter(x => !usados.includes(x))).toEqual([]);
  });

  it('a busca acha a função pelo nome', () => {
    const indice = { funcoes: nomesDasFuncoes() }, primeiro = q => achar(indice, q)[0].lista[0];
    expect(enderecoDe(primeiro('sweeper'))).toBe('/dex/funcoes/sweeper/');
    expect(primeiro('pivô').url).toBe('pivo');
  });
});

describe.each(['en', 'es'])('em outro idioma: %s', lang => {
  beforeAll(() => { usarIdioma({ lang }); missing.clear(); });
  afterAll(() => setLang('pt'));

  it('as telas saem sem nada em português', () => {
    const cartoes = ['scizor', 'blissey', 'dragapult', 'corviknight'].flatMap(u => Object.values(funcoes.doPokemon(u)).flatMap(f => [h(CartaoDeFuncoes, { f }), h(Etiquetas, { f })]));
    const html = texto([h(Lista, { grupos: funcoes.lista(), total: FUNCOES.length }), ...FUNCOES.map(x => h(Funcao, { json: JSON.stringify(funcoes.pagina(x)) })), ...cartoes].map(x => desenhar(x)).join(' '));
    expect([...missing]).toEqual([]);
    expect(html.match(/[ãõ]|\b(não|geração|golpes que|quem|usam)\b/i)?.[0]).toBeUndefined();
    if (lang === 'es') {
      expect(html).not.toMatch(/Stealth Rock|Swords Dance|Leftovers/);
      // "Revenge" é um golpe (Desquite), mas aqui é parte do termo
      expect(html).toContain('Revenge killer');
      expect(html).not.toMatch(/Desquite/);
    }
  });
});
