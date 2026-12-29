// A Dex geral em inglês (/dex/en/) e em espanhol (/dex/es/): os textos que vêm dos dados e as telas, sem nada em português.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { h } from 'preact';
import desenhar from 'preact-render-to-string';
import EN from '../src/i18n/en.js';
import ES from '../src/i18n/es.js';
import { missing, setLang } from '../src/i18n.js';
import { raiz } from '../src/ui/raiz.js';
import { achar, enderecoDe } from '../src/busca.js';
import COMPLETOS from '../site/src/nacional/textos-completos.json';
import MOLDES from '../site/src/dados/textos-es.json';
import { COM_TEXTO } from '../site/src/chave.js';
import { na } from '../site/src/geracoes.js';
import { dividir } from '../src/pecas/Efeito.jsx';
import { nosIdiomas, textosDaDex, usarIdioma } from '../site/src/idioma.js';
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
// Rótulos de "O que mudou" que são nomes do jogo, iguais em todos os idiomas
const DO_JOGO = /^(HP|PP|Attack|Defense|Speed|Special|Mega|Sp\. (Atk|Def))$/;
const semTraducao = () => [...missing].filter(k => !DO_JOGO.test(k));
// Letras e palavras que o português tem e o outro idioma não; em espanhol, também as que denunciam um texto que ficou em inglês
const DE_FORA = {
  en: /[ãõçêô]|\b(não|geração|golpes?|habilidades?|quando|nível|uma|dos|pelo)\b/i,
  es: /[ãõçêô]|(?<![\wÀ-ÿ])([Nn]ão|[Qq]uando|nível|uma|pela|em|[Qq]uem|você|[Oo]u|seu|sua|também|mais|itens|alvo|oponentes?|[Ee]quipe|batalha|[Tt]his|[Ww]ith|[Ww]hen|user|holder|foes?)(?![\wÀ-ÿ])| com /,
};
const DICS = { en: EN, es: ES };
// Nomes oficiais em espanhol iguais a uma palavra do português: a forma "Completa" do Zygarde e o Crêpe Luminalia
const OFICIAIS = new Set(['Completa', 'Crêpe Luminalia']);

describe('Dex geral em inglês', () => {
  beforeAll(() => { usarIdioma({ lang: 'en' }); missing.clear(); });
  afterAll(() => setLang('pt'));

  it('as descrições de golpes, habilidades e itens são as da fonte, por extenso e sem aviso de tradução', () => {
    for (const [tipo, l, pagina] of [['golpes', GOLPES, paginaGolpe], ['habilidades', HABILIDADES, paginaHabilidade], ['itens', ITENS, paginaItem]]) for (const x of l) {
      const p = pagina(x), fonte = (COMPLETOS[tipo][x.n] || x.t).map(y => y[1].replace(/^\(Gen \d\) /, ''));
      for (const [, [texto, aviso]] of p.t) if (aviso || !(fonte.includes(texto) || (texto === 'No description in the source.' && /^(N\/A|- - -)$/.test(fonte[0])))) throw new Error(`${x.n}: ${texto}`);
    }
    expect(paginaGolpe(de(GOLPES, 'Thunderbolt')).t.at(-1)[1]).toEqual(['Has a 10% chance to paralyze the target.', '']);
    expect(paginaHabilidade(de(HABILIDADES, 'Delta Stream')).t.at(-1)[1][0]).toContain('removes the weaknesses of the Flying type');
    // O efeito é o da geração: o terreno perdeu força na 8
    expect([7, 8].map(g => /multiplied by (1\.\d)/.exec(na(paginaGolpe(de(GOLPES, 'Electric Terrain')).t, g)[0])[1])).toEqual(['1.5', '1.3']);
    // Na lista e em "O que mudou" fica a frase curta
    expect(linhasHabilidades(9).find(x => x[1] === 'Delta Stream')[3]).toMatch(/^On switch-in, strong winds/);
  });

  it('o texto comprido mostra o começo, e o resto abre no "Ver mais", sem perder nada', () => {
    for (const l of Object.values(COMPLETOS).flatMap(x => Object.values(x))) for (const [, s] of l) {
      const [a, b] = dividir(s);
      if ((b ? `${a} ${b}` : a) !== s || (b && !/\.$/.test(a))) throw new Error(s);
    }
    expect(dividir('Raises Sp. Atk by 1.')).toEqual(['Raises Sp. Atk by 1.', '']);
    const html = tela(Golpe, paginaGolpe(de(GOLPES, 'Electric Terrain')));
    expect(html).toContain('Read more');
    expect(html).toContain('Fails if the current terrain is Electric Terrain.');
  });

  it('nenhuma peça recebe um texto em português direto, sem passar por t()', () => {
    const pastas = ['site/src/ilhas', 'site/src/pecas', 'src/pecas'], soltos = [];
    for (const p of pastas) for (const f of readdirSync(p).filter(x => x.endsWith('.jsx'))) {
      for (const [, nome, valor] of readFileSync(`${p}/${f}`, 'utf8').matchAll(/\s(lado|titulo|rotulo|vazio|coluna|falta|oque|nome|placeholder|title|alt|aria-label)="([^"]+)"/g)) if (!/^(h[1-6]|[lr]|TM|Pokémon|Surf, Ice Beam|0|Shiny|estilo|tema|idioma|contagem)$/.test(valor)) soltos.push(`${f}: ${nome}="${valor}"`);
    }
    expect(soltos).toEqual([]);
  });

});

describe.each(['en', 'es'])('Dex geral em outro idioma: %s', lang => {
  const DIC = DICS[lang], DELE = new Set(Object.values(DIC)), sobra = s => DE_FORA[lang].exec(s.replace(/<[^>]+>/g, ' '))?.[0];
  beforeAll(() => { usarIdioma({ lang }); missing.clear(); });
  afterAll(() => setLang('pt'));

  it('"O que mudou" traz as mesmas gerações que em português', () => {
    const quais = () => [...GOLPES.map(paginaGolpe), ...HABILIDADES.map(paginaHabilidade), ...ITENS.map(paginaItem)].map(p => [p.url, p.mudou.map(([g, l]) => [g, l.map(x => x[0])])]);
    const daqui = quais();
    setLang('pt');
    const pt = quais();
    setLang(lang);
    expect(daqui).toEqual(pt);
  });

  it('todas as páginas se desenham sem texto em português', () => {
    const erros = [];
    // Um rótulo inteiro igual a uma frase do dicionário também é português, mesmo sem acento ("muda", "supera")
    const rotulo = html => html.split(/<[^>]+>/).map(x => x.trim()).find(x => Object.hasOwn(DIC, x) && DIC[x] !== x && !DELE.has(x) && x !== 'Abra' && !OFICIAIS.has(x)); // Abra é o Pokémon
    const ver = (nome, html) => { const p = sobra(html.replaceAll('Crêpe Luminalia', '')) || rotulo(html); if (p) erros.push(`${nome}: ${p}`); };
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
      desenhar(h(ListaHabilidades, lista(linhasHabilidades(9)))), desenhar(h(ListaItens, { ...lista(linhasItens(9)), grupos: GRUPOS_ITEM.map(x => DIC[x]) })),
      desenhar(h(Times, { mundial: JSON.stringify(semNomes(mundiais())) })), ...[Tipos, Naturezas, Versus, BuscaGeral].map(P => desenhar(h(P))), JSON.stringify([semNomes(smogon()), linhasHabilidades(3), linhasItens(4)]),
    ];
    expect(html.map(sobra).filter(Boolean)).toEqual([]);
    expect(semTraducao()).toEqual([]);
    expect(mundiais().times[0].d).toBe({ en: 'Japan · 9–2 in Swiss rounds', es: 'Japón · 9 a 2 en la fase suiza' }[lang]);
    expect(smogon().times.some(x => ({ en: /Smogon Tour \d+, week \d+ · \w{3} \d{4}$/, es: /Smogon Tour \d+, semana \d+ · \w{3,4} \d{4}$/ })[lang].test(x.d))).toBe(true);
  });

  it('método de evolução, Z-Move e troca de Special', () => {
    const como = n => { const acha = no => (no.e[1] === n ? no.como : no.f.map(acha).find(Boolean)); return acha(dadosDaEspecie(de(ESPECIES, n)).evo); };
    expect(['Umbreon', 'Steelix', 'Escavalier', 'Sirfetch’d', 'Mr. Rime', 'Wyrdeer'].map(como)).toEqual({ en: ['High friendship, at night', 'Trade holding Metal Coat', 'Trade with a Shelmet', 'Land 3 critical hits in 1 battle', 'Lv. 42', 'Use Agile style Psyshield Bash 20 times'],
      es: ['Amistad alta, de noche', 'Intercambio con Metal Coat', 'Intercambio por un Shelmet', 'Asestar 3 golpes críticos en el mismo combate', 'Nv. 42', 'Usar Psyshield Bash 20 veces con estilo rápido'] }[lang]);
    expect(paginaGolpe(de(GOLPES, 'Splash')).z).toEqual({ texto: { en: 'raises Attack by 3', es: 'sube en 3 Attack' }[lang] });
  });

  it('endereços: cada idioma tem as suas páginas, e os links ficam nele', () => {
    expect([raiz(), raiz('pt')]).toEqual([`/dex/${lang}/`, '/dex/']);
    expect(enderecoDe(achar(nomesDeTudo(), 'Thunderbolt')[0].lista[0])).toBe(`/dex/${lang}/golpes/thunderbolt/`);
    expect(tela(Especie, dadosDaEspecie(de(ESPECIES, 'Garchomp')))).not.toMatch(new RegExp(`href="/dex/(?!${lang}/)`));
    expect(nosIdiomas([{ params: { url: 'x' }, props: { i: 1 } }])).toEqual([undefined, 'en', 'es'].map(lang => ({ params: { url: 'x', lang }, props: { i: 1 } })));
  });

  it('as listas que servem a todos os idiomas não têm frases', () => {
    const semFrase = [linhasPokemon(9), linhasGolpes(9), nomesDeTudo(), setsDoMundial()], daqui = JSON.stringify(semFrase);
    setLang('pt');
    const pt = JSON.stringify([linhasPokemon(9), linhasGolpes(9), nomesDeTudo(), setsDoMundial()]);
    setLang(lang);
    expect(daqui).toBe(pt);
    expect(['g3-habilidades', 'g9-itens', 'times-smogon', 'pacote-golpes-1'].every(x => COM_TEXTO.test(x))).toBe(true);
    expect(['g3-golpes', 'g3-pokemon', 'g3-aprende', 'nomes', 'versus', 'busca', 'imagens', 'sets-mundial'].some(x => COM_TEXTO.test(x))).toBe(false);
  });

  it('o aparelho recebe só os textos que a Dex usa, e nenhum que ela use falta', () => {
    const textos = textosDaDex(lang);
    expect(Object.keys(textos).length).toBeLessThan(Object.keys(DIC).length / 2);
    for (const k of ['Carregando a lista…', 'Lendários', 'Mega Evolução', 'Poder', 'Guardar a Dex', 'Mostrar mais {n}']) expect(textos[k]).toBe(DIC[k]);
  });
});

describe('ordem dos cartões na página', () => {
  const ordem = (html, ...nomes) => { const l = nomes.map(n => html.indexOf(`<h2>${n}`)); expect(l.every(i => i > 0), nomes.join()).toBe(true); expect(l).toEqual([...l].sort((a, b) => a - b)); };
  it('Pokémon: habilidade, dano, stats e evolução, com os stats na segunda coluna e a evolução fora delas', () => {
    const html = tela(Especie, dadosDaEspecie(de(ESPECIES, 'Ivysaur')));
    ordem(html, 'Habilidades', 'Dano recebido', 'Stats base', 'Evolução');
    expect(html.indexOf('class="pdx-r"')).toBeGreaterThan(html.indexOf('<h2>Dano recebido'));
    expect(html.indexOf('class="pdx-r"')).toBeLessThan(html.indexOf('<h2>Stats base'));
  });
  it('golpe: o anterior e o próximo aparecem uma vez em cada tamanho de tela', () => {
    const html = tela(Golpe, paginaGolpe(de(GOLPES, 'Thunderbolt')));
    for (const onde of ['estreito', 'largo']) expect(html.split(`dex-viz so-${onde}`).length - 1, onde).toBe(1);
  });
});

describe('espanhol das descrições', () => {
  beforeAll(() => usarIdioma({ lang: 'es' }));
  afterAll(() => setLang('pt'));
  // "um terço" e "uma vez" viram palavra num idioma e número no outro; os outros números têm de ser os mesmos
  const numeros = s => (s.match(/\d+(?:[.,/]\d+)*/g) || []).sort().join(' ');

  it('todas estão traduzidas, com os números e os nomes do português', () => {
    const erros = [];
    for (const [l, pagina] of [[GOLPES, paginaGolpe], [HABILIDADES, paginaHabilidade], [ITENS, paginaItem]]) for (const x of l) {
      const es = pagina(x).t;
      setLang('pt');
      const pt = pagina(x).t;
      setLang('es');
      pt.forEach(([g, v], i) => { if (v && (es[i][0] !== g || es[i][1][1] !== v[1] || numeros(es[i][1][0]) !== numeros(v[0]))) erros.push(`${x.n} (${g}): ${v[0]} => ${es[i][1][0]}`); });
    }
    expect(erros).toEqual([]);
  });

  it('nenhuma frase da tabela perdeu ou ganhou uma parte', () => {
    expect(Object.entries(MOLDES).filter(([pt, es]) => pt.split('#').length !== es.split('#').length || pt.split('{#}').length !== es.split('{#}').length)).toEqual([]);
  });

  it('listas de nomes e de stats seguem a língua', () => {
    const texto = (l, pagina, n) => pagina(de(l, n)).t.at(-1)[1][0];
    expect(texto(GOLPES, paginaGolpe, 'Thunderbolt')).toBe('10% de probabilidad de paralizar al objetivo.');
    expect([...GOLPES.map(paginaGolpe), ...HABILIDADES.map(paginaHabilidade)].flatMap(p => p.t.map(([, [s]]) => s)).filter(s => /, [A-Z][\w' -]+ (e|ou|and|or) [A-Z]/.test(s))).toEqual([]);
  });
});
