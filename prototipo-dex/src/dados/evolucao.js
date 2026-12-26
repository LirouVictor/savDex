// O método de evolução em português, a partir dos campos do Showdown (evoType, evoLevel, evoItem, evoMove, evoCondition).

const COND = {
  'at night': 'à noite', 'during the day': 'de dia', 'during rain': 'na chuva', 'with an Atk stat > its Def stat': 'com Attack maior que Defense', 'with an Atk stat < its Def stat': 'com Attack menor que Defense',
  'with an Atk stat equal to its Def stat': 'com Attack igual a Defense', 'with a Dark-type in the party': 'com um Pokémon Dark na equipe', 'with the console turned upside-down': 'com o console de cabeça para baixo',
  'from a special Rockruff during the evening': 'ao entardecer, só o Rockruff com Own Tempo', 'in Legends: Arceus or Legends: Z-A': 'em Legends: Arceus ou Legends: Z-A',
  "in Legends: Arceus when there's a full moon": 'na lua cheia, em Legends: Arceus', 'with a Shelmet': 'por um Shelmet', 'with a Karrablast': 'por um Karrablast', 'with a Remoraid in party': 'com um Remoraid na equipe',
  'near a special magnetic field': 'perto de um campo magnético especial', 'with a Fairy-type move and two levels of Affection': 'com um golpe Fairy e afeição alta',
  'Land 3 critical hits in 1 battle': 'Acertar 3 críticos na mesma batalha', 'Have 49+ HP lost and walk under stone sculpture in Dusty Bowl': 'Perder 49 PS ou mais e passar sob o arco de pedra de Dusty Bowl',
  'spin while holding a Sweet': 'Girar o personagem com um Sweet segurado', 'Use a Scroll of Darkness': 'Usar o Scroll of Darkness', 'Use a Scroll of Waters': 'Usar o Scroll of Waters',
  'Use Agile style Psyshield Bash 20 times': 'Usar Psyshield Bash 20 vezes no estilo ágil', 'Receive 294+ recoil without fainting': 'Levar 294 ou mais de dano de recuo sem ser derrotado',
  'Use Strong style Barb Barrage 20 times': 'Usar Barb Barrage 20 vezes no estilo forte', "walk 1000 steps in Let's Go": "Andar 1000 passos fora da bola (Let's Go)", "Walk 1000 steps in Let's Go": "Andar 1000 passos fora da bola (Let's Go)",
  'Use Rage Fist 20 times and level-up': 'Usar Rage Fist 20 vezes e subir de nível', 'Defeat 3 Bisharp leading Pawniard and level-up': 'Derrotar 3 Bisharp líderes de Pawniard e subir de nível',
  'Level up with 999 Coins in the bag': 'Subir de nível com 999 Gimmighoul Coins',
};

export function comoEvolui({ t, nv, item, golpe, cond }) {
  const c = cond ? COND[cond] || cond : '';
  const com = s => (c ? `${s}, ${c}` : s);
  if (t === 'useItem') return com(item);
  if (t === 'trade') return item ? com(`Troca com ${item}`) : c ? `Troca ${c}` : 'Troca';
  if (t === 'levelFriendship') return com('Amizade alta');
  if (t === 'levelHold') return com(`Subir de nível com ${item}`);
  if (t === 'levelMove') return com(`Subir de nível sabendo ${golpe}`);
  if (t === 'levelExtra') return com('Subir de nível');
  if (t === 'other') return c || 'Condição especial';
  return com(nv ? `Nv. ${nv}` : 'Subir de nível');
}
export const CONDICOES = COND;
