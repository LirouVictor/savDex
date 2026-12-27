// As listas em português ficam em /dex/dados/ e as que têm texto (COM_TEXTO, em src/chave.js) também em /dex/en/dados/.
// As listas que o aparelho baixa ao escolher a geração (/dex/dados/g3-golpes.json) e os nomes de todos os Pokémon, pela
// posição, para as páginas de golpe e de habilidade (/dex/dados/nomes.json). O versus usa uma lista só, com todas as gerações.
// busca.json é a busca geral (src/busca.js); pacote-*.json e imagens.json, o que "Guardar a Dex" baixa.
import { linhasPokemon, linhasGolpes, linhasHabilidades, linhasItens, linhasVersus, linhasAprende, nomes, nomesDeTudo } from '../../../../dados/dex.js';
import { TODAS_AS_PARTES, imagens, pacote } from '../../../../dados/pacotes.js';
import { jogadores, setsDoMundial, smogon } from '../../../../dados/times.js';
import { GERACOES } from '../../../../geracoes.js';
import { usarIdioma } from '../../../../idioma.js';
import { COM_TEXTO } from '../../../../chave.js';

const TIPOS = { pokemon: linhasPokemon, golpes: linhasGolpes, habilidades: linhasHabilidades, itens: linhasItens, aprende: linhasAprende };
const LISTAS = [{ params: { lista: 'nomes' }, props: { pronta: nomes } }, { params: { lista: 'versus' }, props: { pronta: linhasVersus } }, { params: { lista: 'times-smogon' }, props: { pronta: smogon } }, { params: { lista: 'sets-mundial' }, props: { pronta: setsDoMundial } }, { params: { lista: 'busca' }, props: { pronta: () => ({ ...nomesDeTudo(), times: jogadores() }) } },
  { params: { lista: 'imagens' }, props: { pronta: imagens } },
  ...TODAS_AS_PARTES.map(([tipo, i]) => ({ params: { lista: `pacote-${tipo}-${i}` }, props: { pronta: () => pacote(tipo, i) } })),
  ...GERACOES.flatMap(({ g }) => Object.keys(TIPOS).map(tipo => ({ params: { lista: `g${g}-${tipo}` }, props: { g, tipo } })))];
export const getStaticPaths = () => [...LISTAS, ...LISTAS.filter(x => COM_TEXTO.test(x.params.lista)).map(x => ({ ...x, params: { ...x.params, lang: 'en' } }))];
export const GET = ({ props, params }) => {
  usarIdioma(params);
  return new Response(JSON.stringify(props.tipo ? TIPOS[props.tipo](props.g) : props.pronta()));
};
