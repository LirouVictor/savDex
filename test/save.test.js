// Página do save (src/save/): resumo, equipe, PC com a busca e o detalhe de um Pokémon
import { describe as suite, it, expect } from 'vitest';
import { h } from 'preact';
import desenhar from 'preact-render-to-string';
import BASE from '../src/data/tables.js';
import G3 from '../src/data/gen3.json';
import Q from '../src/data/quetzal.json';
import { loadSave } from '../src/parser/load.js';
import { buildDemoSave } from '../src/demo/demo.js';
import { danoPorHabilidade } from '../src/analysis.js';
import { Analise, Equipe, Resumo, Treinador } from '../src/save/Pagina.jsx';
import { Pc } from '../src/save/Pc.jsx';
import { DetalheDoSave } from '../src/save/Detalhe.jsx';
import { CartaoDaEquipe, LinhaDoSave } from '../src/save/pecas.jsx';

const { data, T } = loadSave(buildDemoSave(BASE), BASE, G3, null, null, Q);
const todos = [...data.party, ...data.pc.boxes.flatMap(b => b.slots)];
const aura = data.party.find(m => m.nickname === 'AURA');
const pc = p => desenhar(h(Pc, { caixas: data.pc.boxes, todos, T, abrir: () => {}, ...p }));
const detalhe = (m, p = {}) => desenhar(h(DetalheDoSave, { m, T, ...p }));

suite('página do save', () => {
  it('escapa o que vem do save', () => {
    const mau = '<img src=x onerror=alert(1)>';
    const d = { ...data, trainer: { ...data.trainer, name: mau } }, m = { ...aura, nickname: mau, hasNickname: true };
    const html = desenhar(h(Treinador, { d, arquivo: mau })) + desenhar(h(CartaoDaEquipe, { m })) + desenhar(h(LinhaDoSave, { m })) + detalhe(m);
    expect(html).not.toContain('<img src=x');
    expect(html).toContain('&lt;img src=x');
  });

  it('o resumo só mostra o que foi lido', () => {
    expect(desenhar(h(Resumo, { s: {} }))).toBe('');
    const html = desenhar(h(Resumo, { s: { money: { value: 1500, confidence: 'provável' } } }));
    expect(html).toContain('Dinheiro');
    expect(html).toContain('provável</span>');
    expect(html).not.toContain('Insígnias');
  });

  it('a barra de HP do cartão só aparece no Pokémon ferido', () => {
    const cartao = hp => desenhar(h(CartaoDaEquipe, { m: { ...aura, hp } }));
    expect(cartao(aura.stats.hp)).not.toContain('ptile-hp');
    expect(cartao(1)).toContain('ptile-hp low');
  });

  it('"Salvar equipe" não existe no save de exemplo, e as vagas da equipe ficam marcadas', () => {
    const html = desenhar(h(Equipe, { equipe: data.party.slice(0, 4) }));
    expect(html).not.toContain('Salvar equipe');
    expect(html.match(/ptile-empty/g)).toHaveLength(2);
    expect(desenhar(h(Equipe, { equipe: data.party, salvar: () => {} }))).toContain('Salvar equipe');
  });

  it('análise: o tipo tocado mostra quem é fraco, resiste e é imune', () => {
    const fechada = desenhar(h(Analise, { equipe: data.party, T }));
    expect(fechada).toMatch(/id="tt-panel" hidden/);
    const html = desenhar(h(Analise, { equipe: data.party, T, aberto: 'ground' }));
    expect(html).toMatch(/tt-grp weak"><b>Fracos<\/b><ul>.*AURA<\/span><i>2×/);
    expect(html).toMatch(/tt-grp immune.*Gyarados/);
  });

  it('análise: abre com até 3 tipos que mais pesam e com o que os golpes não cobrem', () => {
    const html = desenhar(h(Analise, { equipe: data.party, T }));
    const piores = html.match(/<ul class="an-piores">.*?<\/ul>/s)[0];
    // Nesta ordem: quem tem menos membros segurando vem primeiro
    expect([...piores.matchAll(/<li class="t-(\w+)"/g)].map(x => x[1])).toEqual(['ice', 'rock', 'ground']);
    expect(piores).toContain('2 fracos · 1 segura');
    expect(piores).toContain('Garchomp, Serperior');
    expect(html).toContain('Acertam os 18 tipos em cheio.');
    // Um fraco só não é aviso; sem golpe de dano, tudo fica descoberto
    const um = desenhar(h(Analise, { equipe: [{ ...data.party[0], moves: [] }], T }));
    expect(um).not.toContain('Cuidado com');
    expect(um).toContain('Nada super efetivo contra');
  });
});

suite('PC e busca', () => {
  it('sem filtro mostra a primeira caixa com Pokémon; com busca, a lista da equipe e do PC', () => {
    const caixa = pc();
    expect(caixa).toContain('id="box-grid"');
    expect(caixa.match(/role="gridcell"/g)).toHaveLength(30);
    expect(caixa).toMatch(/<option[^>]* selected[^>]*>FAVORITOS/);
    const lista = pc({ inicio: { q: 'dragon' } });
    expect(lista).not.toContain('box-grid');
    expect(lista).toContain('7 resultados');
    expect(lista).toContain('Limpar');
  });

  it('a ordem sozinha também abre a lista, 30 por vez', () => {
    const muitos = Array.from({ length: 40 }, (_, i) => ({ ...aura, slot: i + 1, location: 'pc', where: 'A' }));
    const html = pc({ todos: muitos, inicio: { sort: 'level' } });
    expect(html.match(/own-row/g)).toHaveLength(30);
    expect(html).toContain('Mostrar mais 10');
  });

  it('PC que não pôde ser lido não quebra a página', () => {
    expect(pc({ caixas: [] })).toContain('O PC não pôde ser lido.');
  });
});

suite('detalhe de um Pokémon do save', () => {
  it('mostra apelido, espécie, natureza nos stats, IVs e EVs', () => {
    const html = detalhe(aura);
    expect(html).toMatch(/AURA.*<p class="dex-forma">Lucario/);
    expect(html).toMatch(/Speed<b class="sb-nat" title="A natureza aumenta"> \+/);
    expect(html).toMatch(/Attack<b class="sb-nat" title="A natureza diminui"> −/);
    expect(html).toContain('<span class="sr">EV </span>252');
    expect(html).toContain('dex-slot');
  });

  it('anterior e próximo vêm de onde ele foi aberto; sem lista, não há vizinhos', () => {
    expect(detalhe(aura)).not.toContain('dex-lado');
    const html = detalhe(aura, { nav: { i: 1, n: 6 }, lados: [data.party[0], data.party[2]] });
    expect(html).toContain('Anterior: Charizard');
    expect(html).toContain('Próximo: Garchomp');
    expect(html).toContain('2/6');
  });

  it('HP atual aparece só no ferido, e sem stats a barra é o IV', () => {
    expect(detalhe({ ...aura, hp: 20 })).toContain(`20/${aura.stats.hp}`);
    expect(detalhe({ ...aura, stats: null })).toContain('Barras = IV (0–31)');
  });

  it('o dano recebido já conta a habilidade dele', () => {
    const dano = danoPorHabilidade(['electric'], ['Levitate'], T);
    expect(dano[''].flat(2)).toContain('ground');
    expect(dano.Levitate.find(([x]) => x === 0)[1]).toEqual(['ground']);
    const m = { ...aura, species: { ...aura.species, types: ['electric'] }, ability: { name: 'Levitate', confidence: 'confirmado' } };
    expect(detalhe(m)).toMatch(/aria-pressed="true">Levitate/);
    // A que não muda a conta não vira escolha
    expect(Object.keys(danoPorHabilidade(['fire'], ['Blaze'], T))).toEqual(['']);
  });
});
