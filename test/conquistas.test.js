// Conquistas: as contas em cada jogo, o troféu que não se perde e as telas
import { describe as suite, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { h } from 'preact';
import desenhar from 'preact-render-to-string';
import { Dex } from '@pkmn/dex';
import BASE from '../src/data/tables.js';
import G3 from '../src/data/gen3.json';
import Q from '../src/data/quetzal.json';
import WILD from '../src/data/quetzal-wild.json';
import speciesData from '../src/data/species.json';
import { loadSave } from '../src/parser/load.js';
import { buildDemoSave } from '../src/demo/demo.js';
import { makeGen3Save } from './helpers/make-gen3.js';
import { DA_PARA_TER, GRUPOS, conquistas, lendario, maisPerto } from '../src/conquistas/contas.js';
import { guardarTrofeus, trofeusGuardados } from '../src/conquistas/guardadas.js';
import { PIXELADO, REDONDO, tracos } from '../src/conquistas/icones.js';
import { Detalhe, JanelaDasConquistas, QuadroDasConquistas } from '../src/conquistas/Conquistas.jsx';

const { data, T } = loadSave(buildDemoSave(BASE), BASE, G3, null, null, Q);
const evs = { hp: 4, atk: 252, def: 0, spe: 252, spa: 0, spd: 0 }, ivs = v => ({ hp: v, atk: 0, def: 0, spe: 0, spa: 0, spd: 0 });
const mon = p => ({ species: { name: 'Pidgey', types: ['normal', 'flying'] }, level: 5, evs: { ...evs, atk: 0 }, ivs: ivs(3), moves: [1], item: null, nature: { name: 'Hardy' }, ball: { id: 4 }, location: 'pc', ...p });
const save = (party, pc = [], resto = {}) => ({ party: party.map(m => ({ ...m, location: 'party' })), pc: { boxes: [{ slots: pc }] }, summary: {}, ...resto });
const pega = (d, id, o = {}) => conquistas(d, { T, ...o }).todas.find(c => c.id === id);

suite('contas', () => {
  it('uma lista só: 14 conquistas e 37 troféus num jogo com tudo lido', () => {
    const c = conquistas(data, { T });
    expect([c.todas.length, c.total]).toEqual([14, 37]);
    expect(c.ganhas).toBe(c.todas.reduce((a, x) => a + x.metas.filter(m => x.tem >= m).length, 0));
  });

  it('num jogo oficial é a mesma lista, com os tipos que o jogo tem', () => {
    const r = loadSave(makeGen3Save({ trainer: { name: 'MAY', tid: 1, sid: 2 }, party: [], pc: {} }), BASE, G3), c = conquistas(r.data, { T: r.T });
    expect([c.todas.length, c.total]).toEqual([14, 37]);
    expect(c.todas.find(x => x.id === 'tip').metas).toEqual([17]);
  });

  it('o que o save não deixa ler não aparece', () => {
    expect(conquistas(save([]), { T }).todas.map(c => c.id)).toEqual(['tip', 'nat', 'bol', 'niv', 'ev', 'iv', 'equ', 'ami', 'shi']);
  });

  it('nível, EVs, IV, brilhante e amizade contam equipe e PC, e ovo não conta', () => {
    const bom = mon({ level: 100, evs, ivs: ivs(31), shiny: true, friendship: 255 });
    const d = save([bom], [bom, mon({}), { ...bom, egg: true }]);
    for (const id of ['niv', 'ev', 'iv', 'shi', 'ami']) expect([id, pega(d, id).tem]).toEqual([id, 2]);
    expect(pega(save([mon({ evs: { ...evs, hp: 0 } })]), 'ev').tem).toBe(0); // 504
  });

  it('equipe campeã: só quem está na equipe, no 100, com EVs, item e os 4 golpes', () => {
    const bom = mon({ level: 100, evs, item: { id: 1 }, moves: [1, 2, 3, 4] });
    const d = save([bom, { ...bom, item: null }, { ...bom, moves: [1] }], [bom]);
    expect(pega(d, 'equ').tem).toBe(1);
    expect(pega(save(Array(6).fill(bom)), 'equ').ganhas).toBe(1);
  });

  it('tipos e naturezas dizem o que falta', () => {
    const d = save([mon({})]);
    expect([pega(d, 'tip').tem, pega(d, 'tip').falta.length, pega(d, 'tip').falta.includes('flying')]).toEqual([2, 16, false]);
    expect([pega(d, 'nat').tem, pega(d, 'nat').falta.length]).toEqual([1, 24]);
  });

  it('Quetzal: a Pokédex junta as três regiões, e as insígnias valem pela melhor', () => {
    const d = save([], [], {
      summary: { dex: { owned: 2, total: 1025, caught: [1, 150] }, badges: { count: 0 } },
      campaigns: [{ id: 'hoenn', badges: 8, caught: [1, 2, 3, 384] }, { id: 'kanto', badges: 0, caught: [1, 150] }],
    });
    expect([pega(d, 'dex').tem, pega(d, 'ins').tem, pega(d, 'len').tem]).toEqual([5, 8, 2]);
  });

  it('lendários: as faixas da Dex Nacional são as espécies de species.json', () => {
    const nomes = new Set(speciesData.legendary), certos = new Set(Dex.species.all().filter(s => s.num > 0 && nomes.has(s.id)).map(s => s.num));
    expect(Array.from({ length: 1025 }, (_, i) => i + 1).filter(n => lendario(n) !== certos.has(n))).toEqual([]);
  });

  it('Quetzal: o que dá para ter sai dos encontros e das evoluções sem troca', () => {
    const TROCA = [5, 6], vistos = new Set(Object.keys(WILD.wild).map(Number)), fila = [...vistos];
    while (fila.length) for (const [jeito, , alvo] of Q.evolutions[fila.pop()] || []) if (alvo && !TROCA.includes(jeito) && !vistos.has(alvo)) { vistos.add(alvo); fila.push(alvo); }
    const dex = new Set([...vistos].map(i => (Q.species[i] || [])[5] || i).filter(n => n <= 1025));
    expect([dex.size, [...dex].filter(lendario).length]).toEqual(DA_PARA_TER.quetzal);
  });

  it('Pokédex e lendários: metas são partes do que dá para ter no jogo, e crescem em todos', () => {
    const metas = (id, total) => { const d = save([], [], { game: { id }, summary: { dex: { owned: 0, total, caught: [] } } }); return ['dex', 'len'].map(x => pega(d, x).metas); };
    expect(metas('quetzal', 1025)).toEqual([[101, 253, 505, 758], [1, 24, 47, 70]]);
    expect(metas('bw', 649)).toEqual([[32, 79, 157, 235], [1, 2, 4, 6]]);
    for (const id of Object.keys(DA_PARA_TER)) for (const m of metas(id, 1025)) expect([id, m, m.every((n, i) => !i || n > m[i - 1])]).toEqual([id, m, true]);
  });

  it('sem os encontros lidos, vale a Pokédex do jogo, e a tela avisa', () => {
    const c = pega(save([], [], { game: { id: 'unbound' }, summary: { dex: { owned: 90, total: 809, caught: [] } } }), 'dex');
    expect([c.metas, c.ganhas, c.pede, c.conta]).toEqual([[81, 203, 405, 607], 1, 'Capture 25% da Pokédex', '90 de 809']);
    expect(c.diz).toContain('ainda não foi conferido');
  });

  it('insígnias: a primeira, a metade e todas as do jogo', () => {
    const de = total => pega(save([], [], { summary: { badges: { count: 0, total } } }), 'ins').metas;
    expect([de(8), de(16)]).toEqual([[1, 4, 8], [1, 8, 16]]);
  });

  it('mais perto de ganhar: pela parte que já tem da próxima meta, sem as completas', () => {
    const c = (id, tem, meta) => ({ id, tem, meta });
    expect(maisPerto([c('a', 1, 10), c('b', 9, 10), c('c', 50, null), c('d', 5, 10), c('e', 2, 10)]).map(x => x.id)).toEqual(['b', 'd', 'e']);
  });
});

suite('troféu ganho fica', () => {
  let guardado;
  beforeEach(() => { guardado = new Map(); vi.stubGlobal('localStorage', { getItem: k => guardado.get(k) ?? null, setItem: (k, v) => guardado.set(k, v) }); });
  afterEach(() => vi.unstubAllGlobals());
  const comDinheiro = value => save([], [], { summary: { money: { value } } });

  it('gastou o dinheiro: o troféu continua, a meta é a próxima e o número é o de agora', () => {
    guardarTrofeus('a', conquistas(comDinheiro(600000), { T }).todas);
    const c = pega(comDinheiro(20), 'din', { antes: trofeusGuardados('a') });
    expect([c.ganhas, c.meta, c.tem, c.guardado]).toEqual([2, 999999, 20, true]);
    guardarTrofeus('a', [c]);
    expect(trofeusGuardados('a').din).toBe(2);
  });

  it('cada save tem os seus, e lixo guardado não quebra', () => {
    guardarTrofeus('a', conquistas(comDinheiro(600000), { T }).todas);
    expect(trofeusGuardados('b')).toEqual({});
    guardado.set('conquistas', 'x{');
    expect(trofeusGuardados('a')).toEqual({});
  });
});

suite('telas', () => {
  const c = conquistas(data, { T }), nada = () => {};
  it('o quadro mostra o total e as três mais perto', () => {
    const html = desenhar(h(QuadroDasConquistas, { c, ver: nada }));
    expect(html).toContain(`<b>${c.ganhas}<small>/37</small></b>`);
    expect(html.match(/class="cq( zero)?"/g)).toHaveLength(3);
  });

  it('a janela tem todas, e a completa mostra quanto a pessoa tem', () => {
    const html = desenhar(h(JanelaDasConquistas, { c, abrir: nada, compartilhar: nada, fechar: nada }));
    expect(html.match(/class="cq( zero)?"/g)).toHaveLength(14);
    const cheia = { ...c.todas[0], ganhas: 4, meta: null, tem: 702, conta: '702 espécies' };
    expect(desenhar(h(QuadroDasConquistas, { c: { ...c, todas: [cheia] }, ver: nada }))).toContain('Você ganhou todos os troféus.');
    expect(desenhar(h(JanelaDasConquistas, { c: { ...c, todas: [cheia], grupos: [{ id: 'x', nome: 'X', lista: [cheia] }] } }))).toMatch(/Completa<\/span><small>702 espécies/);
  });

  it('o detalhe mostra quem conta aos poucos, e escapa o que vem do save', () => {
    const quem = Array.from({ length: 30 }, (_, i) => ({ ...data.party[0], nickname: '<b>x', hasNickname: true, location: 'pc', where: '<i>', slot: i + 1 }));
    const html = desenhar(h(Detalhe, { c: { ...c.todas.find(x => x.id === 'niv'), quem }, abrir: nada }));
    expect(html.match(/<li/g)).toHaveLength(24);
    expect(html).not.toMatch(/<b>x|<i>/);
  });
});

suite('ícones das conquistas', () => {
  const ids = GRUPOS.flatMap(g => g.lista.map(c => c.id));
  it('cada conquista tem os dois desenhos, na grade certa', () => {
    expect(Object.keys(PIXELADO).sort()).toEqual([...ids].sort());
    expect(Object.keys(REDONDO).sort()).toEqual([...ids].sort());
    for (const id of ids) {
      const l = PIXELADO[id].trim().split('\n');
      expect([id, l.length, l.filter(x => !/^[#+.]{16}$/.test(x))]).toEqual([id, 16, []]);
      expect(tracos(id, '#')).toMatch(/^M\d+ \d+h/);
      expect(REDONDO[id]).not.toMatch(/undefined|NaN/);
    }
  });
});
