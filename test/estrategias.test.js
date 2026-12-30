// Guia de estratégias da Dex geral (/dex/estrategias/): os times de exemplo valem na geração em que aparecem, e os textos
// existem nos três idiomas.
import { describe, it, expect, afterAll, beforeAll } from 'vitest';
import { h } from 'preact';
import desenhar from 'preact-render-to-string';
import TIMES from '../site/src/dados/estrategias-times.js';
import TEXTOS from '../site/src/dados/estrategias-textos.json';
import { GRUPOS } from '../site/src/dados/estrategias-dados.js';
import { ESTRATEGIAS, geracoesDe, listaDeEstrategias, nomesDasEstrategias, paginaEstrategia, problemas, timeDa, todosOsTextos } from '../site/src/dados/estrategias.js';
import { GOLPES, HABILIDADES, ITENS } from '../site/src/dados/dex.js';
import { na } from '../site/src/geracoes.js';
import { usarIdioma } from '../site/src/idioma.js';
import { DAS_FUNCOES, SO_DO_GUIA, icones } from '../site/src/pecas/icones.js';
import { Estrategia, Lista } from '../site/src/ilhas/Estrategias.jsx';
import { achar, enderecoDe } from '../src/busca.js';
import { missing, setLang } from '../src/i18n.js';

const de = id => ESTRATEGIAS.find(x => x.id === id);
const marcas = s => (s.match(/\{\w+\}/g) || []).sort();

describe('times de exemplo', () => {
  it('toda estratégia tem um time possível em cada geração do guia', () => {
    const sem = ESTRATEGIAS.flatMap(x => geracoesDe(x).filter(g => !timeDa(x, g)).map(g => `${x.id} na ${g}`));
    expect(sem).toEqual([]);
  });

  it('todo time escrito é usado em alguma geração', () => {
    const parados = ESTRATEGIAS.flatMap(x => TIMES[x.dados].filter(t => !geracoesDe(x).some(g => timeDa(x, g) === t)).map(t => `${x.id}: ${t[1].slice(0, 30)}`));
    expect(parados).toEqual([]);
    expect(Object.keys(TIMES).sort()).toEqual(ESTRATEGIAS.map(x => x.dados).sort());
  });

  it('são seis Pokémon diferentes, com quatro golpes diferentes e, em duplas, sem repetir item', () => {
    const ruins = [];
    for (const [id, l] of Object.entries(TIMES)) for (const [formato, texto] of l) {
      const linhas = texto.split('\n').map(x => x.split('|').map(y => y.trim())), quem = linhas.map(x => x[0].split('@')[0].trim()), itens = linhas.map(x => x[0].split('@')[1].trim());
      if (new Set(quem).size !== 6 || !['duplas', 'individual'].includes(formato) || linhas.some(x => new Set(x[2].split(',').map(y => y.trim())).size !== 4)) ruins.push(`${id}: ${quem}`);
      if (formato === 'duplas' && new Set(itens).size !== 6) ruins.push(`${id}: ${itens}`);
    }
    expect(ruins).toEqual([]);
  });

  it('a conferência acusa o que a geração não tem', () => {
    expect(problemas('Torkoal @ Heat Rock | Drought | Eruption, Heat Wave, Solar Beam, Protect | x', 9)).toEqual([]);
    expect(problemas('Torkoal @ Heat Rock | Drought | Eruption, Heat Wave, Solar Beam, Protect | x', 6)).toEqual(['Torkoal não tem Drought']);
    expect(problemas('Torkoal @ Heat Rock | Drought | Surf, Heat Wave, Solar Beam, Protect | x', 9)).toEqual(['Torkoal não aprende Surf']);
    expect(problemas('Torkoal @ Heat Rock | Drought | Eruption, Heat Wave, Solar Beam, Protect | x', 2)).toEqual(['Torkoal não existe']);
  });
});

describe('páginas do guia', () => {
  it('cada estratégia está num grupo, e os ícones existem', () => {
    const ids = icones().map(([id]) => id);
    expect(listaDeEstrategias().flatMap(([, , l]) => l).length).toBe(ESTRATEGIAS.length);
    expect(ESTRATEGIAS.filter(x => !GRUPOS.some(([k]) => k === x.grupo) || !ids.includes(x.icone)).map(x => x.id)).toEqual([]);
    expect(SO_DO_GUIA.filter(k => !DAS_FUNCOES.includes(k) && !ESTRATEGIAS.some(x => x.icone === k))).toEqual([]);
  });

  it('todo golpe, habilidade e item citado existe', () => {
    const nomes = { habilidades: new Set(HABILIDADES.map(x => x.n)), golpes: new Set(GOLPES.map(x => x.n)), itens: new Set(ITENS.map(x => x.n)) };
    expect(ESTRATEGIAS.flatMap(x => Object.entries(nomes).flatMap(([k, s]) => x[k].filter(([n]) => !s.has(n)).map(([n]) => `${x.id}: ${n}`)))).toEqual([]);
  });

  it('nenhuma geração fica sem efeitos, sem quem a põe em jogo ou sem defesa', () => {
    const vazias = ESTRATEGIAS.flatMap(x => { const p = paginaEstrategia(x); return geracoesDe(x).filter(g => !na(p.faz, g).length || !na(p.golpes, g).length || !na(p.defesa, g).length || !(na(p.quem, g).l.length + na(p.quem, g).golpes.length)).map(g => `${x.id} na ${g}`); });
    expect(vazias).toEqual([]);
  });

  it('só mostra o que a geração já tinha, com o valor dela', () => {
    const p = paginaEstrategia(de('sol')), nomes = (k, g) => na(p[k], g).map(x => x[0][2]);
    expect(nomes('habilidades', 3)).toEqual(['Chlorophyll']);
    expect(nomes('habilidades', 9)).toContain('Protosynthesis');
    expect(nomes('golpes', 4)).not.toContain('Growth');
    const dura = g => na(p.faz, g).find(x => x[0] === 'Duração')[1][0].frase;
    expect([2, 5, 6].map(dura)).toEqual(['5 turnos', 'Não acaba', '5 turnos']);
    expect(na(p.quem, 2)).toEqual({ l: [], golpes: [['golpes', 'sunny-day', 'Sunny Day']] });
    expect(na(p.quem, 6).l.map(([e]) => e[0])).toEqual(['ninetales', 'charizard-mega-y', 'groudon']);
    const forca = g => na(paginaEstrategia(de('grassy-terrain')).faz, g)[0][1][0].frase;
    expect([7, 8].map(forca)).toEqual(['1,5×', '1,3×']);
  });
});

describe('textos do guia', () => {
  it('todos têm inglês e espanhol, com as mesmas etiquetas, e não sobra nenhum', () => {
    const usados = todosOsTextos();
    expect(usados.filter(x => TEXTOS[x]?.length !== 2 || TEXTOS[x].some(y => !y || marcas(y).join() !== marcas(x).join()))).toEqual([]);
    expect(Object.keys(TEXTOS).filter(x => !usados.includes(x))).toEqual([]);
  });

  it('a busca acha pelo nome em qualquer idioma e abre no da página', () => {
    const indice = { estrategias: nomesDasEstrategias() }, primeiro = q => achar(indice, q)[0].lista[0];
    expect(primeiro('time de sol')).toMatchObject({ url: 'sol', nome: 'Time de sol' });
    expect(primeiro('sun team').url).toBe('sol');
    usarIdioma({ lang: 'es' });
    expect(primeiro('equipo de sol').nome).toBe('Equipo de sol');
    expect(enderecoDe(primeiro('espacio raro'))).toBe('/dex/es/estrategias/trick-room/');
    setLang('pt');
  });
});

describe.each(['en', 'es'])('guia em outro idioma: %s', lang => {
  beforeAll(() => { usarIdioma({ lang }); missing.clear(); });
  afterAll(() => setLang('pt'));

  it('as telas saem sem nada em português', () => {
    const html = [desenhar(h(Lista, { grupos: listaDeEstrategias(), total: ESTRATEGIAS.length })), ...ESTRATEGIAS.map(x => desenhar(h(Estrategia, { json: JSON.stringify(paginaEstrategia(x)) })))].join(' ').replace(/<[^>]+>/g, ' ');
    expect([...missing]).toEqual([]);
    expect(html.match(/[ãõ]|\b(não|geração|golpes que|quem|turnos? e)\b/i)?.[0]).toBeUndefined();
    if (lang === 'es') expect(html).not.toMatch(/Toxic Spikes|Levitate|Sunny Day/);
  });
});
