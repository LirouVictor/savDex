// Os nomes do jogo em espanhol: só na tela. Dados, contas e exportações continuam em inglês.
import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { Fragment, h } from 'preact';
import desenhar from 'preact-render-to-string';
import TABELA from '../src/i18n/es-nomes.json';
import ES from '../src/i18n/es.js';
import { emOrdem, nome, nomeForma, nomesDaBusca, nomesEm, pouparApelidos, setLang, t } from '../src/i18n.js';
import { Menu, Tipo } from '../src/pecas/base.jsx';
import { LinhaPokemon } from '../src/pecas/Linhas.jsx';
import { searchMons } from '../src/search.js';
import { showdownTeam } from '../src/export.js';
import { achar } from '../src/busca.js';
import { buildDemoSave } from '../src/demo/demo.js';
import { loadSave } from '../src/parser/index.js';
import { NATURES } from '../src/parser/natures.js';
import BASE from '../src/data/tables.js';
import G3 from '../src/data/gen3.json';
import QUETZAL from '../src/data/quetzal.json';
import { GOLPES, HABILIDADES, ITENS } from '../site/src/dados/dex.js';

const espanhol = () => setLang('es', ES, null, TABELA);
afterAll(() => setLang('pt'));

describe('nomes do jogo em espanhol', () => {
  beforeAll(espanhol);
  afterEach(() => pouparApelidos([]));

  it('golpe, habilidade, item, natureza, tipo, stat e Pokémon', () => {
    expect(['Ice Beam', 'Levitate', 'Leftovers', 'Adamant', 'fire', 'Sp. Atk', 'Atk', 'HP', 'Type: Null', 'Pikachu'].map(nome))
      .toEqual(['Rayo Hielo', 'Levitación', 'Restos', 'Firme', 'Fuego', 'At. Esp.', 'Atq', 'PS', 'Código Cero', 'Pikachu']);
    expect(['TM13', 'HM03', 'TM13 Ice Beam', 'As One (Glastrier)'].map(nome)).toEqual(['MT13', 'MO03', 'MT13 Rayo Hielo', 'Unidad Ecuestre (Glastrier)']);
    expect(['Heat', 'Alola', 'Ice', null].map(nomeForma)).toEqual(['Calor', 'Alola', 'Glacial', null]);
  });

  it('todo golpe, habilidade e item da Dex tem nome em espanhol, menos os que são iguais ou não têm versão oficial', () => {
    expect(NATURES.filter(n => nome(n) === n)).toEqual([]);
    // Iguais nos dois idiomas ou sem tradução na fonte: poucos. Um gerador quebrado derrubaria centenas
    for (const l of [GOLPES, HABILIDADES, ITENS]) {
      const comNome = l.filter(x => !x.n.startsWith('★')); // os fragmentos ★And15 são códigos
      expect(comNome.filter(x => nome(x.n) === x.n).length / comNome.length).toBeLessThan(0.05);
    }
  });

  it('no meio de um texto, só o que é nome, e traduzir de novo não muda nada', () => {
    expect(nomesEm('Si usa Solar Beam con Life Orb, pierde HP')).toBe('Si usa Rayo Solar con Vidasfera, pierde PS');
    expect(nomesEm('Pokémon Ruby/Sapphire')).toBe('Pokémon Ruby/Sapphire');
    expect(nomesEm('Sube su Sp. Atk.')).toBe('Sube su At. Esp.');
    expect(['Mime Jr.', 'Punk Rock', 'Exotic Lure', '10,000,000 Volt Thunderbolt'].map(nomesEm)).toEqual(['Mime Jr.', 'Punk Rock', 'Exotic Lure', 'Gigarrayo Fulminante']);
    expect(nomesEm('Gemini Flash')).toBe('Gemini Flash');
    expect(nomesEm('Rock Tunnel')).toBe('Rock Tunnel');
    expect(nomesEm('un rest de prueba')).toBe('un rest de prueba');
    expect([...GOLPES, ...HABILIDADES, ...ITENS].filter(x => !['Ruby', 'Sapphire', 'Pearl'].includes(x.n) && nomesEm(x.n) !== nome(x.n)).map(x => x.n)).toEqual([]);
    const dobrados = Object.values(TABELA).filter(x => nomesEm(x) !== x);
    expect(dobrados).toEqual([]);
  });

  it('o apelido igual a um nome do jogo fica como a pessoa escreveu', () => {
    pouparApelidos(['Ghost']);
    expect(nomesEm('Ghost usa Ice Beam')).toBe('Ghost usa Rayo Hielo');
    pouparApelidos([]);
    expect(nomesEm('Ghost')).toBe('Fantasma');
  });

  it('tudo o que o Preact desenha sai traduzido, menos texto cru', () => {
    expect(desenhar(h(Tipo, { t: 'fire' }))).toBe('<span class="type t-fire">Fuego</span>');
    expect(desenhar(h('p', { title: 'Ice Beam' }, 'Con ', h('b', null, 'Life Orb')))).toBe('<p title="Rayo Hielo">Con <b>Vidasfera</b></p>');
    expect(desenhar(h(Fragment, null, 'Surf ', ['Ice Beam']))).toBe('Surf Rayo Hielo');
    expect(desenhar(h('pre', null, 'Ice Beam'))).toBe('<pre>Ice Beam</pre>');
    expect(desenhar(h('b', { translate: 'no' }, 'Ice Beam'))).toContain('Ice Beam');
    // O valor é a chave dos dados
    expect(desenhar(h(Menu, { opcoes: [['fire', 'Fire']], valor: '', mudar() {} }))).toContain('value="fire">Fuego');
    expect(desenhar(h(LinhaPokemon, { abre: { href: '/' }, src: '', nome: 'Calyrex', forma: 'Ice', tipos: [], bst: 1 }))).toContain('(Glacial)');
  });

  it('a lista segue a ordem do nome que aparece', () => {
    expect(emOrdem(['Acid', 'Close Combat', 'Surf'], x => x)).toEqual(['Close Combat', 'Acid', 'Surf']); // A Bocajarro, Ácido, Surf
  });

  it('as buscas aceitam os dois idiomas', () => {
    expect(nomesDaBusca('Ice Beam')).toBe('Ice Beam Rayo Hielo');
    const mon = { nickname: '', species: { name: 'Lapras', types: ['water', 'ice'] }, moves: [{ name: 'Ice Beam' }], ability: { name: 'Water Absorb' }, item: { name: 'Leftovers' } };
    for (const q of ['ice beam', 'rayo hielo', 'absorbe agua', 'restos', 'leftovers']) expect(searchMons([mon], { q })).toHaveLength(1);
    const indice = { golpes: [['earthquake', 'Earthquake']] };
    for (const q of ['terremoto', 'earthquake']) expect(achar(indice, q)[0].lista[0].url).toBe('earthquake');
  });

  it('o montador, a IA e o Showdown continuam com o nome em inglês', async () => {
    expect(t('ensine {move} ({when})', { move: 'Ice Beam', when: 'x' })).toContain('Ice Beam');
    const { data } = loadSave(buildDemoSave(BASE), BASE, G3, null, null, QUETZAL), texto = showdownTeam(data.party);
    setLang('pt');
    expect(texto).toBe(showdownTeam(data.party));
    expect(texto).toMatch(/Nature\n/);
    espanhol();
  });
});

describe('nos outros idiomas', () => {
  it('o nome fica em inglês, mesmo com a tabela carregada', () => {
    for (const l of ['pt', 'en']) {
      setLang(l);
      expect([nome('Ice Beam'), nomeForma('Heat'), nomesEm('Life Orb'), nomesDaBusca('Surf')]).toEqual(['Ice Beam', 'Heat', 'Life Orb', 'Surf']);
      expect(desenhar(h(Tipo, { t: 'fire' }))).toContain('>fire<');
      expect(emOrdem(['Acid', 'Close Combat'], x => x)).toEqual(['Acid', 'Close Combat']);
    }
  });
});
