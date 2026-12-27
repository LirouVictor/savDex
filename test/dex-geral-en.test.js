// A Dex geral em inglês (/dex/en/): os textos que vêm dos dados e as telas, sem nada em português.
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { h } from 'preact';
import desenhar from 'preact-render-to-string';
import EN from '../src/i18n/en.js';
import { missing, setLang } from '../src/i18n.js';
import { raiz } from '../src/ui/raiz.js';
import { achar, enderecoDe } from '../src/busca.js';
import { COM_TEXTO } from '../site/src/chave.js';
import { nosDoisIdiomas, textosDaDex, usarIdioma } from '../site/src/idioma.js';
import { ESPECIES, GOLPES, GRUPOS_ITEM, HABILIDADES, ITENS, MEGAS, linhasGolpes, linhasHabilidades, linhasItens, linhasPokemon, nomesDeTudo, paginaGolpe, paginaHabilidade, paginaItem, paginaMega } from '../site/src/dados/dex.js';
import { dadosDaEspecie } from '../site/src/dados/pacotes.js';
import { mundiais, setsDoMundial, smogon } from '../site/src/dados/times.js';
import Especie from '../site/src/ilhas/Especie.jsx';
import Mega from '../site/src/ilhas/Mega.jsx';
import { Golpe, Habilidade, Item } from '../site/src/ilhas/Detalhes.jsx';
import ListaPokemon from '../site/src/ilhas/ListaPokemon.jsx';
import { ListaGolpes, ListaHabilidades, ListaItens } from '../site/src/ilhas/Listas.jsx';
import Naturezas from '../site/src/ilhas/Naturezas.jsx';
import Tipos from '../site/src/ilhas/Tipos.jsx';
import Times from '../site/src/ilhas/Times.jsx';
import BuscaGeral from '../src/pecas/BuscaGeral.jsx';
import Versus from '../site/src/ilhas/Versus.jsx';

const de = (l, n) => l.find(x => x.n === n);
const tela = (Peca, dados) => desenhar(h(Peca, { json: JSON.stringify(dados) }));
// Rótulos de "O que mudou" que são nomes do jogo, iguais nos dois idiomas
const DO_JOGO = /^(HP|PP|Attack|Defense|Speed|Special|Mega|Sp\. (Atk|Def))$/;
const semTraducao = () => [...missing].filter(k => !DO_JOGO.test(k));
// Letras e palavras que só o português tem; os nomes com acento saem antes
const emPortugues = s => /[ãõçêô]|\b(não|geração|golpes?|habilidades?|quando|nível|uma|dos|pelo)\b/i.exec(s.replace(/<[^>]+>/g, ' '))?.[0];

describe('Dex geral em inglês', () => {
  beforeAll(() => { usarIdioma({ lang: 'en' }); missing.clear(); });
  afterAll(() => setLang('pt'));

  it('as descrições de golpes, habilidades e itens são as da fonte, sem aviso de tradução', () => {
    for (const [l, pagina] of [[GOLPES, paginaGolpe], [HABILIDADES, paginaHabilidade], [ITENS, paginaItem]]) for (const x of l) {
      const p = pagina(x), fonte = x.t.map(y => y[1].replace(/^\(Gen \d\) /, ''));
      for (const [, [texto, aviso]] of p.t) if (aviso || !fonte.includes(texto)) throw new Error(`${x.n}: ${texto}`);
    }
    expect(paginaGolpe(de(GOLPES, 'Thunderbolt')).t.at(-1)[1]).toEqual(['10% chance to paralyze the target.', '']);
  });

  it('"O que mudou" traz as mesmas gerações nos dois idiomas', () => {
    const quais = () => [...GOLPES.map(paginaGolpe), ...HABILIDADES.map(paginaHabilidade), ...ITENS.map(paginaItem)].map(p => [p.url, p.mudou.map(([g, l]) => [g, l.map(x => x[0])])]);
    const en = quais();
    setLang('pt');
    const pt = quais();
    setLang('en');
    expect(en).toEqual(pt);
  });

  it('todas as páginas se desenham sem texto em português', () => {
    const erros = [];
    const ver = (nome, html) => { const p = emPortugues(html); if (p) erros.push(`${nome}: ${p}`); };
    for (const e of ESPECIES) ver(e.url, tela(Especie, dadosDaEspecie(e)));
    for (const m of MEGAS) ver(m.url, tela(Mega, paginaMega(m)));
    for (const [l, pagina, Peca] of [[GOLPES, paginaGolpe, Golpe], [HABILIDADES, paginaHabilidade, Habilidade], [ITENS, paginaItem, Item]]) for (const x of l) ver(x.url, tela(Peca, pagina(x)));
    expect(erros).toEqual([]);
    expect(semTraducao()).toEqual([]);
  }, 30000); // desenha as mais de 4 mil páginas

  it('listas, times, tipos, naturezas e versus também', () => {
    const lista = linhas => ({ inicio: { linhas: linhas.slice(0, 40) }, total: linhas.length }), p = linhasPokemon(9);
    const semNomes = f => ({ ...f, times: f.times.map(x => ({ ...x, n: 'x' })) }); // o nome de quem jogou pode ter acento
    const html = [
      desenhar(h(ListaPokemon, { inicio: { linhas: p.linhas.slice(0, 40), habs: p.habs }, total: p.linhas.length })), desenhar(h(ListaGolpes, lista(linhasGolpes(9)))),
      desenhar(h(ListaHabilidades, lista(linhasHabilidades(9)))), desenhar(h(ListaItens, { ...lista(linhasItens(9)), grupos: GRUPOS_ITEM.map(x => EN[x]) })),
      desenhar(h(Times, { mundial: JSON.stringify(semNomes(mundiais())) })), ...[Tipos, Naturezas, Versus, BuscaGeral].map(P => desenhar(h(P))), JSON.stringify([semNomes(smogon()), linhasHabilidades(3), linhasItens(4)]),
    ];
    expect(html.map(emPortugues).filter(Boolean)).toEqual([]);
    expect(semTraducao()).toEqual([]);
    expect(mundiais().times[0].d).toBe('Japan · 9–2 in Swiss rounds');
    expect(smogon().times.some(x => /Smogon Tour \d+, week \d+ · \w{3} \d{4}$/.test(x.d))).toBe(true);
  });

  it('método de evolução, Z-Move e troca de Special', () => {
    const como = n => { const acha = no => (no.e[1] === n ? no.como : no.f.map(acha).find(Boolean)); return acha(dadosDaEspecie(de(ESPECIES, n)).evo); };
    expect(['Umbreon', 'Steelix', 'Escavalier', 'Sirfetch’d', 'Mr. Rime', 'Wyrdeer'].map(como)).toEqual(['High friendship, at night', 'Trade holding Metal Coat', 'Trade with a Shelmet', 'Land 3 critical hits in 1 battle', 'Lv. 42', 'Use Agile style Psyshield Bash 20 times']);
    expect(paginaGolpe(de(GOLPES, 'Splash')).z).toEqual({ texto: 'raises Attack by 3' });
  });

  it('endereços: cada idioma tem as suas páginas, e os links ficam nele', () => {
    expect([raiz(), raiz('pt')]).toEqual(['/dex/en/', '/dex/']);
    expect(enderecoDe(achar(nomesDeTudo(), 'Thunderbolt')[0].lista[0])).toBe('/dex/en/golpes/thunderbolt/');
    expect(tela(Especie, dadosDaEspecie(de(ESPECIES, 'Garchomp')))).not.toMatch(/href="\/dex\/(?!en\/)/);
    expect(nosDoisIdiomas([{ params: { url: 'x' }, props: { i: 1 } }])).toEqual([undefined, 'en'].map(lang => ({ params: { url: 'x', lang }, props: { i: 1 } })));
  });

  it('as listas que servem aos dois idiomas não têm frases', () => {
    const semFrase = [linhasPokemon(9), linhasGolpes(9), nomesDeTudo(), setsDoMundial()], en = JSON.stringify(semFrase);
    setLang('pt');
    const pt = JSON.stringify([linhasPokemon(9), linhasGolpes(9), nomesDeTudo(), setsDoMundial()]);
    setLang('en');
    expect(en).toBe(pt);
    expect(['g3-habilidades', 'g9-itens', 'times-smogon', 'pacote-golpes-1'].every(x => COM_TEXTO.test(x))).toBe(true);
    expect(['g3-golpes', 'g3-pokemon', 'g3-aprende', 'nomes', 'versus', 'busca', 'imagens', 'sets-mundial'].some(x => COM_TEXTO.test(x))).toBe(false);
  });

  it('o aparelho recebe só os textos que a Dex usa, e nenhum que ela use falta', () => {
    const textos = textosDaDex();
    expect(Object.keys(textos).length).toBeLessThan(Object.keys(EN).length / 2);
    for (const k of ['Carregando a lista…', 'Lendários', 'Mega Evolução', 'Poder', 'Guardar a Dex', 'Mostrar mais {n}']) expect(textos[k]).toBe(EN[k]);
  });
});
