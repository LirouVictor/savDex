// Dano recebido com a habilidade: a conta de cada uma, em toda a Dex geral (src/analysis.js, site/src/dados/dano.js).
import { describe, it, expect } from 'vitest';
import { danoRecebido, tiposEm } from '../site/src/dados/dano.js';
import { ESPECIES, HABILIDADES, MEGAS, paginaEspecie, paginaMega } from '../site/src/dados/dex.js';
import { na } from '../site/src/geracoes.js';
import { abilityChangesDefense, danoPorHabilidade } from '../src/analysis.js';
import { muLabel } from '../src/ui/multiplicador.js';
import COMPLETOS from '../site/src/nacional/textos-completos.json';
import TIPOS from '../site/src/nacional/tipos.json';

/** O que cada habilidade faz com o dano `x` de um golpe do tipo `t`, escrito à parte da conta do app para conferir uma pela outra. */
const zera = tipo => (x, t) => (t === tipo ? 0 : x);
const vezes = o => (x, t) => x * (o[t] ?? 1);
const corta = x => (x > 1 ? x * 0.75 : x);
const REGRA = {
  Levitate: zera('ground'), 'Earth Eater': zera('ground'), Eelevate: zera('ground'),
  'Lightning Rod': zera('electric'), 'Volt Absorb': zera('electric'), 'Motor Drive': zera('electric'),
  'Storm Drain': zera('water'), 'Water Absorb': zera('water'), 'Dry Skin': vezes({ water: 0, fire: 1.25 }),
  'Flash Fire': zera('fire'), 'Well-Baked Body': zera('fire'), 'Sap Sipper': zera('grass'),
  'Thick Fat': vezes({ fire: 0.5, ice: 0.5 }), Heatproof: vezes({ fire: 0.5 }), 'Water Bubble': vezes({ fire: 0.5 }), 'Purifying Salt': vezes({ ghost: 0.5 }), Fluffy: vezes({ fire: 2 }),
  'Desolate Land': vezes({ water: 0, fire: 1.5 }), 'Primordial Sea': vezes({ fire: 0, water: 1.5 }), 'Dark Aura': vezes({ dark: 4 / 3 }), 'Fairy Aura': vezes({ fairy: 4 / 3 }),
  Filter: corta, 'Solid Rock': corta, 'Prism Armor': corta, 'Wonder Guard': x => (x > 1 ? x : 0),
  'Delta Stream': (x, t, tipos) => (tipos.includes('flying') && ['electric', 'ice', 'rock'].includes(t) ? x / 2 : x),
};
// O texto fala de dano recebido ou de um tipo, mas a conta por tipo não muda sempre. O motivo de cada uma ficar de fora:
const FORA = {
  'depende do HP cheio, do contato, da categoria ou do tipo de golpe': ['Multiscale', 'Shadow Shield', 'Tera Shell', 'Aura Guard', 'Ice Scales', 'Fur Coat', 'Punk Rock', 'Bulletproof', 'Soundproof', 'Wind Rider', 'Disguise', 'Ice Face', 'Good as Gold', 'Overcoat', 'Magic Guard', 'Friend Guard', 'Telepathy', 'Sturdy'],
  'o texto cita dano ou imunidade, mas não a golpes de um tipo': ['Anticipation', 'Guard Dog', 'Innards Out', 'Inner Focus', 'Oblivious', 'Own Tempo', 'Ripen', 'Sand Force', 'Sand Rush', 'Sand Veil', 'Scrappy'],
};
const conta = (dano, t) => dano.find(([, l]) => l.includes(t))?.[0] ?? 1;
const quase = (a, b) => Math.abs(a - b) < 1e-9;

describe('dano recebido com a habilidade', () => {
  it('todo Pokémon e toda Mega, em toda geração, com cada habilidade que muda a conta', () => {
    const erros = [], vistas = new Set();
    const ver = (nome, g, tipos, habs, dano) => {
      const mudam = habs.filter(a => abilityChangesDefense(a, g));
      if (JSON.stringify(Object.keys(dano).sort()) !== JSON.stringify(['', ...new Set(mudam)].sort())) erros.push(`${nome} g${g}: ${Object.keys(dano)}`);
      for (const a of mudam) {
        vistas.add(a);
        for (const t of tiposEm(g)) {
          const base = conta(dano[''], t), certo = REGRA[a](base, t, tipos), app = conta(dano[a], t);
          if (!quase(certo, app)) erros.push(`${nome} g${g} ${a} ${t}: ${app}, devia ser ${certo}`);
        }
      }
    };
    for (const e of ESPECIES) { const p = paginaEspecie(e); for (let g = Math.max(3, e.g); g <= 9; g++) { const [tipos, , habs] = na(p.v, g); ver(p.url, g, tipos, habs.map(h => h[1]), na(p.dano, g)); } }
    for (const m of MEGAS) { const p = paginaMega(m); for (const g of p.gs) { const [tipos, , hab] = na(p.v, g); ver(p.url, g, tipos, [hab[1]], na(p.dano, g)); } }
    expect(erros).toEqual([]);
    expect(Object.keys(REGRA).filter(a => !vistas.has(a))).toEqual([]); // cada regra foi usada por alguém
  }, 30000);

  it('toda habilidade cujo texto fala de dano recebido está na conta ou na lista das que ficam de fora', () => {
    const fora = Object.values(FORA).flat();
    const fala = /(damage|power|attack)[^.]*(against|to|on) this Pokemon|this Pokemon (is immune to|receives|takes|can only be damaged)|power of [^.]*by any|by any Pokemon|weaknesses|prevents damaging|damage taken/i;
    const sem = HABILIDADES.filter(a => fala.test(`${a.t.at(-1)[1]} ${COMPLETOS.habilidades[a.n]?.at(-1)[1] || ''}`)).map(a => a.n).filter(n => !REGRA[n] && !fora.includes(n));
    expect(sem).toEqual([]);
    expect(HABILIDADES.map(a => a.n).filter(n => abilityChangesDefense(n)).sort()).toEqual(Object.keys(REGRA).sort());
  });

  it('Mega Rayquaza: Delta Stream tira as fraquezas do tipo Flying', () => {
    const d = danoRecebido(['dragon', 'flying'], ['Delta Stream'], 6);
    expect(Object.fromEntries(d[''])).toMatchObject({ 4: ['ice'], 2: ['rock', 'dragon', 'fairy'] });
    const com = d['Delta Stream'];
    expect(conta(com, 'ice')).toBe(2);
    expect(conta(com, 'rock')).toBe(1);
    expect(conta(com, 'electric')).toBe(0.5);
    expect(conta(com, 'ground')).toBe(0);
  });

  it('no save de geração 3 e 4, Lightning Rod e Storm Drain ainda não dão imunidade', () => {
    const T = { types: TIPOS.tipos, typechart: na(TIPOS.tabelas, 4) };
    for (const [gen, tem] of [[3, false], [4, false], [5, true], [undefined, true]]) expect('Storm Drain' in danoPorHabilidade(['ground'], ['Storm Drain'], { ...T, gen })).toBe(tem);
  });

  it('o multiplicador quebrado aparece com até duas casas', () => {
    expect([4 / 3, 2 / 3, 0.75, 1.5, 0.25].map(muLabel)).toEqual(['1,33×', '0,67×', '0,75×', '1,5×', '¼×']);
  });
});
