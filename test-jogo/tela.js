// Lê números e palavras da tela do jogo. A letra não vem da ROM nem fica no repositório: guardamos só o código
// (hash) do desenho de cada uma, conferido no olho uma vez, em letras.json.
import { createHash } from 'node:crypto';
import LETTERS from './letras.json' with { type: 'json' };

const W = 240;
const code = rows => createHash('sha1').update(rows.join('/')).digest('hex').slice(0, 10);

/** Pontos da área [x, y, largura, altura] que têm uma das cores da letra. */
function ink(screen, [x, y, w, h], colors) {
  return Array.from({ length: h }, (_, r) => Array.from({ length: w }, (_, c) => {
    const o = ((y + r) * W + x + c) * 3;
    return colors.some(k => k[0] === screen[o] && k[1] === screen[o + 1] && k[2] === screen[o + 2]);
  }));
}

/** Recorta o desenho no menor retângulo e devolve as linhas em texto ("#" e "."). */
function crop(points) {
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys);
  const rows = Array.from({ length: Math.max(...ys) - y0 + 1 }, () => Array(Math.max(...xs) - x0 + 1).fill('.'));
  for (const [x, y] of points) rows[y - y0][x - x0] = '#';
  return rows.map(r => r.join(''));
}

/** Desenhos separados (pontos que se tocam, inclusive na diagonal), da esquerda para a direita. */
function pieces(grid) {
  const seen = grid.map(r => r.map(v => !v));
  const out = [];
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[0].length; x++) {
      if (seen[y][x]) continue;
      const points = [], stack = [[x, y]];
      seen[y][x] = true;
      while (stack.length) {
        const [a, b] = stack.pop();
        points.push([a, b]);
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (seen[b + dy]?.[a + dx] === false) { seen[b + dy][a + dx] = true; stack.push([a + dx, b + dy]); }
          }
        }
      }
      out.push(points);
    }
  }
  return out.sort((a, b) => Math.min(...a.map(p => p[0])) - Math.min(...b.map(p => p[0])));
}

function lookup(table, rows, what) {
  const found = LETTERS[table][code(rows)];
  if (found === undefined) throw new Error(`Desenho desconhecido em ${what}: ${code(rows)}\n${rows.join('\n')}\nConfira a foto e, se a tela estiver certa, acrescente em test-jogo/letras.json (${table}).`);
  return found;
}

function readDigits(screen, area, colors, table) {
  const digits = pieces(ink(screen, area, colors)).map(p => lookup(table, crop(p), `número em ${area}`));
  if (!digits.length) throw new Error(`Nenhum número em ${area}: a tela não é a esperada.`);
  return digits.join('');
}

/** Número escrito na área; cada algarismo é um desenho separado. */
export const readNumber = (...args) => Number(readDigits(...args));

/** Dois números separados por uma barra, como "35/48". */
export const readPair = (...args) => readDigits(...args).split('/').map(Number);

/** Palavra ou símbolo inteiro da área, como um desenho só. */
export function readWord(screen, area, colors, table) {
  const points = ink(screen, area, colors).flatMap((r, y) => r.flatMap((v, x) => (v ? [[x, y]] : [])));
  if (!points.length) throw new Error(`Nada escrito em ${area}: a tela não é a esperada.`);
  return lookup(table, crop(points), `palavra em ${area}`);
}

/** A área tem algum ponto desta cor? */
export const hasColor = (screen, area, color) => ink(screen, area, [color]).some(r => r.includes(true));
