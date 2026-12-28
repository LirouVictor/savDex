// O Pokémon do dia, na tela inicial. A tela fica em Inicio.jsx, e a busca, em busca.js.

import { endereco } from '../site/src/chave.js';

/**
 * O Pokémon do dia no fuso do aparelho: troca à meia-noite, é o mesmo o dia todo e igual para todo mundo.
 * @param {Array<[number, string, string]>} lista src/data/do-dia.json, já embaralhada: [sprite, nome, tipos]
 */
export function doDia(lista, d = new Date()) {
  const [sprite, nome, tipos] = lista[Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % lista.length];
  return { sprite, nome, tipos: tipos.split(' '), url: endereco(nome) };
}
