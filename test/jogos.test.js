// Busca de jogos suportados da tela inicial: achar o jogo do jeito que a pessoa escreve, e o que mostrar quando ele não está.
import { describe, it, expect } from 'vitest';
import { h } from 'preact';
import desenhar from 'preact-render-to-string';
import { JOGOS, acharJogos } from '../src/jogos.js';
import { SUPPORTED } from '../src/parser/load.js';
import { ListaDeJogos } from '../src/pecas/ListaDeJogos.jsx';

const nomes = q => acharJogos(q).map(j => j.nome);

describe('busca de jogos suportados', () => {
  it('tem todo jogo que o leitor aceita', () => {
    const aceitos = SUPPORTED.flatMap(s => s.replace(/^Pokémon | \(.*\)$/g, '').split(' e '));
    expect(JOGOS.map(j => j.nome).sort()).toEqual(aceitos.sort());
  });

  it('acha pelo nome, por parte dele, sem acento, junto ou separado', () => {
    expect(nomes('quetz')).toEqual(['Quetzal']);
    expect(nomes('Pokémon Quetzal')).toEqual(['Quetzal']);
    expect(nomes('Pokemon Emerald Version')).toContain('Emerald');
    expect(nomes('heart gold')).toEqual(['HeartGold / SoulSilver']);
    expect(nomes('soul gold')).toContain('SoulGold');
    expect(nomes('fire red')).toContain('FireRed / LeafGreen');
    expect(nomes('hgss')).toEqual(['HeartGold / SoulSilver']);
    expect(nomes('black 2')).toEqual(['Black 2 / White 2']);
  });

  it('o nome vem antes da nota: "emerald" começa pelo Emerald, e não pelos hacks dele', () => {
    expect(nomes('emerald')).toEqual(['Emerald', 'Emerald Imperium', 'Super Emerald', 'Quetzal', 'SoulGold', 'Heart and Soul']);
  });

  it('acha pelo console, e mostra tudo sem texto ou só com "pokemon"', () => {
    expect(nomes('ds')).toHaveLength(5);
    expect(nomes('')).toHaveLength(JOGOS.length);
    expect(nomes('pokemon ')).toHaveLength(JOGOS.length);
  });

  it('jogo fora da lista: diz que não está e leva a conferir ou pedir', () => {
    expect(nomes('radical red')).toEqual([]);
    const html = desenhar(h(ListaDeJogos, { inicial: 'Radical Red' }));
    expect(html).toContain('“Radical Red” não está na lista.');
    expect(html).toContain('href="#funciona"');
  });

  it('começa com poucos e um botão para o resto', () => {
    const html = desenhar(h(ListaDeJogos, {}));
    expect(html.match(/<li>/g)).toHaveLength(8);
    expect(html).toContain(`Mostrar mais ${JOGOS.length - 8}`);
  });
});
