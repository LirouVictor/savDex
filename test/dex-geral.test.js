// A Dex geral (site/): os valores de cada geração e as páginas montadas com eles.
import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { h } from 'preact';
import desenhar from 'preact-render-to-string';
import { ladoDe } from '../site/src/ilhas/Versus.jsx';
import { Comparacao } from '../src/pecas/Comparacao.jsx';
import { ESPECIES, GOLPES, HABILIDADES, ITENS, MEGAS, aprende, paginaMega, linhasAprende, linhasGolpes, linhasVersus, nomesDeTudo, posicaoDosStats, usoDe, linhasHabilidades, linhasItens, linhasPokemon, paginaEspecie, paginaGolpe, paginaHabilidade, paginaItem } from '../site/src/dados/dex.js';
import { danoRecebido, tiposEm } from '../site/src/dados/dano.js';
import { atacando, defendendo } from '../site/src/dados/tipos-combinados.js';
import { acharPokemon, jogadores, mundiais, nomeDoTorneio, setsDoMundial, smogon, timesDe } from '../site/src/dados/times.js';
import { CONDICOES } from '../site/src/dados/evolucao.js';
import { MARCA, POS, na } from '../site/src/geracoes.js';
import { NOMES } from '../site/src/dados/itens-pt.js';
import DO_DIA from '../src/data/do-dia.json';
import { doDia } from '../src/inicio.js';
import { achar, enderecoDe, passo } from '../src/busca.js';
import { setLang } from '../src/i18n.js';
import { chave, endereco } from '../site/src/chave.js';
import { frasesDe } from '../site/src/dados/textos-completos-pt.js';
import FRASES_PT from '../site/src/dados/textos-completos-pt.json';
import COMPLETOS from '../site/src/nacional/textos-completos.json';

const especie = (n, f) => ESPECIES.find(e => e.n === n && (e.f || undefined) === f);
const mega = url => MEGAS.find(m => m.url === url);
const golpe = n => GOLPES.find(m => m.n === n);
const habilidade = n => HABILIDADES.find(a => a.n === n);
const item = n => ITENS.find(i => i.n === n);
const STATS = ['HP', 'Atk', 'Def', 'SpA', 'SpD', 'Spe'];
const GS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

describe('Pokémon do dia', () => {
  const DIA = 864e5, inicio = new Date(2026, 11, 28, 12).getTime();
  const ciclo = DO_DIA.map((_, i) => doDia(DO_DIA, new Date(inicio + i * DIA)));
  it('passa por todos os Pokémon antes de repetir', () => {
    expect(ciclo.map(p => p.nome).sort()).toEqual(ESPECIES.filter(e => !e.f).map(e => e.n).sort());
    expect(doDia(DO_DIA, new Date(inicio + DO_DIA.length * DIA))).toEqual(ciclo[0]);
  });
  it('tem o sprite, os tipos e o endereço da Dex', () => {
    const porUrl = new Map(ESPECIES.map(e => [e.url, e]));
    for (const p of ciclo) {
      const e = porUrl.get(p.url);
      expect([e?.n, e?.sp, e?.v.at(-1)[1][0]], p.nome).toEqual([p.nome, p.sprite, p.tipos]);
    }
  });
  it('é o mesmo o dia todo e muda no dia seguinte', () => {
    const dia = doDia(DO_DIA, new Date(2026, 11, 26, 0, 1));
    expect(doDia(DO_DIA, new Date(2026, 11, 26, 23, 59))).toEqual(dia);
    expect(doDia(DO_DIA, new Date(2026, 11, 27, 0, 1))).not.toEqual(dia);
  });
});

describe('Tipos combinados', () => {
  const mapa = l => Object.fromEntries(l.map(([x, t]) => [x, [...t].sort()]));
  it('defendendo: multiplica os dois tipos; atacando: vale o melhor deles', () => {
    expect(mapa(defendendo(['fire', 'flying'], 9))).toEqual({ 4: ['rock'], 2: ['electric', 'water'], 0.5: ['fairy', 'fighting', 'fire', 'steel'], 0.25: ['bug', 'grass'], 0: ['ground'] });
    expect(mapa(atacando(['fire', 'flying'], 9))).toEqual({ 2: ['bug', 'fighting', 'grass', 'ice', 'steel'], 0.5: ['rock'] });
    expect(defendendo(['flying', 'fire'], 9).map(([x]) => x)).toEqual([4, 2, 0.5, 0.25, 0]);
  });
  it('usa a tabela da geração, só com os tipos que existiam', () => {
    expect(mapa(atacando(['ghost'], 1))).toEqual({ 2: ['ghost'], 0: ['normal', 'psychic'] });
    expect(mapa(atacando(['ghost'], 5))[0.5]).toEqual(['dark', 'steel']);
    expect(mapa(atacando(['ghost'], 9))[0.5]).toEqual(['dark']);
    expect(mapa(defendendo(['fire'], 5))[0.5]).not.toContain('fairy');
  });
});

describe('Times', () => {
  const paginas = new Set(ESPECIES.map(e => e.url));
  it('todo time tem 6 Pokémon com página, colocação e quem jogou', () => {
    for (const f of [mundiais(), smogon()]) {
      const grupos = new Set(f.grupos.map(([k]) => k));
      expect(f.times.length).toBeGreaterThan(50);
      for (const x of f.times) {
        expect(x.t.length, x.n).toBe(6);
        expect(x.t.every(e => paginas.has(e[0]) && e[3] > 0), x.n).toBe(true);
        expect(x.p > 0 && !!x.n && grupos.has(x.g), x.n).toBe(true);
      }
    }
  });
  it('Mundial: do mais novo para o mais antigo, com a mega na página do Pokémon', () => {
    const { grupos, times } = mundiais();
    expect(grupos.map(([k]) => k)).toEqual(['2026', '2025', '2024', '2023']);
    for (const [k] of grupos) expect(times.filter(x => x.g === k).map(x => x.p)).toEqual(times.filter(x => x.g === k).map((_, i) => i + 1));
    expect(times[0]).toMatchObject({ n: 'Takuma Yamazaki', d: 'Japão · 9 a 2 na fase suíça' });
    expect(times[0].t[0].slice(0, 3)).toEqual(['dragonite', 'Dragonite', 'Mega']);
    expect(timesDe('incineroar')).toBe(times.filter(x => x.t.some(e => e[0] === 'incineroar')).length);
    expect(timesDe('caterpie')).toBe(0);
  });
  it('Mundial: todo time tem a lista dos 6, cada set no Pokémon que aprende os golpes', () => {
    const sets = setsDoMundial(), { times } = mundiais();
    // Os mesmos Pokémon se repetem em 83 times: cada página é montada uma vez só
    const paginas = new Map(), pagina = e => paginas.get(e.url) || paginas.set(e.url, paginaEspecie(e)).get(e.url);
    expect(Object.keys(sets).sort()).toEqual(times.map(x => `${x.g}-${x.p}`).sort());
    for (const x of times) {
      const { u, s } = sets[`${x.g}-${x.p}`];
      expect(u).toMatch(/^https:\/\/(vrpastes\.com|pokepast\.es|victoryroad\.pro)\//);
      expect(s.length).toBe(6);
      s.forEach(([, hab, , golpes], i) => {
        const e = ESPECIES.find(o => o.url === x.t[i][0]), onde = `${x.g}-${x.p} ${e.n}`;
        const { dic } = pagina(e), habs = ESPECIES.filter(o => o.num === e.num).flatMap(o => pagina(o).v.at(-1)[1][2].map(h => h[1]));
        // Sem o set trocado entre dois Pokémon do mesmo time. A habilidade pode ser de outra forma (Terapagos muda na batalha)
        expect(habs, onde).toContain(hab);
        // Smeargle copia qualquer golpe; 2026 foi em outro jogo, com golpes que a geração 9 daqui não lista. Um golpe pode
        // faltar na nossa lista (Horn Leech da Ogerpon); set trocado erraria vários.
        if (e.n !== 'Smeargle' && x.g !== '2026') expect(golpes.filter(m => !dic.some(d => d[1] === m)).length, onde).toBeLessThan(2);
      });
    }
  });
  it('Mundial: natureza e EVs só onde a lista trouxe', () => {
    const sets = setsDoMundial();
    expect(sets['2026-1'].s[0]).toEqual(['Dragoninite', 'Multiscale', '', ['Dragon Pulse', 'Heat Wave', 'Extreme Speed', 'Protect'], 'Modest', '', '']);
    expect(sets['2025-1'].s.every(x => x[2] && !x[4] && !x[5] && !x[6])).toBe(true);
    expect(sets['2023-2'].s.every(x => x[4] && x[5])).toBe(true);
  });
  it('formas como as fontes escrevem, e nome curto do torneio', () => {
    expect(['Urshifu Rapid', 'Urshifu Single', 'Indeedee Female', 'Landorus Incarnate', 'Charizard Mega Y'].map(n => acharPokemon(n)[0])).toEqual(['urshifu-rapid-strike', 'urshifu', 'indeedee-f', 'landorus', 'charizard']);
    expect(acharPokemon('Agumon')).toBeUndefined();
    expect(['Smogon Tour Season 38 (Week 7 [SV OU #1])', 'Smogon Tour Season 38 Playoffs', 'Smogon Grand Slam XV - Playoffs', 'The PU Open IX'].map(nomeDoTorneio)).toEqual(['Smogon Tour 38, semana 7', 'Smogon Tour 38, playoffs', 'Smogon Grand Slam XV, playoffs', 'The PU Open IX']);
  });
});

describe('Dex nacional', () => {
  it('tem as 1025 espécies, e cada geração tem as que existiam nela', () => {
    const numeros = g => new Set(linhasPokemon(g).linhas.map(l => l[5]));
    const total = [151, 251, 386, 493, 649, 721, 809, 905, 1025];
    for (const g of GS) {
      const n = numeros(g);
      expect(n.size).toBe(total[g - 1]);
      expect(Math.max(...n)).toBe(total[g - 1]);
    }
  });

  it('cada linha das listas diz em que geração surgiu: o filtro mostra só o que é dela', () => {
    const de = (l, k, g) => l.filter(x => x[k] === g);
    const novos = g => de(linhasPokemon(g).linhas, 8, g).map(l => l[5]);
    expect([Math.min(...novos(3)), Math.max(...novos(3))]).toEqual([252, 386]);
    expect(novos(7)).toContain(26); // Raichu de Alola
    expect([2, 3, 4].map(g => de(linhasGolpes(g), 10, g).length)).toEqual([86, 103, 113]);
    expect([4, 5].map(g => de(linhasHabilidades(g), 5, g).length)).toEqual([47, 41]);
    expect(de(linhasItens(2), 6, 2).map(l => l[1])).toContain('Leftovers');
  });

  it('golpes e habilidades: a contagem de cada geração confere', () => {
    const comuns = g => linhasGolpes(g).filter(l => !l[8]).length;
    expect([1, 2, 3, 4].map(comuns)).toEqual([165, 251, 354, 467]);
    expect(linhasHabilidades(2)).toEqual([]);
    expect([3, 4, 5].map(g => linhasHabilidades(g).length)).toEqual([76, 123, 164]);
  });

  it('cada página tem um endereço só dela, longe do limite de arquivos do Cloudflare Pages', () => {
    for (const l of [ESPECIES, GOLPES, HABILIDADES, ITENS]) {
      expect(new Set(l.map(x => x.url)).size).toBe(l.length);
      expect(l.every(x => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(x.url))).toBe(true);
    }
    expect((ESPECIES.length + GOLPES.length + HABILIDADES.length + ITENS.length) * 2).toBeLessThan(15000);
    expect(endereco('Flabébé')).toBe('flabebe');
    expect(chave('Nidoran♀')).not.toBe(chave('Nidoran♂'));
  });

  it('tipos, stats e habilidades mudam com a geração', () => {
    const clefable = especie('Clefable');
    expect(na(clefable.v, 5)[0]).toEqual(['normal']);
    expect(na(clefable.v, 6)[0]).toEqual(['fairy']);
    const { v, mudou } = paginaEspecie(especie('Gengar'));
    expect(na(v, 2)[2]).toBeFalsy();
    expect(na(v, 6)[2][0][1]).toBe('Levitate');
    expect(na(v, 9)[2][0][1]).toBe('Cursed Body');
    expect(mudou.find(([g]) => g === 7)[1]).toEqual([['Habilidade 1', 'Levitate', 'Cursed Body']]);
    expect(paginaEspecie(clefable).mudou.find(([g]) => g === 6)[1]).toContainEqual(['Tipo', ['normal'], ['fairy']]);
  });

  it('dano recebido usa a tabela de tipos da época', () => {
    const vezes = (d, t) => d[''].find(([, l]) => l.includes(t))?.[0] ?? 1;
    expect(vezes(danoRecebido(['psychic'], null, 1), 'ghost')).toBe(0); // erro famoso dos jogos da geração 1
    expect(vezes(danoRecebido(['psychic'], null, 2), 'ghost')).toBe(2);
    expect(vezes(danoRecebido(['steel'], null, 5), 'dark')).toBe(0.5);
    expect(vezes(danoRecebido(['steel'], null, 6), 'dark')).toBe(1);
    expect(danoRecebido(['dragon'], null, 5)[''].flatMap(x => x[1])).not.toContain('fairy');
    const raio = ['Lightning Rod'];
    expect(danoRecebido(['ground'], raio, 4)).not.toHaveProperty('Lightning Rod');
    expect(danoRecebido(['water'], raio, 5)['Lightning Rod'].find(([x]) => x === 0)[1]).toEqual(['electric']);
  });

  it('versus: todos os Pokémon e megas, com os valores de cada geração', () => {
    const v = linhasVersus(), um = k => v.find(l => l[0] === k);
    expect(new Set(v.map(l => l[0])).size).toBe(v.length);
    expect(v.filter(l => !l[0].includes('.')).length).toBe(ESPECIES.length);
    expect(um('charizard.mega-x')).toMatchObject({ 0: 'charizard.mega-x', 1: 'Charizard', 2: 'Mega X' });
    expect(um('charizard.mega-x')[5]).toEqual([6, 7, 9]);
    expect(na(um('charizard.mega-x')[6], 6)).toEqual([['fire', 'dragon'], [78, 130, 111, 130, 85, 100], ['Tough Claws']]);
    expect(na(um('clefable')[6], 5)[0]).toEqual(['normal']);
    expect(v.every(l => l[5].every(g => na(l[6], g)))).toBe(true);
    // A página do versus liga a habilidade pelo endereço do nome
    expect(HABILIDADES.every(a => a.url === endereco(a.n))).toBe(true);
    expect([1, 2, 6].map(g => tiposEm(g).length)).toEqual([15, 17, 18]);
  });

  it('versus: quem é mais rápido, o ataque de um no outro e a habilidade que muda o dano', () => {
    const ler = k => { const [, nome, forma, sprite, icone, gs, v] = linhasVersus().find(l => l[0] === k); return { k, nome, forma, sprite, icone, gs, v }; };
    const ver = (a, b, g) => { const x = ladoDe(ler(a), g), y = ladoDe(ler(b), g); return desenhar(h(Comparacao, { a: x, b: y, tipos: tiposEm(g), stats: STATS.map((n, i) => [n, x.stats[i], y.stats[i]]) })); };
    const ataca = html => [...html.matchAll(/class="vs-ataca.*?<\/ul>/g)].map(([p]) => [...p.matchAll(/type t-(\w+)".*?class="mu-x (\w+)">([^<]+)/g)].map(m => m.slice(1)));

    const um = ver('garchomp', 'gengar', 9);
    expect(um).toContain('<b>Gengar</b> é mais rápido: 110 × 102 de Speed');
    // O 2× é bom para quem ataca: verde, ao contrário do dano recebido
    expect(ataca(um)).toEqual([[['dragon', 'igual', '1×'], ['ground', 'resist', '2×']], [['ghost', 'igual', '1×'], ['poison', 'immune', '½×']]]);
    expect(um).toMatch(/class="vs-n"><span>HP<\/span><small[^>]*><svg.*?#esq-p.*?\+48/);
    // Cada coluna de habilidades diz de quem é
    expect(um).toMatch(/vs-habs"><div><h4>Garchomp<\/h4>.*Rough Skin.*<\/div><div><h4>Gengar<\/h4>.*Cursed Body/);
    expect(um).not.toContain('<select');

    // Levitate tira o Ground do Bronzong; só quem tem habilidade que muda a conta ganha o menu
    expect(ver('garchomp', 'bronzong', 9).match(/<select/g)).toHaveLength(1);
    expect(Object.keys(ladoDe(ler('bronzong'), 9).dano)).toEqual(['', 'Levitate', 'Heatproof']);
    expect(Object.keys(ladoDe(ler('gengar'), 1).dano)).toEqual(['']);
    expect(ladoDe(ler('gengar'), 1).habilidades).toBeNull();

    // Duas formas do mesmo Pokémon: o nome da forma é o que separa uma da outra
    const megas = ver('charizard.mega-y', 'charizard.mega-x', 9);
    expect(megas).toContain('Empate em Speed: 100');
    expect(megas).toContain('Mega Y ataca');
  });

  it('versus: toda peça da comparação tem estilo (as barras de stats já sumiram porque a regra delas saiu)', () => {
    const css = ['src/styles/main.css', 'site/src/estilo.css'].map(f => readFileSync(f, 'utf8')).join('');
    const classes = new Set([...readFileSync('src/pecas/Comparacao.jsx', 'utf8').matchAll(/\bvs-[a-z]+/g)].map(m => m[0]));
    expect(classes.size).toBeGreaterThan(10);
    expect([...classes].filter(c => !new RegExp(`\\.${c}(?![\\w-])`).test(css))).toEqual([]);
  });

  it('versus: o layout largo segue a largura da peça, e não a da tela, porque a janela do save é estreita', () => {
    for (const f of ['src/styles/main.css', 'src/styles/redondo.css']) {
      const css = readFileSync(f, 'utf8');
      expect(css).toContain('@container vs (');
      const porTela = css.split('@media (min-width').slice(1).map(x => x.slice(0, x.search(/\n\}|\} \}/)));
      expect(porTela.filter(x => /\.vs-(?!topo\) \{ width)/.test(x))).toEqual([]);
    }
  });

  it('filtro por golpe: a mesma lista da página do Pokémon, com ovo e a última geração de quem não tem', () => {
    const l = new Map(linhasAprende(9).map(([n, s]) => [n, s.split(' ').map(x => ESPECIES[parseInt(x, 36)])]));
    expect(l.get('Earthquake').map(e => e.n)).toContain('Garchomp');
    const garchomp = especie('Garchomp'), { golpes, dic } = paginaEspecie(garchomp);
    const daPagina = new Set(golpes[9].flatMap(s => (s ? s.split(' ') : [])).map(x => dic[parseInt(x.split('.').at(-1), 36)][1]));
    expect(new Set([...l].filter(([, es]) => es.includes(garchomp)).map(([n]) => n))).toEqual(daPagina);
    // Fora da geração 9: valem os golpes da última em que tem lista, como na página
    const antigo = ESPECIES.find(e => !e.ap[9] && e.ap[7]), p = paginaEspecie(antigo);
    const ultima = p.golpes[Math.max(...Object.keys(p.golpes))];
    const primeiro = p.dic[parseInt(ultima[0].split(' ')[0].split('.')[1], 36)][1];
    expect(l.get(primeiro)).toContain(antigo);
    expect(linhasAprende(1).find(([n]) => n === 'Surf')[1].split(' ').length).toBeLessThan(151);
  });

  it('posição do stat e vizinhos na lista', () => {
    expect(posicaoDosStats(especie('Blissey'), 9)[0]).toBe(99); // o maior de todos: nunca 100, porque ninguém supera a si mesmo
    expect(posicaoDosStats(especie('Kleavor'), 9).slice(0, 6)).toEqual([50, 96, 77, 20, 49, 67]);
    expect(posicaoDosStats(especie('Shuckle'), 9)[1]).toBeLessThan(2);
    expect(posicaoDosStats(especie('Mewtwo'), 1)[6]).toBe(99);
    expect(paginaEspecie(ESPECIES[0]).viz).toEqual([null, 'ivysaur~2~2', 1, ESPECIES.length + MEGAS.length]);
    // As megas entram no meio da lista, com o nome no lugar do número
    expect(paginaEspecie(especie('Charizard')).viz.slice(0, 2)).toEqual(['charmeleon~5~5', 'charizard-mega-x~10034~6~Mega_X']);
    expect(paginaMega(mega('charizard-mega-x')).viz.slice(0, 2)).toEqual(['charizard~6~6', 'charizard-mega-y~10035~6~Mega_Y']);
    expect(paginaGolpe(GOLPES.at(-1)).viz[1]).toBe(null);
    // Habilidade que só aparece como oculta
    const so = new Map(linhasHabilidades(9).map(a => [a[1], a[6]]));
    expect([so.get('Multiscale'), so.get('Levitate')]).toEqual([1, 0]);
  });

  it('competitivo: só nas gerações com estatística, com a mega na mesma página e tudo ligado', () => {
    const { uso } = paginaEspecie(especie('Garchomp'));
    expect(Object.keys(uso)).toEqual(['5', '8', '9']);
    // Na 9, o formato oficial vem primeiro; quem não está nele fica só com o National Dex
    expect(uso[9][0]).toMatchObject({ nome: 'Garchomp', grupo: 'Oficial de duplas', pontos: true });
    expect(uso[9].find(u => u.grupo === 'National Dex')).toMatchObject({ nome: 'Garchomp', formato: 'Gen 9 National Dex', pontos: false });
    expect([...new Set(paginaEspecie(especie('Great Tusk')).uso[9].map(u => u.grupo))]).toEqual(['National Dex']);
    expect(paginaEspecie(especie('Basculegion')).uso[9][0].golpes[0][0][1]).toBe('Last Respects');
    expect(uso[9][0].golpes.map(x => x[0][1])).toContain('Earthquake');
    expect(paginaEspecie(especie('Charizard')).uso[9].map(u => u.nome)).toContain('Mega Y');
    expect(paginaEspecie(especie('Arceus')).uso[9].map(u => u.nome)).toContain('Fairy');
    expect(paginaEspecie(especie('Raichu', 'Alola')).uso[3]).toBeUndefined();
    expect(paginaEspecie(especie('Meowstic', 'F')).uso[9].filter(u => u.pontos).map(u => u.nome)).toEqual(['Mega']);
    let n = 0;
    for (const e of ESPECIES) for (const l of Object.values(usoDe(e))) for (const u of l) {
      n++;
      for (const [r, p] of [...u.golpes, ...u.itens, ...u.habs]) if (!r[0] || !(p > 0 && p <= 100)) throw new Error(`${e.n}: ${r}`);
    }
    expect(n).toBeGreaterThan(1000);
  });

  it('golpe muda de tipo, categoria e poder', () => {
    const bite = golpe('Bite');
    expect(na(bite.v, 1).slice(0, 2)).toEqual(['normal', 0]);
    expect(na(bite.v, 3).slice(0, 2)).toEqual(['dark', 1]);
    expect(na(bite.v, 4).slice(0, 2)).toEqual(['dark', 0]);
    expect(paginaGolpe(golpe('Thunderbolt')).mudou).toContainEqual([6, [['Poder', '95', '90']]]);
  });

  it('Mega e Primal têm página própria, com o que muda em cada geração', () => {
    const x = paginaMega(mega('charizard-mega-x'));
    expect(x).toMatchObject({ nome: 'Mega Charizard X', vs: 'charizard.mega-x', gs: [9, 7, 6], de: ['charizard', 'Charizard'], item: ['charizardite-x', 'Charizardite X'], kg: 110.5, m: 1.7 });
    expect(na(x.v, 6).slice(0, 2)).toEqual([['fire', 'dragon'], [78, 130, 111, 130, 85, 100]]);
    expect(na(x.dano, 9)[''][0]).toEqual([2, ['ground', 'rock', 'dragon']]);
    const sd = g => na(paginaMega(mega('alakazam-mega')).v, g)[1][4];
    expect([sd(6), sd(7)]).toEqual([95, 105]);
    expect(paginaMega(mega('rayquaza-mega')).golpe[1]).toBe('Dragon Ascent');
    expect(paginaMega(mega('groudon-primal'))).toMatchObject({ nome: 'Primal Groudon', gs: [7, 6] });
    // Vêm de uma forma, não do Pokémon comum
    expect(['floette-eternal-mega', 'zygarde-complete-mega'].map(u => paginaMega(mega(u)).nome)).toEqual(['Mega Floette', 'Mega Zygarde']);
    expect(['meowstic-mega', 'meowstic-f-mega'].map(u => paginaMega(mega(u)).nome)).toEqual(['Mega Meowstic', 'Mega Meowstic F']);
    // A mega nunca muda o HP: serve de prova de que a forma de origem está certa
    for (const m of MEGAS) { const p = paginaMega(m); expect(p.v.at(-1)[1][1][0], m.url).toBe(p.base.at(-1)[1][0]); }
  });
  it('todo golpe da lista de um Pokémon tem ao menos um valor, mesmo os de Hisui que a fonte só conhece na 9', () => {
    const p = paginaEspecie(especie('Kleavor')), stone = p.dic.find(d => d[1] === 'Stone Axe');
    expect(na(stone[2], 8)).toBeNull(); // a tela usa stone[2][0], sem parar
    expect(stone[2][0][1]).toEqual(['rock', 0, 65]);
    // A lista de toda página sai de GOLPES: conferir cada golpe uma vez vale por todas, sem montar as páginas.
    expect(GOLPES.filter(m => !m.v[0]?.[1]).map(m => m.n)).toEqual([]);
  });
  it('outras formas vêm com sprite, tipos e BST, inclusive as regionais', () => {
    const f = (n, forma) => paginaEspecie(especie(n, forma)).formas;
    expect(f('Vulpix')).toEqual([{ url: 'vulpix-alola', nome: 'Alola', sp: 10103, g: 7, tipos: [[7, ['ice']]], bst: [[7, 299]] }]);
    expect(f('Vulpix', 'Alola').map(x => [x.url, x.nome])).toEqual([['vulpix', 'Vulpix']]);
    expect(f('Calyrex').map(x => [x.nome, na(x.tipos, 9).join()])).toEqual([['Ice', 'psychic,ice'], ['Shadow', 'psychic,ghost']]);
  });
  it('lista: as megas vêm logo depois do Pokémon, com os próprios tipos, e os links dos times abrem a página delas', () => {
    const l = linhasPokemon(9).linhas, i = l.findIndex(x => x[0] === 'charizard');
    expect(l.slice(i, i + 3).map(x => [x[0], x[2], x[6].join()])).toEqual([['charizard', null, 'fire,flying'], ['charizard-mega-x', 'Mega X', 'fire,dragon'], ['charizard-mega-y', 'Mega Y', 'fire,flying']]);
    // Primal não existe na 9, mas entra na lista de todas as gerações, marcado
    expect(l.find(x => x[0] === 'groudon-primal')[9] & MARCA.fora).toBeTruthy();
    expect(linhasPokemon(8).linhas.some(x => x[9] & MARCA.mega)).toBe(false);
    expect(achar(nomesDeTudo(), 'mega charizard').flatMap(g => g.lista.map(x => x.url))).toEqual(['charizard-mega-x', 'charizard-mega-y']);
    expect(acharPokemon('Charizard Mega Y')).toEqual(['charizard', 'Charizard', 'Mega Y', 10035, 0, 'charizard-mega-y']);
  });

  it('Mega, Primal e Gigantamax aparecem na página de quem se transforma, só nas gerações em que existem', () => {
    const { x } = paginaEspecie(especie('Charizard'));
    expect(x.map(t => t.nome)).toEqual(['Mega Charizard X', 'Mega Charizard Y', 'Gigantamax Charizard']);
    expect(x[0]).toMatchObject({ url: 'charizard-mega-x', tipos: ['fire', 'dragon'], curto: 'Mega X', bst: [[6, 634]], gs: [6, 7, 9] });
    expect(paginaEspecie(especie('Alakazam')).x[0].bst).toEqual([[6, 590], [7, 600]]);
    expect(x[2]).toMatchObject({ gs: [8] });
    expect(x[2].golpe).toEqual(['g-max-wildfire', 'G-Max Wildfire']);
    // Mega nova já liberada nas batalhas é confirmada; as outras seguem como prováveis
    expect(paginaMega(mega('dragonite-mega'))).toMatchObject({ novo: false, gs: [9] });
    expect(na(paginaMega(mega('dragonite-mega')).v, 9)[2][1]).toBe('Multiscale');
    expect(ESPECIES.filter(e => (e.x || []).some(t => t.novo)).map(e => e.n)).toEqual(['Darkrai', 'Zygarde', 'Magearna', 'Zeraora']);
    const com = (g, m) => linhasPokemon(g).linhas.filter(l => l[9] & m).length;
    expect(com(5, MARCA.mega)).toBe(0);
    expect(com(6, MARCA.mega)).toBeGreaterThan(40);
    expect(com(8, MARCA.mega)).toBe(0);
    expect(com(8, MARCA.gmax)).toBeGreaterThan(30);
  });

  it('Z-Move e Max Move aparecem no golpe de origem', () => {
    const t = paginaGolpe(golpe('Thunderbolt'));
    expect(t.z).toMatchObject({ poder: 175, golpe: ['gigavolt-havoc', 'Gigavolt Havoc'], item: ['electrium-z', 'Electrium Z'] });
    expect(t.max).toMatchObject({ poder: 130, golpe: ['max-lightning', 'Max Lightning'] });
    expect(paginaGolpe(golpe('Splash')).z).toEqual({ texto: 'sobe em 3 Attack' });
    expect(paginaGolpe(golpe('Catastropika')).cristal).toMatchObject({ base: ['volt-tackle', 'Volt Tackle'] });
    // Os 18 tipos têm Z-Move e Max Move
    for (const m of GOLPES) if (typeof m.z === 'number' && m.z > 0) expect(paginaGolpe(m).z, m.n).not.toBe(null);
  });

  it('golpes aprendidos são de um jogo da geração, com o número do TM dele', () => {
    const { golpes, dic } = paginaEspecie(especie('Garchomp'));
    const nome = (g, k, r) => golpes[g][k].split(' ').filter(x => x.startsWith(`${r}.`)).map(x => dic[parseInt(x.split('.')[1], 36)][1]);
    expect(nome(4, 1, 'TM26')).toEqual(['Earthquake']);
    expect(golpes[4][3]).not.toBe(''); // golpes de ovo vêm do Gible
    expect(aprende(especie('Garchomp'), 4).ovo).toEqual([]);
    expect(aprende(especie('Starly'), 8).vg).toBe(23); // fora de Sword/Shield: vale Brilliant Diamond
  });

  it('quem aprende e quem tem apontam para a posição certa na lista', () => {
    linhasPokemon(3).linhas.forEach(l => expect(ESPECIES[l[POS]].url).toBe(l[0]));
    const nomes = s => s.split(' ').map(x => ESPECIES[parseInt(x.split('.')[0], 36)].n);
    expect(nomes(paginaHabilidade(habilidade('Levitate')).quem[3][0])).toContain('Gengar');
    expect(nomes(paginaHabilidade(habilidade('Levitate')).quem[7][0])).not.toContain('Gengar');
    expect(nomes(paginaGolpe(golpe('Earthquake')).quem[1][1])).toContain('Snorlax');
    // O golpe de ovo passa para quem evolui, sem repetir quem já aprende de outro jeito
    expect(paginaGolpe(golpe('Last Respects')).quem[9].map(s => (s ? nomes(s) : []))).toEqual([['Houndstone'], [], [], ['Basculin'], ['Basculegion', 'Basculegion']]);
    for (const g of [3, 9]) for (const m of GOLPES) { const q = paginaGolpe(m).quem[g]; if (!q) continue; const ja = new Set(q.slice(0, 4).flatMap(s => s.split(' ')).map(x => x.split('.')[0])); for (const x of q[4].split(' ')) if (x && ja.has(x)) throw new Error(m.n); }
  });

  it('todo golpe e toda habilidade têm descrição em português em todas as gerações', () => {
    const semPt = [];
    for (const [l, pagina] of [[GOLPES, paginaGolpe], [HABILIDADES, paginaHabilidade]]) for (const x of l) for (const [g, [, de]] of pagina(x).t) if (de === 'en') semPt.push(`${x.n} (${g})`);
    expect(semPt).toEqual([]);
    expect(GOLPES.filter(m => !m.t.length).map(m => m.n)).toEqual(['Nihil Light']); // novo: a fonte ainda não descreve
    const lr = paginaHabilidade(habilidade('Lightning Rod'));
    expect(na(lr.t, 3)[0]).not.toContain('imune');
    expect(na(lr.t, 9)[0]).toContain('é imune a golpes do tipo Electric');
  });

  it('o português por extenso diz o mesmo que a fonte, em cada geração: os mesmos números e os mesmos nomes', () => {
    // A tradução vai frase por frase (textos-completos-pt.json): número trocado ou nome esquecido é erro de tradução
    const numeros = s => (s.match(/\d+(?:[.,]\d+)?/g) || []).map(x => x.replace(',', '.')).sort().join(' ');
    // "one additional PP" vira "1 PP a mais", "are 0" vira "sem mudanças", e a conta do Belly Drum antigo sobe "de 2 em 2"
    const poremExtenso = /one additional PP|stat stages are 0|it is raised by 2, and if its|does not reset upon/;
    expect(Object.entries(FRASES_PT).filter(([en, pt]) => !poremExtenso.test(en) && numeros(en) !== numeros(pt)).map(([en]) => en)).toEqual([]);
    const nomes = [...GOLPES, ...HABILIDADES, ...ITENS].map(x => x.n).filter(n => / /.test(n)).concat(tiposEm(9).map(t => `${t}-type`));
    const esquecidos = Object.entries(FRASES_PT).flatMap(([en, pt]) => nomes.filter(n => en.includes(n) && !pt.includes(n.replace('-type', ''))).map(n => `${n}: ${en}`));
    expect(esquecidos).toEqual([]);
    for (const [tipo, l, pagina] of [['golpes', GOLPES, paginaGolpe], ['habilidades', HABILIDADES, paginaHabilidade]]) for (const x of l) if (COMPLETOS[tipo][x.n]) {
      expect(pagina(x).t.map(([g]) => g), x.n).toEqual(COMPLETOS[tipo][x.n].map(([g]) => g));
      for (const [, [s]] of pagina(x).t) if (/\{L\}|,? (and|or) |\.\.|undefined/.test(s)) throw new Error(`${x.n}: ${s}`);
    }
  });

  it('a frase da habilidade na lista é a da geração escolhida', () => {
    const frase = (n, g) => linhasHabilidades(g).find(x => x[1] === n)[3];
    expect([3, 9].map(g => /Utility Umbrella/.test(frase('Chlorophyll', g)))).toEqual([false, true]);
    expect([3, 9].map(g => /Ghost/.test(frase('Arena Trap', g)))).toEqual([false, true]);
  });

  it('nenhuma frase traduzida sobra sem uso', () => {
    const usadas = new Set([['golpes', GOLPES], ['habilidades', HABILIDADES]].flatMap(([k, l]) => l.flatMap(x => (COMPLETOS[k][x.n] || x.t).flatMap(([, s]) => frasesDe(s).map(([f]) => f)))));
    expect(Object.keys(FRASES_PT).filter(f => !usadas.has(f))).toEqual([]);
  });

  it('item: gerações, TM por geração, evolução, Mega Stone e Z-Crystal', () => {
    expect(paginaItem(item('Venusaurite'))).toMatchObject({ gs: [6, 7, 9] });
    expect(paginaItem(item('Venusaurite')).mega[0][1]).toBe('Venusaur');
    const tm = paginaItem(item('TM26')).tm;
    expect(tm.find(x => x[0] === 1)[2]).toBe('Earthquake');
    expect(tm.find(x => x[0] === 8)[2]).toBe('Scary Face');
    expect(paginaItem(item('Fire Stone')).evolui.map(([a, b]) => `${a[1]} ${b[1]}`)).toContain('Eevee Flareon');
    expect(linhasItens(1).map(l => l[1])).toContain('Potion');
    expect(linhasItens(1).map(l => l[1])).not.toContain('Leftovers');
    expect(ITENS.filter(i => /VAR|\x02/.test(i.t[0]?.[1] || '')).length).toBe(0);
  });

  it('todo item com descrição tem o texto em português, e as descrições por nome são de itens que existem', () => {
    const semTraducao = ITENS.filter(i => paginaItem(i).t.some(([, x]) => x && x[1] === 'en')).map(i => i.n);
    expect(semTraducao).toEqual([]);
    const nomes = new Set(ITENS.map(i => i.n));
    expect(NOMES.filter(n => !nomes.has(n))).toEqual([]);
    const texto = n => paginaItem(item(n)).t.at(-1)[1][0];
    expect(paginaItem(item('Light Ball')).t.map(([, x]) => x[0])).toContain('Com Pikachu, dobra o poder dos golpes.');
    expect(texto('Courage Candy L')).toBe('Aumenta o stat Def. Esp. do Pokémon. Só a partir do nível 30.');
    expect(texto('Cucumber')).toBe('Ingrediente para sanduíches, de sabor azedo e amargo.');
  });

  describe('busca geral', () => {
    const indice = { ...nomesDeTudo(), times: jogadores() };
    const busca = q => achar(indice, q).map(g => [g.tipo, ...g.lista.map(x => x.nome + (x.forma ? ` (${x.forma})` : ''))]);
    const abre = q => enderecoDe(achar(indice, q)[0].lista[0]);
    it('separa por assunto, com o nome mais parecido primeiro', () => {
      expect(busca('char').map(g => g.slice(0, 2))).toEqual([['pokemon', 'Charmander'], ['golpes', 'Charge'], ['itens', 'Charcadet Soot'], ['habilidades', 'Cute Charm']]);
      expect(busca('CHARIZARD')[0].slice(0, 2)).toEqual(['pokemon', 'Charizard']);
      expect(busca('earthquake')).toEqual([['golpes', 'Earthquake']]);
      expect(busca('levitate')).toEqual([['habilidades', 'Levitate']]);
      expect(busca('light ball')).toEqual([['itens', 'Light Ball']]);
      expect(busca('protect')[0][0]).toBe('golpes');
      expect(busca('flabebe')[0][1].normalize('NFC')).toBe('Flabébé'.normalize('NFC'));
      expect(busca('  ')).toEqual([]);
      expect(busca('zzzz')).toEqual([]);
    });
    it('acha os tipos em inglês, em português e em espanhol, só pelo começo da palavra', () => {
      expect(busca('fogo')).toEqual([['tipos', 'Fire (Fogo)']]);
      expect([abre('fogo'), abre('agua'), abre('Dragão'), abre('fairy')]).toEqual(['fire', 'water', 'dragon', 'fairy'].map(x => `/dex/tipos/?tipo=${x}`));
      expect([abre('fuego'), abre('siniestro'), abre('bicho')]).toEqual(['fire', 'dark', 'bug'].map(x => `/dex/tipos/?tipo=${x}`));
      setLang('es');
      expect(busca('fogo')).toEqual([['tipos', 'Fire']]); // sem o detalhe: em espanhol, o próprio nome aparece como "Fuego"
      setLang('pt');
      expect(busca('ark').some(g => g[0] === 'tipos')).toBe(false);
      for (const tipo of tiposEm(9)) expect(abre(tipo)).toBe(`/dex/tipos/?tipo=${tipo}`);
    });
    it('as setas vão do campo ao último resultado e voltam, sem dar a volta', () => {
      expect([-1, 0, 1, 2].map(i => passo('ArrowDown', i, 3))).toEqual([0, 1, 2, null]);
      expect([-1, 0, 1, 2].map(i => passo('ArrowUp', i, 3))).toEqual([null, -1, 0, 1]);
      expect([passo('ArrowDown', -1, 0), passo('a', 0, 3)]).toEqual([null, null]);
    });
    it('natureza e jogador abrem a página já filtrada', () => {
      expect(abre('adamant')).toBe('/dex/naturezas/?mais=atk&menos=spa');
      expect(abre('hardy')).toBe('/dex/naturezas/');
      const times = { mundial: mundiais().times, smogon: smogon().times };
      for (const [url, nome] of indice.times) {
        const p = new URLSearchParams(url);
        expect(times[p.get('de') || 'mundial'].some(x => x.n === nome && x.n === p.get('jogador')), nome).toBe(true);
      }
    });
    it('todo resultado de Pokémon, golpe, habilidade e item leva a uma página que existe', () => {
      const paginas = { pokemon: [...ESPECIES, ...MEGAS], golpes: GOLPES, habilidades: HABILIDADES, itens: ITENS };
      for (const [tipo, l] of Object.entries(paginas)) { const urls = new Set(l.map(x => x.url)); expect(indice[tipo].filter(x => !urls.has(x[0]))).toEqual([]); }
      expect(abre('Thunderbolt')).toBe('/dex/golpes/thunderbolt/');
    });
  });

  it('método de evolução em português para toda condição', () => {
    const cond = new Set(ESPECIES.map(e => e.evo?.cond).filter(Boolean));
    expect([...cond].filter(c => !CONDICOES[c])).toEqual([]);
  });
});

describe('Dex geral guardada para usar sem internet', () => {
  it('as partes juntas têm a mesma página que a internet mostra, uma por endereço', async () => {
    const { TODAS_AS_PARTES, pacote } = await import('../site/src/dados/pacotes.js');
    const { parteDe } = await import('../site/src/chave.js');
    const junto = { pokemon: {}, golpes: {}, habilidades: {}, itens: {} };
    for (const [tipo, i] of TODAS_AS_PARTES) {
      const p = pacote(tipo, i);
      for (const url of Object.keys(p)) expect(parteDe(tipo, url)).toBe(i);
      Object.assign(junto[tipo], p);
    }
    expect(Object.keys(junto.pokemon)).toHaveLength(ESPECIES.length + MEGAS.length);
    expect(junto.pokemon.charizard).toMatchObject(paginaEspecie(especie('Charizard')));
    expect(junto.pokemon['charizard-mega-x']).toEqual(paginaMega(mega('charizard-mega-x')));
    for (const [tipo, lista, pagina] of [['golpes', GOLPES, paginaGolpe], ['habilidades', HABILIDADES, paginaHabilidade], ['itens', ITENS, paginaItem]]) {
      expect(Object.keys(junto[tipo]), tipo).toHaveLength(lista.length);
      expect(junto[tipo][lista[0].url]).toEqual(pagina(lista[0]));
    }
  }, 20000); // monta as mais de 4 mil páginas
  it('as imagens são o sprite de cada Pokémon, mega e forma, sem repetir', async () => {
    const { imagens } = await import('../site/src/dados/pacotes.js');
    const l = imagens();
    expect(new Set(l).size).toBe(l.length);
    for (const e of [...ESPECIES, ...MEGAS.map(m => m.x)]) if (e.sp) expect(l.some(u => u.endsWith(`/pokemon/${e.sp}.png`)), e.n).toBe(true);
  });
});
