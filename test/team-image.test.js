import { describe, it, expect } from 'vitest';
import { mistura, posicaoDoSprite } from '../src/ui/team-image.js';

/** Sprite 96×96 com um retângulo pintado. */
function sprite(x0, y0, w, h) {
  const px = new Uint8ClampedArray(96 * 96 * 4);
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) px[(y * 96 + x) * 4 + 3] = 255;
  return px;
}

describe('Imagem da equipe', () => {
  it('mistura a cor do tipo com o fundo do cartão como o color-mix do CSS', () => {
    expect(mistura('#ff0000', '#0000ff', 1)).toBe('#ff0000');
    expect(mistura('#ff0000', '#0000ff', 0)).toBe('#0000ff');
    expect(mistura('#f0985a', '#fffcf5', 0.62)).toBe('#f6be95');
  });

  it('centraliza o desenho no quadro mesmo quando ele está num canto do sprite', () => {
    const [dx, dy] = posicaoDoSprite(sprite(10, 50, 40, 40), 96, 96, 250, 268);
    expect(dx + (10 + 20) * 2.5).toBe(125);
    expect(dy + (50 + 20) * 2.5).toBe(134);
  });

  it('não corta quem ocupa o sprite inteiro', () => {
    const [dx, dy] = posicaoDoSprite(sprite(0, 0, 96, 96), 96, 96, 250, 268);
    expect(dx).toBeGreaterThanOrEqual(0);
    expect(dx + 240).toBeLessThanOrEqual(250);
    expect(dy).toBeGreaterThanOrEqual(0);
    expect(dy + 240).toBeLessThanOrEqual(268);
  });

  it('não corta a ponta de quem tem o peso todo de um lado', () => {
    const px = sprite(0, 0, 20, 96);
    for (let x = 20; x < 96; x++) px[(48 * 96 + x) * 4 + 3] = 255;
    const [dx] = posicaoDoSprite(px, 96, 96, 250, 268);
    expect(dx).toBeGreaterThanOrEqual(0);
    expect(dx + 240).toBeLessThanOrEqual(250);
  });
});
