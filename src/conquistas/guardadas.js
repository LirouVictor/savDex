// Os troféus ganhos, só neste aparelho e por save: gastar o dinheiro ou soltar um Pokémon não tira nenhum.

const CHAVE = 'conquistas';

const ler = () => { try { const x = JSON.parse(localStorage.getItem(CHAVE)); return x && typeof x === 'object' ? x : {}; } catch { return {}; } };

export const trofeusGuardados = save => ler()[save] || {};

export function guardarTrofeus(save, todas) {
  const tudo = ler(), novo = Object.fromEntries(todas.filter(c => c.ganhas).map(c => [c.id, c.ganhas]));
  if (JSON.stringify(tudo[save] || {}) === JSON.stringify({ ...tudo[save], ...novo })) return;
  try { localStorage.setItem(CHAVE, JSON.stringify({ ...tudo, [save]: { ...tudo[save], ...novo } })); } catch { /* sem armazenamento: vale só o que está no save */ }
}
