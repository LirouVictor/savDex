// Roteiros e leitura das telas do Unbound 2.1.1.1. O save de base sai de um jogo novo começado aqui: não precisa do save
// de ninguém. As posições são em pontos do GBA (240×160).
import { activeSlot, checksum, PARTY } from '../src/parser/unbound.js';
import { FOOTER } from '../src/parser/save.js';
import { hasColor, readNumber, readPair, readWord } from './tela.js';
import { partyMon } from '../test/helpers/make-unbound.js';

const press = (key, wait) => [`press ${key} 6`, `wait ${wait}`];
const times = (n, lines) => Array(n).fill(lines).flat();

/** Começa um jogo novo, passa a introdução só com A (o nome fica "AAAAAAA") e salva na cela da Shadow Base. */
export const newGame = [
  'wait 900', ...press('START', 200), ...times(260, press('A', 60)),
  ...press('START', 90), ...press('RIGHT', 30), ...press('A', 90), ...press('A', 60), ...press('A', 600),
];

const STAT_SCANNER = 278, KEY_ITEMS = 30 * 0x1000 + 0x1F0; // itens-chave no setor físico 30, sem checksum: número e quantidade, u16 cada
const FLAGS = 0xEE0, HAS_POKEMON = 0x828; // sem esta flag, o menu não mostra a equipe
const SCANNER_SEEN = 0xE96; // seção 4, depois do que o checksum cobre: com o bit 0, o Stat Scanner abre sem o tutorial

/**
 * O save de base com uma equipe e o Stat Scanner, o item do jogo que mostra EVs e IVs.
 * @param {(trainer: { tid: number, sid: number }) => object[]} party no formato de `partyMon`, sem `otId`
 */
export function withParty(base, party) {
  const u8 = new Uint8Array(base), dv = new DataView(u8.buffer);
  const s = activeSlot(u8).sections;
  const otId = dv.getUint32(s[0] + 0xA, true);
  const mons = party({ tid: otId & 0xFFFF, sid: otId >>> 16 });
  dv.setUint32(s[1] + PARTY.count, mons.length, true);
  mons.forEach((m, i) => u8.set(partyMon({ otName: 'AAAAAAA', ...m, otId }), s[1] + PARTY.start + i * PARTY.size));
  u8[s[1] + FLAGS + (HAS_POKEMON >> 3)] |= 1 << (HAS_POKEMON & 7);
  dv.setUint16(KEY_ITEMS, STAT_SCANNER, true);
  dv.setUint16(KEY_ITEMS + 2, 1, true);
  u8[s[4] + SCANNER_SEEN] |= 1;
  dv.setUint16(s[1] + FOOTER.checksum, checksum(dv, s[1]), true);
  return u8;
}

/** Abre o save, mostra o detalhe do 1º ou do 2º da equipe, o Stat Scanner e o cartão do treinador, e salva por cima. */
export const script = slot => {
  const pick = wait => (slot === 2 ? press('RIGHT', wait) : []);
  return [
    'wait 900', ...press('START', 200), ...press('A', 240), ...press('A', 300), ...press('B', 100),
    ...press('START', 90), ...press('A', 120), ...pick(20), ...press('A', 40), ...press('A', 360), 'tela ficha',
    ...press('R', 80), 'tela stats', ...press('R', 80), 'tela golpes',
    ...press('B', 150), ...press('B', 60), ...press('B', 150), // volta ao menu, ainda em Pokémon List
    ...press('RIGHT', 20), ...press('A', 150), ...press('RIGHT', 60), ...press('A', 40), ...press('A', 200), ...pick(90), 'tela scanner',
    ...press('B', 100), ...press('B', 150),
    ...press('RIGHT', 30), ...press('RIGHT', 30), ...press('A', 180), 'tela cartao',
    ...press('B', 150), ...press('LEFT', 30), ...press('A', 90), 'tela salvar', ...press('A', 60), ...press('A', 600), 'tela fim',
  ];
};

const DARK = [49, 49, 49], WHITE = [239, 239, 239], LEVEL = [66, 66, 66], SCANNER = [255, 255, 255];
const RAISED = [247, 82, 49], LOWERED = [57, 156, 255]; // o jogo pinta o stat que a natureza muda
const STATS = ['hp', 'atk', 'def', 'spa', 'spd', 'spe']; // ordem das linhas nas duas telas

/** O que o jogo mostra, lido das telas do roteiro. */
export function readScreens({ ficha, stats, golpes, scanner, cartao }) {
  const column = (x, w) => Object.fromEntries(STATS.map((k, i) => [k, readNumber(scanner, [x, 60 + 13 * i, w, 9], [SCANNER], 'ub-scanner')]));
  // Linha vazia tem um traço no lugar do nome e do PP: nada na altura do alto das letras
  const moves = [0, 1, 2, 3].map(i => 23 + 28 * i).filter(y => hasColor(golpes, [43, y, 77, 4], WHITE)).map(y => {
    const [pp, maxPp] = readPair(golpes, [77, y + 11, 42, 10], [WHITE], 'ub-numeros');
    return { name: readWord(golpes, [43, y, 77, 10], [WHITE], 'ub-golpes'), pp, maxPp };
  });
  const [hp, maxHp] = readPair(stats, [76, 17, 52, 11], [DARK], 'ub-numeros');
  const gender = [230, 20, 9, 10];
  return {
    money: readNumber(cartao, [78, 64, 68, 12], [DARK], 'ub-numeros'),
    level: readNumber(ficha, [173, 31, 24, 11], [LEVEL], 'ub-numeros'),
    toNext: readNumber(stats, [108, 109, 40, 11], [DARK], 'ub-numeros'),
    ability: readWord(stats, [24, 124, 100, 11], [DARK], 'ub-habilidades'),
    moves, hp,
    stats: { hp: maxHp, ...Object.fromEntries(STATS.slice(1).map((k, i) => [k, readNumber(stats, [90, 37 + 12 * i, 24, 11], [DARK, RAISED, LOWERED], 'ub-numeros')])) },
    evs: column(166, 22),
    ivs: column(208, 20),
    nature: readWord(ficha, [12, 110, 110, 10], [DARK], 'ub-naturezas'),
    gender: hasColor(ficha, gender, [0, 0, 214]) ? '♂' : hasColor(ficha, gender, [198, 0, 0]) ? '♀' : null,
    shiny: hasColor(ficha, [164, 44, 9, 8], [255, 214, 82]),
  };
}
