// Os dados de todas as páginas de um tipo num arquivo só, para a Dex geral abrir sem internet (ilhas/Avulsa.jsx).
import { ESPECIES, GOLPES, HABILIDADES, ITENS, MEGAS, paginaEspecie, paginaGolpe, paginaHabilidade, paginaItem, paginaMega } from './dex.js';
import { timesDe } from './times.js';

export const dadosDaEspecie = e => ({ ...paginaEspecie(e), times: timesDe(e.url) });

const juntar = (lista, pagina) => lista.map(x => [x.url, pagina(x)]);
export const PACOTES = {
  pokemon: () => Object.fromEntries([...juntar(ESPECIES, dadosDaEspecie), ...juntar(MEGAS, paginaMega)]),
  golpes: () => Object.fromEntries(juntar(GOLPES, paginaGolpe)),
  habilidades: () => Object.fromEntries(juntar(HABILIDADES, paginaHabilidade)),
  itens: () => Object.fromEntries(juntar(ITENS, paginaItem)),
};
