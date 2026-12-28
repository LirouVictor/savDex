// A ordem dos golpes por nível nos CSV do PokeAPI, a mesma para a Dex geral e para o dex.json.

/**
 * Põe os golpes por nível na ordem em que o jogo os lista: pelo nível e, no mesmo nível, pela coluna `order` da fonte.
 * As linhas do CSV vêm pelo número do golpe, e no nível 1 há Pokémon com mais de dez golpes.
 *
 * Em parte das gerações 1 a 3, o primeiro golpe do nível vem sem ordem: vazio conta como o primeiro. Se o nível inteiro
 * vier sem ordem, `reserva` (as linhas do mesmo Pokémon em outro jogo da geração) decide.
 * @template {{ level: string|number, order: string, move_id: string }} L
 * @param {L[]} linhas
 * @param {L[]} [reserva]
 * @returns {L[]} lista nova
 */
export function emOrdemDoJogo(linhas, reserva = []) {
  const comOrdem = new Set(linhas.filter(x => x.order).map(x => +x.level));
  const daReserva = new Map(reserva.map(x => [`${+x.level}|${x.move_id}`, +x.order]));
  const ordem = x => (comOrdem.has(+x.level) ? +x.order : daReserva.get(`${+x.level}|${x.move_id}`) ?? 0);
  return [...linhas].sort((a, b) => a.level - b.level || ordem(a) - ordem(b));
}
