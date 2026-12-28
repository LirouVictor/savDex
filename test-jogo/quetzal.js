// Roteiros e leitura das telas do Quetzal PT-BR (Alpha 9). As posições são em pontos do GBA (240×160).
import { readNumber, readWord, hasColor } from './tela.js';

const BLACK = [0, 0, 0], GREEN = [90, 189, 74], RED = [231, 8, 8], GRAY = [99, 99, 99], WHITE = [255, 255, 255];
const STATS = ['hp', 'atk', 'def', 'spa', 'spd', 'spe']; // ordem das linhas na tela

const start = ['wait 900', 'press START 6', 'wait 200', 'press A 6', 'wait 200', 'press A 6', 'wait 300', 'press A 6', 'wait 300'];
const down = n => Array(n).fill(['press DOWN 6', 'wait 10']).flat();

/**
 * Abre o save, mostra o menu, o detalhe de um Pokémon da equipe e salva por cima. Só vale para um save em que dá
 * para abrir o menu assim que o jogo começa.
 */
export const script = slot => [
  ...start,
  'press START 6', 'wait 60', 'tela menu',
  ...down(2), 'press A 6', 'wait 150', ...down(slot - 1), 'press A 6', 'wait 40', 'press A 6', 'wait 200', // POKéMON → ele → DADOS
  'tela ficha', 'press RIGHT 6', 'wait 120', 'tela stats', 'press RIGHT 6', 'wait 120', 'tela golpes',
  'press B 6', 'wait 150', 'press B 6', 'wait 150', 'press B 6', 'wait 150', // volta ao menu, ainda em POKéMON
  ...down(3), 'press A 6', 'wait 200', 'press A 6', 'wait 200', 'tela salvar', // SALVAR → SIM
  'press A 6', 'wait 1100', 'tela fim', // sobrescrever → SIM
];

/** O que o jogo mostra, lido das telas do roteiro. */
export function readScreens({ menu, ficha, stats, golpes }) {
  const column = (x, w) => Object.fromEntries(STATS.map((k, i) => (
    [k, readNumber(stats, [x, 25 + 12 * i, w, 9], [BLACK, GREEN, RED], 'stats')])));
  // Linha vazia tem um traço no lugar do nome, e nenhum algarismo na coluna do PP
  const moves = [0, 1, 2, 3].map(i => 41 + 16 * i).filter(y => hasColor(golpes, [222, y, 11, 12], BLACK)).map(y => ({
    name: readWord(golpes, [43, y, 98, 13], [WHITE], 'golpes'),
    pp: readNumber(golpes, [207, y, 10, 12], [BLACK], 'stats'),
    maxPp: readNumber(golpes, [222, y, 11, 12], [BLACK], 'stats'),
  }));
  const gender = [193, 17, 8, 12];
  return {
    money: readNumber(menu, [68, 40, 62, 16], [GRAY], 'dinheiro'),
    level: readNumber(ficha, [171, 18, 20, 11], [BLACK], 'nivel'),
    toNext: readNumber(stats, [118, 140, 39, 9], [WHITE], 'proximo'),
    ability: readWord(ficha, [71, 57, 80, 13], [WHITE], 'habilidades'),
    moves,
    stats: column(61, 16),
    evs: column(80, 18),
    ivs: column(109, 11),
    nature: readWord(stats, [108, 128, 48, 10], [WHITE], 'naturezas'),
    gender: hasColor(stats, gender, [66, 206, 255]) ? '♂' : hasColor(stats, gender, [255, 156, 148]) ? '♀' : null,
    shiny: hasColor(stats, [214, 4, 9, 9], [255, 0, 0]),
  };
}
