// Centralização dos sprites (src/ui/sprites.js): a janela que mostra o desenho dentro da moldura.
import { describe, it, expect } from 'vitest';
import { fitWindow } from '../src/ui/sprites.js';

const W = 96, H = 96;
/** Imagem com retângulos opacos [x0, y0, x1, y1). */
function desenho(...ret) {
  const px = new Uint8ClampedArray(W * H * 4);
  for (const [x0, y0, x1, y1] of ret) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) px[(y * W + x) * 4 + 3] = 255;
  return px;
}
const janela = px => fitWindow(px, W, H, 1.2, 50, 44);

describe('fitWindow', () => {
  it('desenho simétrico fica no centro, na proporção pedida', () => {
    const [l, t, w, h] = janela(desenho([10, 20, 70, 80]));
    expect([l + w / 2, t + h / 2]).toEqual([40, 50]);
    expect(w / h).toBeCloseTo(1.2);
  });
  it('um rabo comprido não empurra o corpo todo para o lado, e nada é cortado', () => {
    const [l, t, w, h] = janela(desenho([4, 20, 44, 70], [44, 50, 92, 54]));
    const centro = l + w / 2;
    expect(centro).toBeGreaterThan(24); // o meio do corpo
    expect(centro).toBeLessThan(48); // o meio do contorno
    expect(l).toBeLessThanOrEqual(4);
    expect(l + w).toBeGreaterThanOrEqual(92);
    expect(t <= 20 && t + h >= 70).toBe(true);
  });
  it('cabeça grande não empurra os pés para baixo', () => {
    const [, t, , h] = janela(desenho([20, 10, 76, 50], [44, 50, 52, 90]));
    expect(t + h / 2).toBe(50); // a mesma folga em cima e embaixo
  });
  it('Pokémon pequeno não é ampliado além do mínimo, e imagem vazia não tem janela', () => {
    expect(janela(desenho([40, 40, 50, 50]))[2]).toBeGreaterThanOrEqual(50);
    expect(janela(desenho())).toBeNull();
  });
});
