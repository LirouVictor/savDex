// Aba "Seu save funciona?": o que se tira do arquivo, a tela e a função que recebe os pedidos, com um SQLite de verdade no lugar do D1.
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { h } from 'preact';
import desenhar from 'preact-render-to-string';
import { chaveDoJogo, compactado, consoleDoSave, jaAbre, lerRom, palpite, pareceSave } from '../src/pedido/arquivo.js';
import { Achado, examinar, montarPedido } from '../src/pedido/Tela.jsx';
import { limpar, onRequestPost } from '../functions/api/pedidos.js';

const por = (u8, i, s) => [...s].forEach((c, k) => { u8[i + k] = c.charCodeAt(0); });
function gba(codigo = 'BPEE', titulo = 'POKEMON EMER') { const u = new Uint8Array(0x100000); por(u, 0xA0, titulo); por(u, 0xAC, codigo); u[0xB2] = 0x96; return u; }
function ds() { const u = new Uint8Array(0x100000); por(u, 0, 'POKEMON HG'); por(u, 0x0C, 'IPKE'); u[0x15C] = 0x56; u[0x15D] = 0xCF; return u; }
function gbc() {
  const u = new Uint8Array(0x8000); por(u, 0x134, 'PM_CRYSTAL'); u[0x143] = 0xC0;
  let s = 0; for (let i = 0x134; i <= 0x14C; i++) s = (s - u[i] - 1) & 0xFF; u[0x14D] = s; return u;
}

describe('arquivo', () => {
  it('lê o cabeçalho das ROMs', () => {
    expect(lerRom(gba(), 33554432)).toEqual({ console: 'GBA', codigo: 'BPEE (rev 0)', base: 'Emerald', titulo: 'POKEMON EMER' });
    expect(lerRom(ds(), 134217728)).toMatchObject({ console: 'DS', codigo: 'IPKE (rev 0)', base: 'HeartGold' });
    expect(lerRom(gbc(), 0x200000)).toMatchObject({ console: 'GBC', codigo: null, base: '', titulo: 'PM_CRYSTAL' });
  });
  it('save, arquivo vazio e arquivo curto não passam por ROM', () => {
    for (const u of [new Uint8Array(0x20000), new Uint8Array(0x20000).fill(0xFF), new Uint8Array(10)]) expect(lerRom(u, u.length)).toBeNull();
  });
  it('tira jogo e versão do nome do arquivo', () => {
    const casos = {
      'PokemonQuetzalPtBrAlpha9v1.gba': ['Quetzal Pt Br', 'Alpha 9 v1'], 'Radical Red 4.1.sav': ['Radical Red', '4.1'], 'radicalred_v4.1.sav': ['radicalred', '4.1'],
      'Pokemon Black 2.sav': ['Black 2', ''], 'Emerald Rogue v2.0.1a.sav': ['Emerald Rogue', '2.0.1a'], 'Pokemon - Emerald Version (USA, Europe).sav': ['Emerald Version', ''],
      'save.sav': ['', ''], '1234.sav': ['', ''],
    };
    for (const [nome, [jogo, versao]] of Object.entries(casos)) expect(palpite(nome), nome).toEqual({ jogo, versao });
  });
  it('junta o mesmo nome escrito de jeitos diferentes', () => {
    expect(new Set(['Radical Red', 'Pokémon Radical-Red', 'radicalred', 'POKEMON RADICAL RED'].map(chaveDoJogo)).size).toBe(1);
  });
  it('reconhece hacks já suportados, arquivo compactado e o tamanho do save', () => {
    expect([jaAbre('PKM QUETZAL'), jaAbre('', 'Pokemon_Unbound_2.1.gba'), jaAbre('POKEMON EMER', 'x.gba')]).toEqual(['Quetzal', 'Unbound', null]);
    expect(['Pokemon Heart & Soul 2.0.6.gba', 'Heart and Soul.gba', 'Pokemon Generation III Evolved.gba', 'Gen 3 Evolved v1.1.7.gba', 'SuperEmerald.gba', 'Pokemon Heart Gold.gba'].map(n => jaAbre('', n)))
      .toEqual(['Heart and Soul', 'Heart and Soul', 'Generation 3 Evolved', 'Generation 3 Evolved', 'Super Emerald', null]);
    const z = new Uint8Array(20); por(z, 0, 'PK\x03\x04');
    expect([compactado(z), compactado(gba())]).toEqual([true, false]);
    expect([0x20000, 0x80000, 0x8000, 5].map(consoleDoSave)).toEqual(['GBA', 'DS', 'GB', '']);
  });
});

describe('tela', () => {
  const erroDeSave = async () => { throw Object.assign(new Error('Este save não é suportado.'), { name: 'SaveError' }); };
  const nada = () => {}, acoes = { pedir: nada, escolher: nada, abrirSave: nada, aoEnviar: nada };
  it('save que não abre vira pedido preenchido, sem o nome do arquivo', async () => {
    const save = await examinar(new File([new Uint8Array(0x20000)], 'Radical Red 4.1.sav'), erroDeSave);
    const html = desenhar(h(Achado, { save, ...acoes }));
    for (const s of ['Ainda não abre', 'Este save não é suportado.', 'value="Radical Red"', 'value="4.1"', '131.072 bytes', 'Pedir suporte']) expect(html).toContain(s);
    const p = montarPedido({ jogo: 'Radical Red', versao: '4.1', pagina: '' }, { save });
    expect(p).toEqual({ jogo: 'Radical Red', versao: '4.1', pagina: '', idioma: 'pt', console: 'GBA', tamanho: 131072 });
  });
  it('save que abre leva a ele, e não ao pedido', async () => {
    const save = await examinar(new File([new Uint8Array(0x20000)], 'x.sav'), async () => ({ jogo: 'Pokémon Quetzal', equipe: 6, hack: true }));
    const html = desenhar(h(Achado, { save, ...acoes }));
    expect(html).toContain('Pokémon Quetzal, com 6 Pokémon na equipe.');
    expect(html).not.toContain('Pedir suporte');
  });
  it('no formato de um jogo oficial, não promete que o hack funciona', () => {
    const html = desenhar(h(Achado, { save: { nome: 'x.sav', tamanho: 0x20000, save: { jogo: 'Pokémon Emerald', equipe: 3, hack: false } }, ...acoes }));
    expect(html).toContain('Abre como Pokémon Emerald');
    expect(html).not.toContain('>Funciona<');
  });
  it('arquivo que não é save nem ROM não chega ao pedido', async () => {
    const r = await examinar(new File([new Uint8Array(50000)], 'foto.jpg'), erroDeSave);
    expect(r.recusado).toBeTruthy();
    expect([0x20000, 0x20010, 0x80000 + 122, 0x2000, 50000, 0, 0x800000].map(pareceSave)).toEqual([true, true, true, true, false, false, false]);
  });
  it('ROM: código, base, tamanho e SHA-1 no pedido, e o conteúdo dela não', async () => {
    const rom = await examinar(new File([gba()], 'Pokemon Aurora v1.2.gba'), erroDeSave);
    expect(rom.rom.sha1).toMatch(/^[0-9a-f]{40}$/);
    const html = desenhar(h(Achado, { rom, ...acoes }));
    for (const s of ['Isto é uma ROM', 'BPEE (rev 0)', 'Emerald', 'value="Aurora"', rom.rom.sha1]) expect(html).toContain(s);
    const p = montarPedido({ jogo: 'Aurora', versao: '1.2', pagina: '' }, { rom });
    expect(Object.keys(p).sort()).toEqual(['base', 'codigo', 'console', 'idioma', 'jogo', 'pagina', 'sha1', 'tamanho', 'titulo', 'versao']);
    expect(limpar(p)).toMatchObject({ codigo: 'BPEE (rev 0)', sha1: rom.rom.sha1, base: 'Emerald' }); // a função aceita o que a tela manda
  });
});

/** O pedaço do D1 que a função usa, sobre o SQLite do Node. */
function d1() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../tools/pedidos.sql', import.meta.url), 'utf8'));
  const prepare = (sql, args = []) => ({ bind: (...a) => prepare(sql, a), run: async () => db.prepare(sql).run(...args), first: async () => db.prepare(sql).get(...args) ?? null });
  return { db, prepare, batch: l => Promise.all(l.map(x => x.run())) };
}

describe('função que recebe', () => {
  let banco;
  beforeEach(() => { banco = d1(); });
  const mandar = (corpo, { ip = '203.0.113.7', origem = 'https://savdex.pages.dev', env = { PEDIDOS: banco } } = {}) => onRequestPost({
    env, request: new Request('https://savdex.pages.dev/api/pedidos', { method: 'POST', headers: { ...(origem && { origin: origem }), 'cf-connecting-ip': ip }, body: typeof corpo === 'string' ? corpo : JSON.stringify({ tamanho: 131072, ...corpo }) }),
  });
  const linhas = () => banco.db.prepare('SELECT * FROM pedidos').all();

  it('guarda o pedido e soma no ranking os nomes parecidos', async () => {
    expect((await mandar({ jogo: 'Radical Red', versao: '4.1' })).status).toBe(200);
    await mandar({ jogo: 'Pokémon Radical-Red' }, { ip: '203.0.113.8' });
    await mandar({ jogo: 'Gaia' }, { ip: '203.0.113.8' });
    expect(banco.db.prepare('SELECT chave, pedidos FROM ranking').all().map(x => ({ ...x }))).toEqual([{ chave: 'radicalred', pedidos: 2 }, { chave: 'gaia', pedidos: 1 }]);
  });
  it('não guarda o IP, e a marca muda de um dia para o outro', async () => {
    vi.useFakeTimers({ now: new Date('2027-01-01T12:00:00Z'), toFake: ['Date'] });
    await mandar({ jogo: 'Gaia' });
    vi.setSystemTime(new Date('2027-01-02T12:00:00Z'));
    await mandar({ jogo: 'Gaia' });
    vi.useRealTimers();
    const [a, b] = linhas();
    expect(JSON.stringify([a, b])).not.toContain('203.0.113');
    expect(a.quem).not.toBe(b.quem);
    expect(banco.db.prepare('SELECT dia FROM sal').all().map(x => x.dia)).toEqual(['2027-01-02']);
  });
  it('repetido no mesmo dia não conta de novo, nem trocando o final do IPv6', async () => {
    await mandar({ jogo: 'Gaia' }, { ip: '2001:db8:1:2:aaaa::1' });
    await mandar({ jogo: 'gaia' }, { ip: '2001:db8:1:2:bbbb::9' });
    expect(linhas()).toHaveLength(1);
  });
  it('para depois de 10 pedidos da mesma rede no dia', async () => {
    for (let i = 0; i < 10; i++) expect((await mandar({ jogo: `Jogo ${i}` })).status).toBe(200);
    expect((await mandar({ jogo: 'Mais um' })).status).toBe(429);
    expect((await mandar({ jogo: 'Mais um' }, { ip: '198.51.100.1' })).status).toBe(200);
  });
  it('recusa outra origem, corpo grande, formato errado e nome vazio; o robô do campo escondido não entra', async () => {
    const st = async (...a) => (await mandar(...a)).status;
    expect([await st({ jogo: 'Gaia' }, { origem: 'https://outro.example' }), await st({ jogo: 'Gaia' }, { origem: null }), await st('x'.repeat(3000)), await st('{'), await st({ jogo: 'Pokémon' }), await st('null')]).toEqual([403, 403, 413, 400, 400, 400]);
    expect(await st({ jogo: 'Gaia', site: 'http://spam.example' })).toBe(200);
    expect(linhas()).toHaveLength(0);
  });
  it('só entram campos conhecidos, no formato esperado', async () => {
    await mandar({ jogo: 'Gaia\u0000 <b>', pagina: 'javascript:alert(1)', sha1: 'x', console: 'PS2', save: 'AAAA' });
    expect({ ...linhas()[0] }).toMatchObject({ jogo: 'Gaia <b>', pagina: null, sha1: null, console: null });
  });
  it('sem um arquivo testado, recusa', async () => {
    for (const tamanho of [null, 0, -1, '131072']) expect((await mandar({ jogo: 'Gaia', tamanho })).status).toBe(400);
    expect(linhas()).toHaveLength(0);
  });
  it('sem o banco ligado, avisa em vez de quebrar', async () => {
    expect((await mandar({ jogo: 'Gaia' }, { env: {} })).status).toBe(503);
  });
});
