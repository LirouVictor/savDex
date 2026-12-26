// Protótipo da Dex em páginas (prototipo-dex/): a junção dos jogos numa página por espécie, golpe, habilidade e item.
import { describe, it, expect } from 'vitest';
import { JOGOS } from '../prototipo-dex/src/dados/jogos.js';
import { ESPECIES, GOLPES, HABILIDADES, ITENS, paginaDe, paginaEspecie, paginaGolpe, paginaItem, linhasPokemon } from '../prototipo-dex/src/dados/dex.js';
import { ID } from '../prototipo-dex/src/jogos.js';
import { chave, endereco } from '../prototipo-dex/src/chave.js';

const jogo = id => JOGOS.find(j => j.id === id);

describe('Dex em páginas', () => {
  it('cada página tem um endereço só dela', () => {
    for (const m of [ESPECIES, GOLPES, HABILIDADES, ITENS]) {
      const urls = [...m.values()].map(p => p.url);
      expect(urls.filter((u, i) => urls.indexOf(u) !== i)).toEqual([]);
      expect(urls.every(u => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(u))).toBe(true);
    }
  });

  it('nenhuma espécie de nenhum jogo se perde nem divide a página com outra do mesmo jogo', () => {
    for (const j of JOGOS) {
      const paginas = j.especies.map(e => paginaDe.get(e));
      expect(paginas.every(Boolean)).toBe(true);
      expect(new Set(paginas).size).toBe(j.especies.length);
      j.especies.forEach((e, i) => expect(paginas[i].jogos[j.id]).toBe(e));
    }
  });

  it('com dois idiomas, continua abaixo do limite de arquivos do Cloudflare Pages', () => {
    expect((ESPECIES.size + GOLPES.size + HABILIDADES.size + ITENS.size) * 2).toBeLessThan(15000);
  });

  it('a forma com nome diferente em cada jogo é uma página só', () => {
    const lycanroc = [...ESPECIES.values()].filter(p => p.nome === 'Lycanroc' && p.jogos.unbound && p.jogos.quetzal);
    expect(lycanroc.length).toBeGreaterThan(1);
  });

  it('a grafia do nome não separa o mesmo golpe', () => {
    expect(chave('ThunderPunch')).toBe(chave('Thunder Punch'));
    expect(endereco("King's Rock")).toBe('kings-rock');
    expect(chave('Nidoran♀')).not.toBe(chave('Nidoran♂'));
    expect(endereco('Flabébé')).toBe('flabebe');
  });

  it('os dados mudam com o jogo: Clefable é Normal na Gen 3 e Fairy no Quetzal', () => {
    const { dados } = paginaEspecie(ESPECIES.get('clefable'));
    expect(dados.jogos.gen3.tipos).toEqual(['normal']);
    expect(dados.jogos.quetzal.tipos).toEqual(['fairy']);
    expect(dados.jogos.gen3.golpes.fonte).toBeTruthy(); // jogo oficial: marcado como provável
    expect(dados.jogos.quetzal.golpes.fonte).toBe(null);
  });

  it('a evolução leva para a página de cada Pokémon', () => {
    const { evolucao } = paginaEspecie(ESPECIES.get('gible'));
    for (const id of ['quetzal', 'unbound', 'gen4']) expect(evolucao[id]).toContain('href="/dex/pokemon/garchomp/"');
  });

  it('golpe, item e lista apontam para as espécies certas', async () => {
    const eq = await paginaGolpe(GOLPES.get('earthquake'));
    const { linhas } = linhasPokemon(jogo('quetzal'));
    for (const [pos, e] of Object.entries(eq.amostra.especies)) expect(linhas[pos].slice(0, 5)).toEqual(e);
    linhas.forEach((l, i) => expect(l[ID]).toBe(jogo('quetzal').especies[i].id));
    const fogo = paginaItem(ITENS.get('firestone'));
    expect(fogo.jogos.quetzal.evolui.map(([a, b]) => `${a[1]} ${b[1]}`)).toContain('Eevee Flareon');
  });
});
