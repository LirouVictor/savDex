// As listas de cada jogo, que o aparelho baixa ao escolher o jogo: /dex/dados/unbound-golpes.json
import { JOGOS } from '../../dados/jogos.js';
import { linhasPokemon, linhasGolpes, linhasHabilidades, linhasItens } from '../../dados/dex.js';

const TIPOS = { pokemon: linhasPokemon, golpes: linhasGolpes, habilidades: linhasHabilidades, itens: linhasItens };
export const getStaticPaths = () => JOGOS.flatMap(j => Object.keys(TIPOS).map(tipo => ({ params: { lista: `${j.id}-${tipo}` }, props: { jogo: j.id, tipo } })));
export const GET = async ({ props }) => new Response(JSON.stringify(await TIPOS[props.tipo](JOGOS.find(j => j.id === props.jogo))));
