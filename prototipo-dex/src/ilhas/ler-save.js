// Leitura do save no aparelho, com o mesmo leitor do app (src/parser/). Só é baixado quando há um save para ler, e só
// com as tabelas do jogo dele.

import { loadSave, isQuetzal, isUnbound, isNds, isSoulGold } from '../../../src/parser/index.js';
import BASE from '../../../src/data/tables.js';
import { buildDemoSave } from '../../../src/demo/demo.js';
import { setLang } from '../../../src/i18n.js';

setLang('pt'); // o protótipo só tem português

export const saveDeExemplo = () => buildDemoSave(BASE);

export async function lerSave(bytes) {
  const [G3, U, N, Q, SG] = await Promise.all([
    import('../../../src/data/gen3.json'),
    isUnbound(bytes) ? import('../../../src/data/unbound.json') : null,
    isNds(bytes) ? import('../../../src/data/nds.json') : null,
    isQuetzal(bytes) ? import('../../../src/data/quetzal.json') : null,
    isSoulGold(bytes) ? import('../../../src/data/soulgold.json') : null,
  ].map(async p => (await p)?.default ?? null));
  const { data } = loadSave(bytes, BASE, G3, U, N, Q, SG);
  const todos = [...data.party, ...data.pc.boxes.flatMap(b => b.slots)].filter(m => !m.egg);
  const pegos = data.summary?.dex?.caught;
  return {
    treinador: data.trainer.name,
    gameId: data.game?.id ?? null,
    nomeJogo: data.game?.short ?? data.game?.name ?? '',
    pegos: pegos ? new Set(pegos) : null,
    mons: todos.map(m => ({
      id: m.speciesId, forma: m.species.form || null, nome: m.species.name, apelido: m.hasNickname ? m.nickname : null, nivel: m.level,
      natureza: m.nature?.name ?? null, habilidade: m.ability?.name ?? null, item: m.item?.name ?? null, golpes: m.moves.map(x => x.name),
      brilhante: !!m.shiny, sprite: m.species.spriteId || 0, icone: m.species.hasIcon ? 1 : 0,
      onde: m.location === 'party' ? `Equipe ${m.slot}` : `${m.where} · ${m.slot}`,
    })),
  };
}
