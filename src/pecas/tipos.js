/** A ordem em que os tipos aparecem nas duas Dex. Cada jogo guarda a tabela dele em outra ordem. */
export const TIPOS = ['normal', 'fire', 'water', 'electric', 'grass', 'ice', 'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'];
/** Os tipos que existem no jogo do save (a tabela da Gen 3 e a do DS trazem Fairy, que lá não existe). */
export const tiposDoJogo = T => TIPOS.filter(x => T.types.includes(x) && !((T.gen3 || T.nds) && x === 'fairy'));
