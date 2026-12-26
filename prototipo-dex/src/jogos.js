// Os jogos do seletor (vai para o aparelho: só nomes). `texto` = o jogo cujas descrições valem (src/ui/tips.js);
// `saves` = os `game.id` que o leitor de saves devolve para esses jogos.
export const LISTA = [
  { id: 'quetzal', nome: 'Quetzal', texto: 'quetzal', rom: true, saves: ['quetzal'] },
  { id: 'unbound', nome: 'Unbound', texto: 'unbound', rom: true, saves: ['unbound'] },
  { id: 'soulgold', nome: 'SoulGold', texto: 'soulgold', rom: true, saves: ['soulgold'] },
  { id: 'gen3', nome: 'Emerald, FR/LG e R/S', texto: 'emerald', gen: 3, saves: ['emerald', 'frlg', 'rs'] },
  { id: 'gen4', nome: 'D/P, Platinum e HG/SS', texto: 'pt', gen: 4, saves: ['dp', 'pt', 'hgss'] },
  { id: 'gen5', nome: 'B/W e B2/W2', texto: 'b2w2', gen: 5, saves: ['bw', 'b2w2'] },
];
export const nomeDoJogo = id => LISTA.find(j => j.id === id)?.nome ?? '';
export const jogoDoSave = gameId => LISTA.find(j => j.saves.includes(gameId))?.id ?? null;
/** Posição do número da espécie no jogo em cada linha da lista de Pokémon (linhasPokemon em src/dados/dex.js). */
export const ID = 11;
