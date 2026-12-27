// As gerações do seletor e a leitura dos valores que mudam entre elas. Vai para o aparelho: sem tabelas aqui.

export const GERACOES = [9, 8, 7, 6, 5, 4, 3, 2, 1].map(g => ({ g }));
export const ATUAL = 9;
/** Habilidades e naturezas só existem daqui em diante. */
export const COM_HABILIDADE = 3;

/** O valor que vale na geração, numa lista [[geração, valor], …] que só guarda as mudanças. */
export function na(versoes, g) {
  let v = null;
  for (const [de, x] of versoes) { if (de > g) break; v = x; }
  return v;
}
/** Posição do Pokémon na lista completa, em cada linha da lista (linhasPokemon em src/dados/dex.js). */
export const POS = 11;
export const MARCA = { lendario: 1, evolui: 2, mega: 4, gmax: 8, fora: 16 };
