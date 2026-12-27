// As listas que o aparelho baixa ao escolher a geração (/dex/dados/g3-golpes.json) e os nomes de todos os Pokémon, pela
// posição, para as páginas de golpe e de habilidade (/dex/dados/nomes.json). O versus usa uma lista só, com todas as gerações.
// busca.json é a busca da tela inicial do site (src/inicio.js); pacote-*.json, as páginas para usar sem internet.
import { linhasPokemon, linhasGolpes, linhasHabilidades, linhasItens, linhasVersus, linhasAprende, nomes, nomesDeTudo } from '../../../dados/dex.js';
import { PACOTES } from '../../../dados/pacotes.js';
import { setsDoMundial, smogon } from '../../../dados/times.js';
import { GERACOES } from '../../../geracoes.js';

const TIPOS = { pokemon: linhasPokemon, golpes: linhasGolpes, habilidades: linhasHabilidades, itens: linhasItens, aprende: linhasAprende };
export const getStaticPaths = () => [{ params: { lista: 'nomes' }, props: { pronta: nomes } }, { params: { lista: 'versus' }, props: { pronta: linhasVersus } }, { params: { lista: 'times-smogon' }, props: { pronta: smogon } }, { params: { lista: 'sets-mundial' }, props: { pronta: setsDoMundial } }, { params: { lista: 'busca' }, props: { pronta: nomesDeTudo } },
  ...Object.entries(PACOTES).map(([tipo, pronta]) => ({ params: { lista: `pacote-${tipo}` }, props: { pronta } })),
  ...GERACOES.flatMap(({ g }) => Object.keys(TIPOS).map(tipo => ({ params: { lista: `g${g}-${tipo}` }, props: { g, tipo } })))];
export const GET = ({ props }) => new Response(JSON.stringify(props.tipo ? TIPOS[props.tipo](props.g) : props.pronta()));
