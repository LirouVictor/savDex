// Contagem de uso: o que o aparelho manda, o que ele lembra e a função que soma, com um SQLite de verdade no lugar do D1.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { GAMES as GEN3 } from '../src/parser/gen3.js';
import { NDS_GAMES } from '../src/parser/nds.js';
import { EVENTOS } from '../src/uso/eventos.js';
import { HACKS } from '../src/parser/expansion.js';
import { onRequestPost } from '../functions/api/uso.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

describe('no aparelho', () => {
  let guardado, enviados, resposta, U;
  beforeEach(async () => {
    vi.useFakeTimers({ now: new Date('2027-01-01T12:00:00Z') });
    guardado = new Map(); enviados = []; resposta = async () => ({ ok: true });
    vi.stubGlobal('localStorage', { getItem: k => guardado.get(k) ?? null, setItem: (k, v) => guardado.set(k, v), removeItem: k => guardado.delete(k) });
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    vi.stubGlobal('fetch', (url, op) => { enviados.push([url, JSON.parse(op.body)]); return resposta(); });
    vi.resetModules();
    U = await import('../src/uso/contar.js');
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
  const passar = () => vi.advanceTimersByTimeAsync(3000);

  it('junta o que vem em seguida num envio, só com itens da lista', async () => {
    U.contarJogo('quetzal'); U.contar('funcao:pc'); U.contar('funcao:pc', 'treinador:Victor');
    await passar();
    expect(enviados).toEqual([['/api/uso', { eventos: ['jogo:quetzal', 'idioma:pt', 'estilo:pixelado', 'aparelho:celular', 'funcao:pc'] }]]);
  });
  it('cada coisa conta uma vez por dia', async () => {
    U.contar('funcao:pc'); await passar();
    U.contar('funcao:pc'); await passar();
    expect(enviados).toHaveLength(1);
    vi.setSystemTime(new Date('2027-01-02T12:00:00Z'));
    U.contar('funcao:pc'); await passar();
    expect(enviados).toHaveLength(2);
  });
  it('envio que falhou é tentado de novo no próximo uso', async () => {
    for (const falha of [async () => { throw new TypeError('sem internet'); }, async () => ({ ok: false })]) {
      resposta = falha;
      U.contar('funcao:pc'); await passar();
    }
    resposta = async () => ({ ok: true });
    U.contar('funcao:pc'); await passar();
    U.contar('funcao:pc'); await passar();
    expect(enviados).toHaveLength(3);
  });
  it('desligada, não envia nada, nem o que esperava; ligada de novo, volta', async () => {
    U.contar('funcao:pc');
    U.mudarContagem(false);
    U.contar('funcao:ia'); await passar();
    expect([enviados, U.contagemLigada(), guardado.has('uso-dia')]).toEqual([[], false, false]);
    U.mudarContagem(true);
    U.contar('funcao:ia'); await passar();
    expect(enviados).toHaveLength(1);
  });
  it('desligada em outra aba enquanto esperava: não envia', async () => {
    U.contar('funcao:pc');
    guardado.set('contagem', 'nao'); await passar();
    expect(enviados).toEqual([]);
  });
  it('sem armazenamento, em que a escolha se perderia, não conta', async () => {
    vi.stubGlobal('localStorage', { getItem() { throw new Error('bloqueado'); } });
    U.contar('funcao:pc'); await passar();
    expect(enviados).toEqual([]);
  });
});

describe('lista', () => {
  it('tem todos os jogos que o savDex abre', () => {
    const ids = [...HACKS, ...[GEN3, NDS_GAMES].flatMap(g => Object.values(g).map(x => x.id))];
    expect(EVENTOS.filter(e => e.startsWith('jogo:')).sort()).toEqual(ids.map(i => `jogo:${i}`).sort());
  });
  it('tem tudo o que o app conta, e nada que ele não conte', () => {
    const app = read('src/app.js'), usadas = new Set([...app.matchAll(/usou\('([\w-]+)'\)/g), ...app.matchAll(/'(dex-(?:pokemon|golpes|habilidades))'/g), ...app.matchAll(/\[FALTA\]: '(\w+)'/g)].map(m => m[1]));
    for (const m of app.matchAll(/kind === '(csv|txt)'/g)) usadas.add(`baixar-${m[1]}`);
    for (const m of read('src/main.js').matchAll(/'funcao:([\w-]+)'/g)) usadas.add(m[1]);
    expect([...usadas, 'baixar-json'].sort()).toEqual(EVENTOS.filter(e => e.startsWith('funcao:')).map(e => e.slice(7)).sort());
  });
});

describe('função que soma', () => {
  let db, env;
  beforeEach(() => {
    db = new DatabaseSync(':memory:');
    db.exec(read('tools/uso.sql'));
    const prepare = (sql, args = []) => ({ bind: (...a) => prepare(sql, a), run: async () => db.prepare(sql).run(...args) });
    env = { PEDIDOS: { prepare, batch: l => Promise.all(l.map(x => x.run())) } };
  });
  const mandar = async (corpo, { origem = 'https://savdex.pages.dev', e = env } = {}) => (await onRequestPost({
    env: e, request: new Request('https://savdex.pages.dev/api/uso', { method: 'POST', headers: { ...(origem && { origin: origem }), 'cf-connecting-ip': '203.0.113.7' }, body: typeof corpo === 'string' ? corpo : JSON.stringify(corpo) }),
  })).status;
  const linhas = () => db.prepare('SELECT * FROM uso ORDER BY evento').all().map(x => ({ ...x }));

  it('soma por dia e guarda só dia, item e total', async () => {
    const dia = new Date().toISOString().slice(0, 10);
    expect(await mandar({ eventos: ['jogo:quetzal', 'funcao:pc'] })).toBe(204);
    await mandar({ eventos: ['jogo:quetzal', 'jogo:quetzal'] });
    expect(linhas()).toEqual([{ dia, evento: 'funcao:pc', n: 1 }, { dia, evento: 'jogo:quetzal', n: 2 }]);
  });
  it('ignora o que não está na lista e recusa o resto', async () => {
    await mandar({ eventos: ['jogo:quetzal', 'treinador:Victor', 7], ip: 'x' });
    expect(linhas().map(x => x.evento)).toEqual(['jogo:quetzal']);
    expect([await mandar({ eventos: ['x'] }), await mandar({ eventos: 'jogo:quetzal' }), await mandar('{'), await mandar('null'), await mandar('x'.repeat(3000)),
      await mandar({ eventos: ['funcao:pc'] }, { origem: 'https://outro.example' }), await mandar({ eventos: ['funcao:pc'] }, { origem: null })]).toEqual([400, 400, 400, 400, 413, 403, 403]);
    expect(linhas()).toHaveLength(1);
  });
  it('para de somar no teto do dia', async () => {
    await mandar({ eventos: ['funcao:pc'] });
    db.exec('UPDATE uso SET n = 5000');
    expect(await mandar({ eventos: ['funcao:pc'] })).toBe(204);
    expect(linhas()[0].n).toBe(5000);
  });
  it('sem o banco ou sem a tabela, responde erro em vez de quebrar', async () => {
    expect(await mandar({ eventos: ['funcao:pc'] }, { e: {} })).toBe(503);
    vi.spyOn(console, 'error').mockImplementation(() => {});
    db.exec('DROP TABLE uso');
    expect(await mandar({ eventos: ['funcao:pc'] })).toBe(500);
    vi.restoreAllMocks();
  });
});
