import { readFileSync } from 'node:fs';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { setLang } from '../src/i18n.js';
import BASE from '../src/data/tables.js';
import { moveText, abilityText, normName } from '../src/ui/tips.js';
import abilityTexts from '../src/data/ability-text.json';
import abilityPt from '../src/data/ability-text-pt.json';
import moveTexts from '../src/data/move-text.json';
import movePt from '../src/data/move-text-pt.json';
import species from '../src/data/species.json';
import nds from '../src/data/nds.json';
import unbound from '../src/data/unbound.json';
import quetzal from '../src/data/quetzal.json';
import soulgold from '../src/data/soulgold.json';
import { textosDoSave } from '../site/src/dados/dex.js';
import { usarIdioma } from '../site/src/idioma.js';

const ctx = game => ({ game, T: BASE });

describe('Descrições de golpes e habilidades (interface em inglês)', () => {
  beforeAll(() => setLang('en'));
  afterAll(() => setLang('pt'));
  it('habilidades do expansion para os hacks, pelo nome', async () => {
    expect((await abilityText('Lightning Rod', ctx('quetzal'))).text).toMatch(/Electr/);
    expect((await abilityText('Stench', ctx('quetzal'))).text).toMatch(/flinch/i);
    expect((await abilityText('Inexistente', ctx('quetzal'))).text).toBeNull();
  });

  it('jogos oficiais: o texto do Showdown na geração do jogo', async () => {
    const g3 = await abilityText('Lightning Rod', ctx('emerald')), g5 = await abilityText('Lightning Rod', ctx('b2w2'));
    expect(g3.text).not.toMatch(/immun/);
    expect(g5.text).toMatch(/immun/);
    expect([g3.note, g5.note]).toEqual([null, null]);
    // Golpe de geração mais nova: o texto da 9
    expect((await moveText(500, ctx('emerald'))).text).toBeTruthy();
  });

  it('Unbound e SoulGold avisam que o jogo pode ter mudado o efeito', async () => {
    expect((await abilityText('Drizzle', ctx('unbound'))).note).toMatch(/Showdown/);
    expect((await moveText(33, ctx('soulgold'))).note).toMatch(/Showdown/);
    expect((await moveText(33, ctx('quetzal'))).note).toBeNull();
  });

  it('todas as habilidades da Dex Nacional, do DS e do Unbound têm descrição', () => {
    const miss = names => [...new Set(names.filter(n => n && !abilityTexts[normName(n)]))];
    expect(miss(species.abilityNames)).toEqual([]);
    expect(miss(Object.values(nds.abilities).flat().filter(x => typeof x === 'string'))).toEqual([]);
    expect(miss(unbound.abilities.filter(x => typeof x === 'string'))).toEqual(['Portal Power']);
  });
});

describe('Descrições em português', () => {
  it('golpes e habilidades com o texto em português; os nomes continuam em inglês', async () => {
    const burn = await moveText(645, ctx('quetzal')); // Burn Up
    expect(burn.text).toMatch(/perde o tipo Fogo/);
    expect(burn.note).toBeNull();
    expect((await abilityText('Drizzle', ctx('quetzal'))).text).toMatch(/Chuva/);
    expect((await abilityText('Levitate', ctx('quetzal'))).text).toMatch(/Spikes/);
  });

  it('fora do Quetzal, vale a tradução do Showdown, com a geração do jogo', async () => {
    const poder = async (id, game) => (await moveText(id, ctx(game))).text;
    const terreno = BASE.moves.findIndex(m => m?.[0] === 'Electric Terrain');
    expect(await poder(terreno, 'unbound')).toMatch(/1[.,]3/);
    expect((await moveText(terreno, ctx('unbound'))).note).toMatch(/Showdown/);
    expect((await abilityText('Lightning Rod', ctx('emerald'))).text).not.toMatch(/imun/);
    expect((await abilityText('Lightning Rod', ctx('bw'))).text).toMatch(/imun/);
    // O 848 do Quetzal (Nihil Light) não é o 848 do app
    expect((await moveText(848, ctx('emerald'))).text).not.toBe(movePt[848]);
  });

  it('nenhum jogo além do Quetzal usa o texto dele, a não ser no que o Showdown não descreve', async () => {
    const nomes = l => l.filter(x => typeof x === 'string'), T = BASE;
    const casos = {
      emerald: species.abilityNames, pt: nomes(Object.values(nds.abilities).flat()), b2w2: nomes(Object.values(nds.abilities).flat()), unbound: nomes(unbound.abilities), 
      soulgold: nomes(soulgold.abilities).filter(n => abilityTexts[normName(n)]) }; // as próprias dele não têm texto em lugar nenhum
    // No Showdown, As One e Embody Aspect são uma habilidade para cada forma, com o nome dela junto
    const DUAS = ['As One', 'Embody Aspect'];
    for (const lang of ['pt', 'en', 'es']) {
      setLang(lang);
      const [hab, gol] = lang === 'pt' ? [abilityPt, movePt] : [abilityTexts, moveTexts];
      const sem = {};
      for (const [game, l] of Object.entries(casos)) {
        const ruins = [];
        for (const n of new Set(l.filter(Boolean))) { const r = await abilityText(n, { game, T }); if (!r.text || r.text === hab[normName(n)]) ruins.push(n); }
        for (let id = 1; id < T.moves.length; id++) if (T.moves[id]) { const r = await moveText(id, { game, T }); if (!r.text || r.text === gol[id]) ruins.push(T.moves[id][0]); }
        sem[game] = ruins;
      }
      setLang('pt');
      expect(sem).toEqual({ emerald: ['As One'], pt: DUAS, b2w2: DUAS, unbound: ['Portal Power', 'As One'], soulgold: DUAS });
    }
  });

  it('as tabelas de src/data/textos/ são as da Dex geral de hoje (npm run textos)', () => {
    for (const lang of ['pt', 'en', 'es']) {
      usarIdioma({ lang });
      for (const [g, x] of Object.entries(textosDoSave())) expect(x, `${lang}-${g}`).toEqual(JSON.parse(readFileSync(new URL(`../src/data/textos/${lang}-${g}.json`, import.meta.url), 'utf8')));
    }
    setLang('pt');
  });

  it('Quetzal em espanhol: o texto do Showdown, com aviso', async () => {
    setLang('es');
    const golpe = await moveText(645, ctx('quetzal')), hab = await abilityText('Drizzle', ctx('quetzal'));
    setLang('pt');
    expect([golpe.text, hab.text].join(' ')).toMatch(/el usuario.*llover/);
    expect([golpe.note, hab.note].every(n => /Showdown/.test(n))).toBe(true);
  });

  it('o golpe próprio do Quetzal (848, Nihil Light) só tem texto em português, e não pega o de outro golpe', async () => {
    const daHack = { game: 'quetzal', T: { ...BASE, quetzal } }, textos = [];
    for (const lang of ['pt', 'en', 'es']) { setLang(lang); textos.push((await moveText(848, daHack)).text); }
    setLang('pt');
    expect(textos).toEqual([movePt[848], null, null]);
  });

  it('todas as habilidades da Dex Nacional têm texto em português', () => {
    const miss = [...new Set(species.abilityNames.filter(n => n && !abilityPt[normName(n)]))];
    expect(miss).toEqual([]);
    expect(movePt.slice(1).every(Boolean)).toBe(true);
  });
});
