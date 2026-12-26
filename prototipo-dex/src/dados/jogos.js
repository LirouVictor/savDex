// Os jogos da Dex, cada um com as tabelas que o app já usa (src/data/) e a lista de espécies dele. Só roda na geração das
// páginas: nada daqui vai para o aparelho.

import BASE from '../../../src/data/tables.js';
import G3 from '../../../src/data/gen3.json';
import NDS from '../../../src/data/nds.json';
import Q from '../../../src/data/quetzal.json';
import U from '../../../src/data/unbound.json';
import SG from '../../../src/data/soulgold.json';
import qLearn from '../../../src/data/quetzal-learn.json';
import qTeach from '../../../src/data/quetzal-teach.json';
import uLearn from '../../../src/data/unbound-learn.json';
import sLearn from '../../../src/data/soulgold-learn.json';
import sTeach from '../../../src/data/soulgold-teach.json';
import oficial from '../../../src/data/dex.json';
import { gen3Tables } from '../../../src/parser/gen3.js';
import { ndsTables } from '../../../src/parser/nds.js';
import { quetzalLearnDex, unboundLearnDex, soulgoldLearnDex } from '../../../src/ui/dex.js';
import { pokedexEntries } from '../../../src/pokedex/entries.js';
import { learnersIndex, gameMoves } from '../../../src/movedex/view.js';
import { LISTA } from '../jogos.js';

const montar = {
  quetzal: () => ({ T: { ...BASE, quetzal: Q }, dex: quetzalLearnDex(qLearn, qTeach), itens: Q.items }),
  unbound: () => ({ T: { ...BASE, unbound: U }, dex: unboundLearnDex(uLearn, U), itens: U.items }),
  soulgold: () => ({ T: { ...BASE, soulgold: SG }, dex: soulgoldLearnDex(sLearn, SG, sTeach), itens: SG.items }),
  gen3: () => ({ T: gen3Tables(BASE, G3), dex: oficial, itens: G3.items }),
  gen4: () => ({ T: ndsTables(BASE, G3, NDS, 4), dex: oficial, itens: NDS.items[4] }),
  gen5: () => ({ T: ndsTables(BASE, G3, NDS, 5), dex: oficial, itens: NDS.items[5] }),
};

export const JOGOS = LISTA.map(j => {
  const { T, dex, itens } = montar[j.id]();
  const game = { id: j.texto, gen: j.gen };
  const especies = pokedexEntries(T, game);
  return { ...j, T, dex, itens, especies, golpes: gameMoves(T, game), aprende: learnersIndex(especies, dex) };
});
