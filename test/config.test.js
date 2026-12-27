// Configurações: o que a janela oferece (a mesma no save e na Dex geral), e como a escolha chega ao <html> e ao aparelho.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { h } from 'preact';
import desenhar from 'preact-render-to-string';
import { Configuracoes } from '../src/pecas/Config.jsx';
import { estiloSalvo, temaSalvo, mudarEstilo, mudarTema, reaplicar, acompanharEscolhas } from '../src/ui/config.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const configHtml = p => desenhar(h(Configuracoes, p));
const marcados = html => [...html.matchAll(/<input[^>]*name="cfg-(\w+)" value="(\w+)"[^>]*checked/g)].map(m => `${m[1]}=${m[2]}`);

describe('Janela de Configurações', () => {
  it('no save e na Dex geral, oferece estilo, tema, idioma e a contagem de uso com a escolha atual marcada', () => {
    expect(marcados(configHtml({ estilo: 'redondo', tema: 'dark', idioma: 'pt', contagem: true }))).toEqual(['estilo=redondo', 'tema=dark', 'idioma=pt', 'contagem=sim']);
    expect(marcados(configHtml({ estilo: 'redondo', tema: 'dark', idioma: 'pt', contagem: false }))).toContain('contagem=nao');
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
  it('a tela que ficou aberta por baixo acompanha a troca, venha o aviso que vier do navegador', () => {
    const ouvintes = {}, ouvir = (e, f) => { ouvintes[e] = f; }, recarregar = vi.fn();
    vi.stubGlobal('addEventListener', ouvir);
    vi.stubGlobal('location', { reload: recarregar });
    vi.stubGlobal('navigator', { onLine: true });
    Object.assign(document, { addEventListener: ouvir, visibilityState: 'visible' });
    acompanharEscolhas();
    expect(Object.keys(ouvintes).sort()).toEqual(['focus', 'pageshow', 'storage', 'visibilitychange']);
    for (const avisar of Object.values(ouvintes)) {
      guardado.set('estilo', 'redondo'); html.dataset = {};
      avisar({});
      expect(html.dataset).toEqual({ estilo: 'redondo' });
    }
    expect(recarregar).not.toHaveBeenCalled();
    guardado.set('lang', 'en');
    document.visibilityState = 'hidden'; ouvintes.storage({});
    expect(recarregar).not.toHaveBeenCalled();
    document.visibilityState = 'visible'; ouvintes.visibilitychange({});
    expect(recarregar).toHaveBeenCalledOnce();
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
