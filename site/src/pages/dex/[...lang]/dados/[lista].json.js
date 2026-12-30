// As listas em português ficam em /dex/dados/ e as que têm texto (COM_TEXTO, em src/chave.js) também na pasta de cada outro idioma (/dex/en/dados/…).
// As listas que o aparelho baixa ao escolher a geração (/dex/dados/g3-golpes.json) e os nomes de todos os Pokémon, pela
// posição, para as páginas de golpe e de habilidade (/dex/dados/nomes.json). O versus usa uma lista só, com todas as gerações.
// busca.json é a busca geral (src/busca.js); pacote-*.json e imagens.json, o que "Guardar a Dex" baixa.
import { nomesDasEstrategias } from '../../../../dados/estrategias.js';
import { nomesDasFuncoes } from '../../../../dados/funcoes.js';
import { linhasPokemon, linhasGolpes, linhasHabilidades, linhasItens, linhasVersus, linhasAprende, nomes, nomesDeTudo } from '../../../../dados/dex.js';
import { TODAS_AS_PARTES, imagens, pacote } from '../../../../dados/pacotes.js';
import { jogadores, setsDoMundial, smogon } from '../../../../dados/times.js';
import { GERACOES } from '../../../../geracoes.js';
import { nosIdiomas, usarIdioma } from '../../../../idioma.js';
import { COM_TEXTO } from '../../../../chave.js';

const TIPOS = { pokemon: linhasPokemon, golpes: linhasGolpes, habilidades: linhasHabilidades, itens: linhasItens, aprende: linhasAprende };
const LISTAS = [{ params: { lista: 'nomes' }, props: { pronta: nomes } }, { params: { lista: 'versus' }, props: { pronta: linhasVersus } }, { params: { lista: 'times-smogon' }, props: { pronta: smogon } }, { params: { lista: 'sets-mundial' }, props: { pronta: setsDoMundial } }, { params: { lista: 'busca' }, props: { pronta: () => ({ ...nomesDeTudo(), times: jogadores(), estrategias: nomesDasEstrategias(), funcoes: nomesDasFuncoes() }) } },
  { params: { lista: 'imagens' }, props: { pronta: imagens } },
  ...TODAS_AS_PARTES.map(([tipo, i]) => ({ params: { lista: `pacote-${tipo}-${i}` }, props: { pronta: () => pacote(tipo, i) } })),
  ...GERACOES.flatMap(({ g }) => Object.keys(TIPOS).map(tipo => ({ params: { lista: `g${g}-${tipo}` }, props: { g, tipo } })))];
export const getStaticPaths = () => nosIdiomas(LISTAS).filter(({ params }) => !params.lang || COM_TEXTO.test(params.lista));
export const GET = ({ props, params }) => {
  usarIdioma(params);
  return new Response(JSON.stringify(props.tipo ? TIPOS[props.tipo](props.g) : props.pronta()));
};
