// As gerações do seletor e a leitura dos valores que mudam entre elas. Vai para o aparelho: sem tabelas aqui.

export const GERACOES = [
  { g: 9, jogos: 'Scarlet, Violet, Z-A' },
  { g: 8, jogos: 'Sword, Shield, BD/SP' },
  { g: 7, jogos: 'Sun, Moon, US/UM' },
  { g: 6, jogos: 'X, Y, OR/AS' },
  { g: 5, jogos: 'Black, White, B2/W2' },
  { g: 4, jogos: 'D/P, Platinum, HG/SS' },
  { g: 3, jogos: 'R/S, Emerald, FR/LG' },
  { g: 2, jogos: 'Gold, Silver, Crystal' },
  { g: 1, jogos: 'Red, Blue, Yellow' },
];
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
