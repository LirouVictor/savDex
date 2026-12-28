import { describe as suite, it, expect, beforeAll, afterAll } from 'vitest';
import EN from '../src/i18n/en.js';
import ES from '../src/i18n/es.js';
import DADOS, { FRASES } from '../src/i18n/es-dados.js';
import LUGARES from '../src/i18n/es-lugares.json';
import { LANGS, doNavegador, t, setLang, missing } from '../src/i18n.js';
import { molde, partir } from '../src/i18n/moldes.js';
import { codeKeys, htmlKeys, keysInCode } from './helpers/i18n-keys.js';
import { loadSave } from '../src/parser/load.js';
import { buildDemoSave } from '../src/demo/demo.js';
import { makeSave } from './helpers/make-save.js';
import { makeGen3Save } from './helpers/make-gen3.js';
import { h } from 'preact';
import desenhar from 'preact-render-to-string';
import { Analise, Pagina } from '../src/save/Pagina.jsx';
import { conquistas } from '../src/conquistas/contas.js';
import { JanelaDasConquistas } from '../src/conquistas/Conquistas.jsx';
import { Caixa, Pc } from '../src/save/Pc.jsx';
import { DetalheDoSave } from '../src/save/Detalhe.jsx';
import { Evolucao, GolpesQueAprende } from '../src/pokedex/Aprende.jsx';
import { toCSV, toShowdown } from '../src/export.js';
import { PROVIDERS } from '../src/ai/providers.js';
import { prepareAi } from '../src/ai/index.js';
import { Avaliacao, CartaoDaOriginal, CartaoDoMembro, Confirmacao, Montada } from '../src/ai/Telas.jsx';
import { runBuilder } from '../src/builder/index.js';
import { EscolherEquipe, Resultado } from '../src/builder/Telas.jsx';
import { refOf } from '../src/ai/prompt.js';
import T from '../src/data/tables.js';
import G from '../src/data/gen3.json';
import dex from '../src/data/dex.json';
import overrides from '../src/data/quetzal-overrides.json';
import U from '../src/data/unbound.json';
import { makeUnboundSave } from './helpers/make-unbound.js';
import N from '../src/data/nds.json';
import { makeHgssSave, makeGen4Save, makeBwSave } from './helpers/make-nds.js';
import { diffSaves } from '../src/history/diff.js';
import { Mudancas, PrimeiraVersao, Versoes } from '../src/history/Mudancas.jsx';
import { EquipesSalvas, newTeam, locateTeam } from '../src/teams/Equipes.jsx';

const evolutionHtml = (m, dex, T) => desenhar(h(Evolucao, { m, dex, T }));
const learnsetHtml = (m, dex, T, abrir) => desenhar(h(GolpesQueAprende, { m, dex, T, abrir }));

const placeholders = s => [...s.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort();

suite('chaves de tradução', () => {
  it('extrai as chaves de t(...), inclusive os dois lados de um ternário', () => {
    expect(keysInCode("t('a'); x.t('não'); t(ok ? 'b' : 'c', { n: f('d') }); t(`e`); t(`f${x}`)")).toEqual(['a', 'b', 'c', 'e']);
  });

  it('sem tradução, fica o português', () => {
    expect(t('texto sem tradução {n}', { n: 2 })).toBe('texto sem tradução 2');
  });

  it('quem não escolheu fica com o idioma do navegador, e os que o site não tem abrem em inglês', () => {
    expect(['pt-BR', 'pt', 'es', 'es-MX', 'ES-ar', 'en-US', 'fr', 'est', undefined].map(doNavegador)).toEqual(['pt', 'pt', 'es', 'es', 'es', 'en', 'en', 'en', 'pt']);
  });
});

suite.each([['inglês', EN], ['espanhol', ES]])('tradução para o %s', (_, DIC) => {
  it('todo texto usado no código e na página inicial tem tradução', () => {
    const keys = [...codeKeys(), ...htmlKeys()];
    expect(keys.length).toBeGreaterThan(250);
    expect(keys.filter(k => !DIC[k])).toEqual([]);
  });

  it('as evidências das espécies próprias do Quetzal têm tradução', () => {
    const ev = Object.values(overrides.species).map(s => s.evidence).filter(Boolean);
    expect(ev.filter(k => !DIC[k])).toEqual([]);
  });

  it('tradução mantém os mesmos parâmetros {x} do original', () => {
    const bad = Object.entries(DIC).filter(([pt, x]) => placeholders(pt).join() !== placeholders(x).join());
    expect(bad).toEqual([]);
  });

  it('mesmas chaves, na mesma ordem, nos dois dicionários', () => {
    expect(Object.keys(DIC)).toEqual(Object.keys(EN));
  });

  it('tradução mantém as marcas de HTML do original', () => {
    const marcas = s => (s.match(/<\/?(?:a|b|i|em|code|small|span|strong)\b/g) || []).sort().join();
    expect(Object.entries(DIC).filter(([pt, x]) => marcas(pt) !== marcas(x)).map(([pt]) => pt)).toEqual([]);
  });
});

/** O que cada idioma mostra, para saber que a tela saiu nele. */
const TELAS = {
  en: { DIC: EN, equipe: 'Party', nv: 'Lv. 62', especie: 'Species', naoVai: 'Not sent', escreva: 'Write in English', notas: ['Party score', 'Exactly 6 different'], semMapa: 'Quetzal-specific ID not mapped yet', nova: 'newer than 2.1', motor: 'CFRU engine', oficial: /official Generation [45] game/ },
  es: { DIC: ES, dados: DADOS, equipe: 'Equipo', nv: 'Nv. 62', especie: 'Especie', naoVai: 'No se envía', escreva: 'Escribe en español', notas: ['Nota del equipo', 'Exactamente 6 '], semMapa: 'ID propio de Quetzal', nova: 'más nueva que la 2.1', motor: 'CFRU', oficial: /generación [45]/i },
};
suite.each(Object.keys(TELAS))('telas em outro idioma, nenhum texto sem tradução: %s', lang => {
  const X = TELAS[lang];
  beforeAll(() => { setLang(lang, X.DIC, X.dados); missing.clear(); });
  afterAll(() => setLang('pt'));

  /** Desenha tudo o que o app mostra para um save, inclusive o detalhe de cada Pokémon. */
  function renderAll(data, T2) {
    const all = [...data.party, ...data.pc.boxes.flatMap(b => b.slots)];
    const nada = () => {};
    let html = desenhar(h(Pagina, { d: data, arquivo: 'x.sav', T: T2, todos: all, montador: { T: T2 }, trofeus: conquistas(data, { T: T2 }), abrir: nada, salvar: nada }))
      + desenhar(h(JanelaDasConquistas, { c: conquistas(data, { T: T2 }) }))
      + desenhar(h(Analise, { equipe: data.party, T: T2, aberto: 'ground' })) + desenhar(h(Pc, { caixas: data.pc.boxes, todos: all, T: T2, abrir: nada, inicio: { sort: 'level' } }));
    // Montador de equipes (sem IA): todas as equipes que o save comporta
    const built = runBuilder([...data.party, ...data.pc.boxes.flatMap(b => b.slots)], T2);
    html += desenhar(h(EscolherEquipe, { results: built, i: 0 }));
    built.forEach((x, i) => {
      html += desenhar(h(Resultado, { results: built, i, T: T2, salvar: nada }));
      x.r.membros.forEach((y, k) => { html += desenhar(h(CartaoDoMembro, { x: y, m: x.team[k], byRef: x.shown, T: T2, cartao: {} })); });
    });
    // Com tudo o que um membro pode ter: o save de teste não passa por todos os textos
    const spread = { nature: 'Timid', natPct: 60, evs: '252 Spe', pct: 14, natureOk: false, now: 'Bold', mint: 'Timid Mint', evsOk: false, evsNow: '4 HP', lowIvs: ['HP 2'] };
    if (all.length) {
      const golpes = ['tutor', 'tm', 'now', 'level'].map(src => ({ name: 'Tackle', type: 'normal', src, level: 9 }));
      for (const s of [spread, { ...spread, mint: null }, { ...spread, natureOk: true, evsOk: true }]) html += desenhar(h(CartaoDoMembro, { x: { ref: 'E1', papel: 'p', motivo: 'm', item: { name: 'Leftovers', give: true }, habilidade: { name: 'Static' }, golpes, spread: s }, m: all[0], byRef: new Map(), T: T2, cartao: {} }));
      html += desenhar(h(CartaoDaOriginal, { x: { name: 'Pikachu', types: ['electric'], sprite: 25, status: 's', roles: 'r', field: ['f'], attacks: ['Electric'], cat: 'c', usage: { moves: [{ name: 'Tackle', pct: 9 }], item: { name: 'Leftovers', pct: 9 }, ability: { name: 'Static', pct: 9 } } }, tag: 'x', byRef: new Map(), T: T2, cartao: {} }));
    }
    for (const box of data.pc.boxes) html += desenhar(h(Caixa, { caixa: box, abrir: nada }));
    all.forEach((m, i) => {
      html += desenhar(h(DetalheDoSave, { m, T: T2, nav: { i, n: all.length }, lados: [all[i - 1], all[i + 1]] }));
      html += evolutionHtml(m, dex, T2) + learnsetHtml(m, dex, T2);
    });
    html += toCSV(data) + toShowdown(data);
    // Histórico: compara com uma versão sem o primeiro Pokémon e com outro nível, para passar por todas as listas
    const fewer = { ...data, party: data.party.slice(1) };
    html += [[data, data], [fewer, data], [data, fewer]].map(([a, b]) => desenhar(h(Mudancas, { d: diffSaves(a, b), base: { savedAt: 0 }, versoes: 2, trocado: a === fewer }))).join('') + desenhar(h(PrimeiraVersao))
      + desenhar(h(Versoes, { lista: [{ id: 1, signature: 'a', savedAt: 0, name: 'x', total: 1, saveIndex: 1 }, { id: 2, signature: 'b', savedAt: 0, name: 'x', total: 1, saveIndex: 1 }], atual: 'a', comparando: 2 }));
    // Equipes salvas: uma da equipe e uma "da IA" com um Pokémon que não está mais no save
    const teams = [newTeam(all.slice(0, 6), { saveKey: 'k', name: 'a', source: 'party' }), newTeam(all.slice(0, 2), { saveKey: 'k', name: 'b', source: 'ai' })]
      .map((tm, id) => ({ ...tm, id }));
    const located = teams.map(tm => locateTeam(tm, data));
    if (located[1][0]) located[1][0] = { ...located[1][0], now: null };
    html += desenhar(h(EquipesSalvas, { equipes: teams, membros: located, T: T2, aberta: 0 }));
    return { html, all };
  }

  it('save de exemplo do Quetzal, IA (os dois serviços) e exportações', () => {
    const { data, T: T2 } = loadSave(buildDemoSave(T), T, G);
    const { html, all } = renderAll(data, T2);
    expect(html).toContain(X.equipe);
    expect(html).toContain(X.nv);
    expect(toCSV(data).split('\r\n')[0]).toContain(X.especie);
    expect(toShowdown(data)).toMatch(new RegExp(`^=== ${X.equipe} ===`));
    const byRef = new Map(all.map(m => [refOf(m), m]));
    for (const id of Object.keys(PROVIDERS)) {
      for (const kind of ['analyze', 'build']) {
        const prep = prepareAi(kind, { all, T: T2, game: data.game, note: 'x' });
        prep.P = PROVIDERS[id];
        expect(desenhar(h(Confirmacao, { prep }))).toContain(X.naoVai);
        expect(prep.system).toContain(X.escreva);
        expect(JSON.stringify(prep.schema)).toContain(X.notas[kind === 'analyze' ? 0 : 1]);
      }
    }
    desenhar(h(Avaliacao, { r: { nota: 7, resumo: 'E1', pontos_fortes: ['a'], pontos_fracos: ['b'], sinergias: ['c'],
      trocas: [{ sai: 'E1', entra: 'C1-1', motivo: 'm' }], dicas: [{ ref: 'E2', texto: 't' }], dropped: ['C9-9'] }, byRef, T: T2, modelo: 'Gemini' }));
    desenhar(h(Montada, { r: { nome: 'X', resumo: 'r', membros: [{ ref: 'E1', papel: 'p', motivo: 'm' }], pontos_fortes: [], pontos_fracos: [], dicas: ['d'], dropped: [] }, byRef, T: T2, modelo: 'Groq' }));
    expect([...missing]).toEqual([]);
  });

  it('Gen 3 oficial (ovo, IA com o contexto da Gen 3) e espécie do Quetzal sem mapeamento', () => {
    const trainer = { name: 'MAY', tid: 1, sid: 2 };
    const otId = (2 << 16) | 1;
    const g3 = loadSave(makeGen3Save({ game: 'emerald', trainer,
      party: [{ pid: 7, otId, species: 285, exp: 1000, level: 10 }],
      pc: { 0: { pid: 0x20, otId, species: 25, exp: 1000 }, 1: { pid: 0x99, otId, species: 283, exp: 0, egg: true } } }), T, G);
    const { all } = renderAll(g3.data, g3.T);
    prepareAi('build', { all, T: g3.T, game: g3.data.game });
    const q = loadSave(makeSave({ trainer, pc: { 0: { species: 1999, nickname: 'MYST', exp: 100 }, 1: { species: 1998, exp: 100 } } }), T, G);
    const { html } = renderAll(q.data, q.T);
    expect(html).toContain(X.semMapa);
    // Unbound (tabelas próprias, contexto próprio na IA, aviso de versão nova)
    const u = loadSave(makeUnboundSave({ trainer, signature: 0x01122000, party: [{ pid: 1, otId, species: 376, level: 50, moves: [[282, 20]] }], pc: { 0: { pid: 2, otId, species: 528, exp: 9000, moves: [387] } } }), T, G, U);
    const ru = renderAll(u.data, u.T);
    expect(ru.html).toContain(X.nova);
    expect(prepareAi('analyze', { all: ru.all, T: u.T, game: u.data.game }).system).toContain(X.motor);
    // Jogos de DS (Gen 4 e Gen 5)
    for (const bytes of [makeHgssSave({ trainer, party: [{ pid: 3, otId, species: 479, form: 1, level: 30 }] }),
      makeGen4Save({ game: 'pt', trainer, party: [{ pid: 4, otId, species: 487, form: 1, level: 50 }], pc: { 0: { pid: 5, otId, species: 25, exp: 100 } } }),
      makeBwSave({ trainer, version: 22, party: [{ pid: 3, otId, species: 25, level: 30 }], pc: { 0: { pid: 9, otId, species: 1, exp: 100 } } })]) {
      const nd = loadSave(bytes, T, G, null, N);
      const rn = renderAll(nd.data, nd.T);
      expect(prepareAi('build', { all: rn.all, T: nd.T, game: nd.data.game }).system).toMatch(X.oficial);
    }
    expect([...missing]).toEqual([]);
  });
});

suite('espanhol dos textos que vêm das tabelas', async () => {
  const { default: W } = await import('../src/data/quetzal-wild.json'), { default: LR } = await import('../src/data/quetzal-legend-rules.json');
  const numeros = s => (s.match(/\d+/g) || []).sort().join();
  const evolucoes = [...new Set(Object.values(dex.chains).flat().map(x => x[2]).filter(Boolean))];
  const regras = [...new Set(Object.values(LR.legend).flatMap(r => Object.values(r)).flatMap(x => [...x.pt, ...x.vpt]))];

  it('toda evolução e todo encontro único têm frase, com os mesmos números', () => {
    expect([evolucoes.length > 100, regras.length > 200]).toEqual([true, true]);
    for (const pt of [...evolucoes, ...regras]) { const es = DADOS.frase(pt); if (!es || es.includes('#') || numeros(es) !== numeros(pt)) throw new Error(`${pt} => ${es}`); }
    expect([...evolucoes, ...regras].map(DADOS.frase).filter(s => /[ãõç]|\b(não|equipe|golpes?(?! críticos)|segurando|lugar em)\b/i.test(s))).toEqual([]);
    expect(DADOS.frase('Nv. 28 ou Subir de nível com amizade alta')).toBe('Nv. 28 o Subir de nivel con amistad alta');
    expect(DADOS.frase('Os 4 golpes do 1º lugar são da categoria de concurso Cute (Fofura).')).toBe('Los 4 movimientos del puesto 1 son de la categoría de concurso Cute (Dulzura).');
    expect(DADOS.frase('frase que não existe')).toBeNull();
  });

  it('todo lugar tem o nome da ROM, e a tabela não guarda nada sem uso', () => {
    expect(['Route 116', 'Abandoned Ship', 'Five Island', 'Water Labyrinth', 'Goldenrod City'].map(DADOS.lugar)).toEqual(['Ruta 116', 'Nao Abandonada', 'Isla Inta', 'Aquarinto', 'Ciudad Trigal']);
    expect(W.places.filter(p => !DADOS.lugar(p[0])).map(p => p[0])).toEqual([]);
    expect(Object.keys(LUGARES).filter(n => !W.places.some(p => p[0] === n))).toEqual([]);
    const usadas = new Set([...evolucoes.flatMap(x => [x, ...x.split(/ ou (?=[A-Z])/)]), ...regras.flatMap(partir)].map(f => molde(f)[0]));
    expect(Object.keys(FRASES).filter(k => !usadas.has(k))).toEqual([]);
  });
});

suite('privacidade, termos e novidades', async () => {
  const { page, NEWS } = await import('../src/pages/content.js');
  const { NEWS_LATEST } = await import('../src/pages/latest.js');

  it('as três janelas existem em cada idioma', () => {
    for (const id of ['privacidade', 'termos', 'novidades']) {
      for (const lang of LANGS) {
        const p = page(id, lang);
        expect(p.title).toBeTruthy();
        expect(p.html.length).toBeGreaterThan(200);
      }
    }
    expect(page('x', 'pt')).toBeNull();
  });

  it('novidades: ordem da mais nova, mesmo número de itens em cada idioma, data mais nova em latest.js', () => {
    expect(NEWS[0].date).toBe(NEWS_LATEST);
    expect(NEWS.map(n => n.date)).toEqual([...NEWS.map(n => n.date)].sort().reverse());
    for (const n of NEWS) expect(LANGS.map(l => n[l].length)).toEqual(LANGS.map(() => n.pt.length));
  });
});
