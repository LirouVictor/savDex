// Centralização dos sprites (src/ui/sprites.js): a janela que mostra o desenho dentro da moldura.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { criarRepetidor, fitWindow, naReserva, SILHOUETTE, SPRITE_GITHUB, spriteSrc, spriteUrl } from '../src/ui/sprites.js';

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

describe('criarRepetidor', () => {
  const foto = () => ({ isConnected: true, src: SILHOUETTE });
  /** `respostas[url]` = os status que o site devolve, em ordem (o último se repete); 0 = sem internet. */
  function cena(respostas) {
    const pedidos = [], esperas = [];
    let proximo = null;
    const repetir = criarRepetidor({
      buscar: async (url, op) => {
        pedidos.push(url);
        expect(op.cache).toBe('reload');
        const r = respostas[url], status = r.length > 1 ? r.shift() : r[0];
        if (!status) throw new TypeError('Failed to fetch');
        return { status };
      },
      esperar: (f, ms) => { esperas.push(ms); proximo = f; },
    });
    const rodada = async () => { const f = proximo; proximo = null; if (f) await f(); return !!f; };
    return { repetir, pedidos, esperas, rodada };
  }

  it('recusado (429) ou sem internet: espera cada vez mais e mostra o sprite quando ele vem', async () => {
    const c = cena({ a: [429, 0, 200] }), img = foto();
    c.repetir(img, 'a');
    await c.rodada(); await c.rodada();
    expect(img.src).toBe(SILHOUETTE);
    await c.rodada();
    expect(img.src).toBe('a');
    expect(c.esperas).toEqual([4000, 8000, 15000]);
    expect(await c.rodada()).toBe(false);
  });
  it('arquivo que não existe (404) não é pedido de novo', async () => {
    const c = cena({ a: [404] });
    c.repetir(foto(), 'a');
    await c.rodada();
    c.repetir(foto(), 'a');
    expect(await c.rodada()).toBe(false);
    expect(c.pedidos).toEqual(['a']);
  });
  it('para a rodada em 3 recusas, e os outros têm a vez na seguinte', async () => {
    const c = cena({ a: [429], b: [429], c: [429], d: [200] }), d = foto(), outras = [foto(), foto(), foto()];
    ['a', 'b', 'c'].forEach((u, i) => c.repetir(outras[i], u));
    c.repetir(d, 'd');
    await c.rodada();
    expect(c.pedidos).toEqual(['a', 'b', 'c']);
    await c.rodada();
    expect(c.pedidos[3]).toBe('d');
    expect(d.src).toBe('d');
  });
  it('não insiste para sempre', async () => {
    const c = cena({ a: [429] });
    c.repetir(foto(), 'a');
    let n = 0;
    while (await c.rodada()) if (++n > 50) break;
    expect(c.pedidos).toHaveLength(8);
  });
  it('imagem que saiu da tela ou virou a de outro Pokémon não é mexida', async () => {
    const c = cena({ a: [200], b: [200] }), saiu = foto(), trocada = foto();
    c.repetir(saiu, 'a'); c.repetir(trocada, 'a');
    saiu.isConnected = false;
    c.repetir(trocada, 'b');
    await c.rodada();
    expect(c.pedidos).toEqual(['b']);
    expect(trocada.src).toBe('b');
  });
});

describe('sprites do próprio site', () => {
  it('o que falhar no site é buscado no GitHub, com o mesmo nome', () => {
    expect(naReserva(spriteUrl(491))).toBe(`${SPRITE_GITHUB}/491.png`);
    expect(naReserva('https://savdex.pages.dev' + spriteSrc({ spriteId: '773-dark' }, true))).toBe(`${SPRITE_GITHUB}/shiny/773-dark.png`);
    for (const outra of [SILHOUETTE, `${SPRITE_GITHUB}/491.png`, '/icons/icon-192.png']) expect(naReserva(outra)).toBeNull();
  });
  it('todo Pokémon das tabelas tem o sprite normal no site', async () => {
    const { imagens } = await import('../site/src/dados/pacotes.js');
    const ids = new Set(imagens().filter(u => naReserva(u)).map(u => /([\w-]+)\.png$/.exec(u)[1]));
    const ler = jogo => Object.values(JSON.parse(readFileSync(`src/data/${jogo}.json`, 'utf8')).species);
    for (const jogo of ['unbound', 'soulgold', 'imperium', 'journey', 'heartsoul', 'gen3evolved', 'superemerald']) for (const r of ler(jogo)) if (r?.[3]) ids.add(String(r[3]));
    for (const r of ler('quetzal')) if (r?.[7]) ids.add(String(r[7]));
    for (const n of [493, 773]) for (const t of ['fire', 'water', 'grass', 'electric', 'ice', 'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy']) ids.add(`${n}-${t}`);
    expect(ids.size).toBeGreaterThan(1200);
    expect([...ids].filter(id => !existsSync(`public/sprites/pokemon/${id}.png`))).toEqual([]);
  });
});
