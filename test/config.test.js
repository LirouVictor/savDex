// Configurações: o que a janela oferece (a mesma no save e na Dex geral), e como a escolha chega ao <html> e ao aparelho.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { h } from 'preact';
import desenhar from 'preact-render-to-string';
import { Configuracoes } from '../src/pecas/Config.jsx';
import { estiloSalvo, temaSalvo, mudarEstilo, mudarTema, reaplicar } from '../src/ui/config.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const configHtml = p => desenhar(h(Configuracoes, p));
const marcados = html => [...html.matchAll(/<input[^>]*name="cfg-(\w+)" value="(\w+)"[^>]*checked/g)].map(m => `${m[1]}=${m[2]}`);

describe('Janela de Configurações', () => {
  it('no save e na Dex geral, oferece estilo, tema e idioma com a escolha atual marcada', () => {
    expect(marcados(configHtml({ estilo: 'redondo', tema: 'dark', idioma: 'pt' }))).toEqual(['estilo=redondo', 'tema=dark', 'idioma=pt']);
  });
});

describe('Escolha guardada no aparelho', () => {
  let guardado, html;
  beforeEach(() => {
    guardado = new Map();
    html = { dataset: {} };
    vi.stubGlobal('localStorage', { getItem: k => guardado.get(k) ?? null, setItem: (k, v) => guardado.set(k, v), removeItem: k => guardado.delete(k) });
    vi.stubGlobal('document', { documentElement: html, querySelectorAll: () => [] });
    vi.stubGlobal('getComputedStyle', () => ({ getPropertyValue: () => '#22345c' }));
  });
  afterEach(() => vi.unstubAllGlobals());

  it('marca o <html> e guarda; voltar ao padrão apaga os dois', () => {
    mudarEstilo('redondo'); mudarTema('dark');
    expect([html.dataset, estiloSalvo(), temaSalvo()]).toEqual([{ estilo: 'redondo', theme: 'dark' }, 'redondo', 'dark']);
    mudarEstilo('pixelado'); mudarTema('sistema');
    expect([html.dataset, guardado.size]).toEqual([{}, 0]);
  });
  it('ao voltar para uma tela que ficou guardada, entra o que foi trocado em outra', () => {
    html.dataset = { estilo: 'redondo', theme: 'dark' };
    reaplicar();
    expect(html.dataset).toEqual({});
    guardado.set('estilo', 'redondo'); guardado.set('theme', 'light');
    reaplicar();
    expect(html.dataset).toEqual({ estilo: 'redondo', theme: 'light' });
  });
  it('valor desconhecido vale como o padrão', () => {
    guardado.set('estilo', 'xis'); guardado.set('theme', 'xis');
    expect([estiloSalvo(), temaSalvo()]).toEqual(['pixelado', 'sistema']);
  });
});

it('o estilo Arredondado não muda nada fora do data-estilo', () => {
  const css = read('src/styles/redondo.css').replace(/\/\*[\s\S]*?\*\//g, '').replace(/@font-face \{[\s\S]*?\n\}/, '');
  const topo = [...css.matchAll(/^(?:@media[^{]*\{\s*)?([^\s@&}][^{]*)\{/gm)].map(m => m[1].trim());
  expect(topo.length).toBeGreaterThan(2);
  expect(topo.filter(s => !s.startsWith(':root[data-estilo="redondo"]'))).toEqual([]);
});
