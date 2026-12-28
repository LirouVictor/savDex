// "Relatar um bug" e "Sugerir um recurso": a tela e a função que recebe, com um SQLite de verdade no lugar do D1.
import { describe, it, expect, beforeEach, beforeAll, afterAll, vi } from 'vitest';
import { h } from 'preact';
import desenhar from 'preact-render-to-string';
import { MAX } from '../src/pedido/limites.js';
import { Recado, montarRecado, navegador, nomeDoLugar } from '../src/pedido/Recado.jsx';
import { limpar, onRequestPost } from '../functions/api/recados.js';
import { onRequestPost as pedirJogo } from '../functions/api/pedidos.js';
import { d1 } from './helpers/d1.js';

const ANDROID = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36';

describe('tela', () => {
  beforeAll(() => {
    vi.stubGlobal('navigator', { userAgent: ANDROID });
    vi.stubGlobal('document', { documentElement: { clientWidth: 393 } });
    vi.stubGlobal('innerHeight', 852);
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
  });
  afterAll(() => vi.unstubAllGlobals());

  it('reconhece navegador e sistema', () => {
    const casos = {
      [ANDROID]: 'Chrome 143, Android',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0': 'Edge 143, Windows',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1': 'Safari 18, iPhone',
      'Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0': 'Firefox 140, Linux',
      'outra coisa': '',
    };
    for (const [ua, nome] of Object.entries(casos)) expect(navegador(ua), ua).toBe(nome);
  });
  it('bug: mostra tudo o que vai junto', () => {
    const html = desenhar(h(Recado, { tipo: 'bug', jogo: 'Pokémon Unbound', lugar: '#dex-golpes', volta: '#' }));
    for (const s of ['O que aconteceu?', 'Como repetir', 'value="Pokémon Unbound"', 'Golpes', 'Chrome 143, Android', '393 × 852, Pixelado, Claro', `maxlength="${MAX.texto}"`, `maxlength="${MAX.repetir}"`, `maxlength="${MAX.jogo}"`]) expect(html).toContain(s);
  });
  it('ideia: não leva dados do aparelho', () => {
    const html = desenhar(h(Recado, { tipo: 'ideia', volta: '#' }));
    expect(html).toContain('Sua ideia');
    expect(html).not.toContain('Chrome');
    expect(montarRecado('ideia', { texto: ' Mochila ', repetir: '', jogo: '' }, null)).toEqual({ tipo: 'ideia', texto: 'Mochila', jogo: '', idioma: 'pt' });
  });
  it('a função aceita o que a tela manda', () => {
    const dados = { lugar: '/dex/en/pokemon/mr-mime/', navegador: 'Chrome 143, Android', tela: '393 × 852, pixelado, claro' };
    const p = montarRecado('bug', { texto: 'Sumiu o golpe', repetir: 'Abri a caixa 3', jogo: 'Pokémon Quetzal' }, dados);
    expect(limpar(p)).toEqual({ tipo: 'bug', idioma: 'pt', texto: 'Sumiu o golpe', repetir: 'Abri a caixa 3', jogo: 'Pokémon Quetzal', ...dados });
    for (const lugar of ['save', '#dex', '#dex-montar', '/dex/']) expect(limpar({ ...p, lugar }).lugar).toBe(lugar);
    expect(nomeDoLugar('save')).toBe('Página do save');
  });
});

describe('função que recebe', () => {
  let banco;
  beforeEach(() => { banco = d1('pedidos', 'recados'); });
  const mandar = (corpo, { ip = '203.0.113.7', origem = 'https://savdex.pages.dev', env = { PEDIDOS: banco }, funcao = onRequestPost } = {}) => funcao({
    env, request: new Request('https://savdex.pages.dev/api/recados', { method: 'POST', headers: { ...(origem && { origin: origem }), 'cf-connecting-ip': ip }, body: typeof corpo === 'string' ? corpo : JSON.stringify({ tipo: 'bug', ...corpo }) }),
  });
  const linhas = () => banco.db.prepare('SELECT * FROM recados').all();

  it('corta todos os campos no tamanho máximo e guarda as quebras de linha', async () => {
    const z = 'z'.repeat(1100), y = 'y'.repeat(100); // tudo com 1.100 passaria do corpo máximo
    expect((await mandar({ texto: `um\n\n\n\ndois ${z}`, repetir: z, jogo: y, navegador: y, tela: y, lugar: `/dex/${y}` })).status).toBe(200);
    const [x] = linhas();
    expect([x.texto, x.repetir, x.jogo, x.navegador, x.tela].map(s => s.length)).toEqual([1000, 500, 60, 40, 40]);
    expect(x.lugar).toBeNull();
    expect(x.texto.startsWith('um\n\ndois')).toBe(true);
  });
  it('o maior texto que a tela deixa escrever cabe, mesmo com muitas linhas', async () => {
    expect((await mandar({ texto: 'a\n'.repeat(500), repetir: 'b\n'.repeat(250), jogo: 'j'.repeat(60), navegador: 'n'.repeat(40), tela: 't'.repeat(40) })).status).toBe(200);
  });
  it('para depois de 5 da mesma rede no dia, sem travar os outros nem os pedidos de jogos', async () => {
    for (let i = 0; i < 5; i++) expect((await mandar({ texto: `Erro ${i}` })).status).toBe(200);
    expect((await mandar({ texto: 'Mais um' })).status).toBe(429);
    expect((await mandar({ tipo: 'ideia', texto: 'Mais uma' })).status).toBe(429);
    expect((await mandar({ texto: 'Mais um' }, { ip: '198.51.100.1' })).status).toBe(200);
    expect((await mandar({ jogo: 'Gaia', tamanho: 131072 }, { funcao: pedirJogo })).status).toBe(200);
  });
  it('o total do dia tem teto', async () => {
    const por = banco.db.prepare("INSERT INTO recados (dia, quem, tipo, texto) VALUES (?, ?, 'bug', 'x')");
    for (let i = 0; i < 500; i++) por.run(new Date().toISOString().slice(0, 10), `q${i}`);
    expect((await mandar({ texto: 'Mais um' })).status).toBe(429);
  });
  it('texto repetido no mesmo dia entra uma vez', async () => {
    await mandar({ texto: 'Sumiu tudo' }, { ip: '2001:db8:1:2:aaaa::1' });
    await mandar({ texto: ' Sumiu  tudo ' }, { ip: '2001:db8:1:2:bbbb::9' });
    expect(linhas()).toHaveLength(1);
  });
  it('não guarda o IP, e a marca não é a mesma dos pedidos', async () => {
    await mandar({ texto: 'Sumiu tudo' });
    await mandar({ jogo: 'Gaia', tamanho: 131072 }, { funcao: pedirJogo });
    const pedido = banco.db.prepare('SELECT quem FROM pedidos').get();
    expect(JSON.stringify(linhas())).not.toContain('203.0.113');
    expect(linhas()[0].quem).not.toBe(pedido.quem);
  });
  it('recusa outra origem, corpo grande, formato errado, tipo errado e texto curto; o robô não entra', async () => {
    const st = async (...a) => (await mandar(...a)).status, texto = 'Sumiu tudo';
    expect([await st({ texto }, { origem: 'https://outro.example' }), await st({ texto }, { origem: null }), await st('x'.repeat(5000)), await st('{'), await st('null'), await st({ texto, tipo: 'x' }), await st({ texto: ' a ' }), await st({})])
      .toEqual([403, 403, 413, 400, 400, 400, 400, 400]);
    expect(await st({ texto, site: 'http://spam.example' })).toBe(200);
    expect(linhas()).toHaveLength(0);
  });
  it('na ideia, dados do aparelho não entram; campo desconhecido também não', async () => {
    await mandar({ tipo: 'ideia', texto: 'Mochila', navegador: 'Chrome', tela: 'x', lugar: 'save', repetir: 'y', save: 'AAAA' });
    expect({ ...linhas()[0] }).toMatchObject({ tipo: 'ideia', texto: 'Mochila', navegador: null, tela: null, lugar: null, repetir: null });
    expect(JSON.stringify(linhas())).not.toContain('AAAA');
  });
  it('SQL no texto é guardado como texto, em todos os campos, e não mexe no banco', async () => {
    const sql = "x'); DROP TABLE recados; DELETE FROM pedidos; --", tudo = { texto: sql, repetir: sql, jogo: sql, lugar: sql, navegador: sql, tela: sql, idioma: sql };
    await mandar({ jogo: 'Gaia', tamanho: 131072 }, { funcao: pedirJogo });
    expect((await mandar(tudo)).status).toBe(200);
    expect((await mandar({ ...tudo, tipo: sql })).status).toBe(400);
    expect((await mandar({ jogo: sql, versao: sql, pagina: sql, console: sql, codigo: sql, base: sql, titulo: sql, sha1: sql, idioma: sql, tamanho: 131072 }, { funcao: pedirJogo })).status).toBe(200);
    expect({ ...linhas()[0] }).toMatchObject({ texto: sql, repetir: sql, jogo: sql, lugar: null, idioma: null });
    expect(banco.db.prepare('SELECT jogo FROM pedidos ORDER BY id').all().map(x => x.jogo)).toEqual(['Gaia', sql]);
  });
  it('sem o banco ou sem a tabela, avisa em vez de quebrar', async () => {
    expect((await mandar({ texto: 'Sumiu tudo' }, { env: {} })).status).toBe(503);
    vi.spyOn(console, 'error').mockImplementationOnce(() => {});
    expect((await mandar({ texto: 'Sumiu tudo' }, { env: { PEDIDOS: d1('pedidos') } })).status).toBe(500);
  });
});
