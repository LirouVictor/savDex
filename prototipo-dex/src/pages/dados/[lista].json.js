// As listas que o aparelho baixa ao escolher a geração (/dex/dados/g3-golpes.json) e os nomes de todos os Pokémon, pela
// posição, para as páginas de golpe e de habilidade (/dex/dados/nomes.json).
import { linhasPokemon, linhasGolpes, linhasHabilidades, linhasItens, nomes } from '../../dados/dex.js';
import { GERACOES } from '../../geracoes.js';

const TIPOS = { pokemon: linhasPokemon, golpes: linhasGolpes, habilidades: linhasHabilidades, itens: linhasItens };
export const getStaticPaths = () => [{ params: { lista: 'nomes' }, props: {} },
  ...GERACOES.flatMap(({ g }) => Object.keys(TIPOS).map(tipo => ({ params: { lista: `g${g}-${tipo}` }, props: { g, tipo } })))];
export const GET = ({ props }) => new Response(JSON.stringify(props.tipo ? TIPOS[props.tipo](props.g) : nomes()));
