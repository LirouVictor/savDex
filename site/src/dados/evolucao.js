import { getLang, t } from '../../../src/i18n.js';
import { emEspanhol } from './textos-es.js';

// O método de evolução, a partir dos campos do Showdown (evoType, evoLevel, evoItem, evoMove, evoCondition).

const COND = {
  'at night': 'à noite', 'during the day': 'de dia', 'during rain': 'na chuva', 'with an Atk stat > its Def stat': 'com Attack maior que Defense', 'with an Atk stat < its Def stat': 'com Attack menor que Defense',
  'with an Atk stat equal to its Def stat': 'com Attack igual a Defense', 'with a Dark-type in the party': 'com um Pokémon Dark na equipe', 'with the console turned upside-down': 'com o console de cabeça para baixo',
  'from a special Rockruff during the evening': 'ao entardecer, só o Rockruff com Own Tempo', 'in Legends: Arceus or Legends: Z-A': 'só em alguns jogos',
  "in Legends: Arceus when there's a full moon": 'na lua cheia', 'with a Shelmet': 'por um Shelmet', 'with a Karrablast': 'por um Karrablast', 'with a Remoraid in party': 'com um Remoraid na equipe',
  'near a special magnetic field': 'perto de um campo magnético especial', 'with a Fairy-type move and two levels of Affection': 'com um golpe Fairy e afeição alta',
  'Land 3 critical hits in 1 battle': 'Acertar 3 críticos na mesma batalha', 'Have 49+ HP lost and walk under stone sculpture in Dusty Bowl': 'Perder 49 PS ou mais e passar sob o arco de pedra de Dusty Bowl',
  'spin while holding a Sweet': 'Girar o personagem com um Sweet segurado', 'Use a Scroll of Darkness': 'Usar o Scroll of Darkness', 'Use a Scroll of Waters': 'Usar o Scroll of Waters',
  'Use Agile style Psyshield Bash 20 times': 'Usar Psyshield Bash 20 vezes no estilo ágil', 'Receive 294+ recoil without fainting': 'Levar 294 ou mais de dano de recuo sem ser derrotado',
  'Use Strong style Barb Barrage 20 times': 'Usar Barb Barrage 20 vezes no estilo forte', "walk 1000 steps in Let's Go": "Andar 1000 passos fora da bola (Let's Go)", "Walk 1000 steps in Let's Go": "Andar 1000 passos fora da bola (Let's Go)",
  'Use Rage Fist 20 times and level-up': 'Usar Rage Fist 20 vezes e subir de nível', 'Defeat 3 Bisharp leading Pawniard and level-up': 'Derrotar 3 Bisharp líderes de Pawniard e subir de nível',
  'Level up with 999 Coins in the bag': 'Subir de nível com 999 Gimmighoul Coins',
};

// Em inglês a condição é a própria frase do Showdown, menos nestas, que citam o jogo
const COND_EN = { 'in Legends: Arceus or Legends: Z-A': 'only in some games', "in Legends: Arceus when there's a full moon": 'during a full moon' };

export function comoEvolui({ t: tipo, nv, item, golpe, cond }) {
  const lang = getLang(), pt = COND[cond] || cond, c = !cond ? '' : lang === 'en' ? COND_EN[cond] || cond : lang === 'es' ? emEspanhol(pt) || pt : pt;
  const com = s => (c ? `${s}, ${c}` : s);
  if (tipo === 'useItem') return com(item);
  if (tipo === 'trade') return item ? com(t('Troca com {item}', { item })) : c ? `${t('Troca')} ${c}` : t('Troca');
  if (tipo === 'levelFriendship') return com(t('Amizade alta'));
  if (tipo === 'levelHold') return com(t('Subir de nível com {item}', { item }));
  if (tipo === 'levelMove') return com(t('Subir de nível sabendo {golpe}', { golpe }));
  if (tipo === 'levelExtra') return com(t('Subir de nível'));
  if (tipo === 'other') return c ? c[0].toUpperCase() + c.slice(1) : t('Condição especial');
  return com(nv ? `${t('Nv.')} ${nv}` : t('Subir de nível'));
}
export const CONDICOES = COND;
