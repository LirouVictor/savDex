import { describe, it, expect, vi, afterEach } from 'vitest';
import { comecaNoInicio, inicioDepoisDeFora, reaberta } from '../src/ui/abertura.js';

afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

describe('abrir o savDex', () => {
  const comeca = x => comecaNoInicio({ tipo: 'navigate', reaberta: false, hash: '', busca: '', ...x });
  it('começa na tela inicial, mesmo que o endereço seja o de uma aba da Dex do jogo', () => {
    expect(comeca()).toBe(true);
    for (const hash of ['#dex', '#dex-golpes', '#dex-montar']) expect(comeca({ hash })).toBe(true);
  });
  it('começa nela também quando o navegador reabre a última aba', () => {
    for (const hash of ['', '#dex', '#bug']) expect(comeca({ tipo: 'back_forward', reaberta: true, hash })).toBe(true);
  });
  it('fica onde está ao recarregar, ao voltar, com link direto e com save compartilhado', () => {
    for (const tipo of ['reload', 'back_forward']) for (const hash of ['', '#dex']) expect(comeca({ tipo, hash })).toBe(false);
    for (const hash of ['#save', '#funciona', '#bug', '#novidades']) expect(comeca({ hash })).toBe(false);
    expect(comeca({ busca: '?shared' })).toBe(false);
  });
});

it('aba reaberta pelo navegador não se confunde com o botão Voltar', () => {
  const com = (type, activation) => {
    vi.stubGlobal('performance', { getEntriesByType: () => [{ type }] });
    vi.stubGlobal('window', activation === undefined ? {} : { navigation: { activation } });
    return reaberta();
  };
  expect(com('back_forward', { from: null })).toBe(true);
  expect(com('back_forward', { from: {} })).toBe(false);
  expect(com('back_forward', undefined)).toBe(false);
  expect(com('reload', { from: null })).toBe(false);
  expect(com('navigate', { from: null })).toBe(false);
});

it('o app instalado volta ao início depois de 30 minutos fora, sem interromper ninguém', () => {
  vi.useFakeTimers();
  let avisar, janela = null, instalado = true, foco = false;
  const doc = { visibilityState: 'visible', addEventListener: (_, f) => { avisar = f; }, querySelector: () => janela, activeElement: { matches: () => foco } };
  vi.stubGlobal('document', doc);
  vi.stubGlobal('matchMedia', () => ({ matches: instalado }));
  const ir = vi.fn();
  inicioDepoisDeFora(ir);
  const sair = min => {
    ir.mockClear();
    doc.visibilityState = 'hidden'; avisar();
    vi.advanceTimersByTime(min * 60e3);
    doc.visibilityState = 'visible'; avisar();
    return ir.mock.calls.length;
  };
  expect(sair(5)).toBe(0);
  expect(sair(31)).toBe(1);
  janela = {}; expect(sair(31)).toBe(0); janela = null;
  foco = true; expect(sair(31)).toBe(0); foco = false;
  instalado = false; expect(sair(31)).toBe(0);
});
