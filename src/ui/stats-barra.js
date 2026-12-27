// Barras dos stats base, com o nome e o valor dentro: o que a Dex do save (pokedex/view.js) e a Dex geral (Barras em
// prototipo-dex/src/ilhas/pecas.jsx) têm em comum. O desenho é o .sb em main.css.

/** Os nomes na ordem de BASE_ORDER. */
export const STAT_NOME = ['HP', 'Attack', 'Defense', 'Sp. Atk', 'Sp. Def', 'Speed'];
/** Níveis das abas; 0 = os stats base. */
export const NIVEIS = [0, 50, 100];

/**
 * Largura da barra, em %. Não começa do zero para o nome e o valor caberem sempre dentro; a faixa de um nível é mais
 * comprida que um número só. Enche no 200: acima disso são poucos, e a escala até 255 achataria todos os outros.
 */
export const larguraDaBarra = (base, nivel = 0) => { const min = nivel ? 62 : 34; return Math.round(min + (100 - min) * Math.min(1, base / 200)); };

/** Quantos % a lista fica abaixo. Para em 99: ninguém supera a si mesmo. */
export const porcentagem = (menores, total) => Math.min(99, Math.round(100 * menores / total));
