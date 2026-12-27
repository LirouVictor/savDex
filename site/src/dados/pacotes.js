// O que "Guardar a Dex" baixa além das listas: os dados de cada página, em partes (ilhas/Avulsa.jsx), e as imagens.
import { ESPECIES, GOLPES, HABILIDADES, ITENS, MEGAS, paginaEspecie, paginaGolpe, paginaHabilidade, paginaItem, paginaMega, temIcone } from './dex.js';
import { iconUrl, spriteUrl } from '../../../src/ui/sprites.js';
import { PARTES, parteDe } from '../chave.js';
import { timesDe } from './times.js';

export const dadosDaEspecie = e => ({ ...paginaEspecie(e), times: timesDe(e.url) });

const PAGINAS = {
  pokemon: [[ESPECIES, dadosDaEspecie], [MEGAS, paginaMega]],
  golpes: [[GOLPES, paginaGolpe]],
  habilidades: [[HABILIDADES, paginaHabilidade]],
  itens: [[ITENS, paginaItem]],
};
/** [tipo, número da parte], de todas. */
export const TODAS_AS_PARTES = Object.entries(PARTES).flatMap(([tipo, n]) => Array.from({ length: n }, (_, i) => [tipo, i]));
export const pacote = (tipo, parte) => Object.fromEntries(PAGINAS[tipo].flatMap(([lista, pagina]) => lista.filter(x => parteDe(tipo, x.url) === parte).map(x => [x.url, pagina(x)])));

/** O sprite e o ícone de cada Pokémon e forma. Ficam de fora os brilhantes e os itens, que pesam 16 MB. */
export function imagens() {
  const ids = [...new Set(ESPECIES.flatMap(e => [e.sp, ...(e.x || []).map(x => x.sp)]))].filter(Boolean);
  return [...ids.map(spriteUrl), ...ids.filter(temIcone).map(iconUrl)];
}
