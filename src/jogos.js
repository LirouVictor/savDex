// Os jogos que o savDex abre, como aparecem na busca da tela inicial (src/pecas/ListaDeJogos.jsx). Jogo novo entra aqui.

import { t } from './i18n.js';

/** `nota` = base do hack e versão em que foi conferido; `outros` = como mais a pessoa pode escrever o nome. Hacks primeiro. */
export const JOGOS = [
  { nome: 'Quetzal', console: 'GBA', nota: () => t('Hack de Emerald, testado na Alpha 9 PT-BR e inglês') },
  { nome: 'Unbound', console: 'GBA', nota: () => t('Hack de FireRed, da versão 2.1 em diante') },
  { nome: 'SoulGold', console: 'GBA', nota: () => t('Hack de Emerald, conferido no próprio jogo') },
  { nome: 'Emerald Imperium', console: 'GBA', nota: () => t('Hack de Emerald, conferido na versão {v}', { v: '1.3.1' }) },
  { nome: 'Journey', console: 'GBA', nota: () => t('Hack de FireRed, conferido na versão {v}', { v: '1.0.5' }) },
  { nome: 'Heart and Soul', console: 'GBA', outros: 'hns', nota: () => t('Hack de Emerald, conferido na versão {v}', { v: '2.0.6' }) },
  { nome: 'Generation 3 Evolved', console: 'GBA', outros: 'gen3 gen iii', nota: () => t('Hack de FireRed, conferido na versão {v}', { v: '1.1.7' }) },
  { nome: 'Super Emerald', console: 'GBA', outros: 'esmeralda', nota: () => t('Hack de Emerald, conferido na versão {v}', { v: '1.9.13' }) },
  { nome: 'Emerald', console: 'GBA', outros: 'esmeralda' },
  { nome: 'FireRed / LeafGreen', console: 'GBA', outros: 'frlg' },
  { nome: 'Ruby / Sapphire', console: 'GBA', outros: 'rubi safira zafiro' },
  { nome: 'Diamond / Pearl', console: 'DS', outros: 'diamante perola perla' },
  { nome: 'Platinum', console: 'DS', outros: 'platina platino' },
  { nome: 'HeartGold / SoulSilver', console: 'DS', outros: 'hgss' },
  { nome: 'Black / White', console: 'DS', outros: 'bw negro blanco' },
  { nome: 'Black 2 / White 2', console: 'DS', outros: 'b2w2 negro blanco' },
];

export const notaDe = j => (j.nota ? j.nota() : t('Jogo oficial'));

const limpo = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
// "Pokémon Emerald version" é o Emerald; sozinha, uma destas palavras ainda não diz nada
const SOBRA = /\b(pokemon|version|versao|game|jogo|juego|the)\b/g;

/** Os jogos que combinam com o texto, no nome (com ou sem espaço: "heart gold") ou na nota. */
export function acharJogos(texto) {
  const q = limpo(limpo(texto).replace(SOBRA, ' '));
  if (!q) return JOGOS;
  const junto = q.replaceAll(' ', ''), palavras = q.split(' ');
  // Quem tem o texto no nome vem antes de quem só o tem na nota: "emerald" é primeiro o Emerald, e depois os hacks dele
  const nota = j => {
    const nome = limpo(j.nome), nomes = ` ${nome} ${j.outros || ''}`;
    if (nome === q) return 0;
    if (palavras.every(p => nomes.includes(` ${p}`)) || (junto.length > 2 && nomes.replaceAll(' ', '').includes(junto))) return 1;
    const tudo = `${nomes} ${limpo(`${notaDe(j)} ${j.console}`)}`;
    return palavras.every(p => tudo.includes(` ${p}`)) ? 2 : 3;
  };
  return JOGOS.map(j => [nota(j), j]).filter(([n]) => n < 3).sort((a, b) => a[0] - b[0]).map(([, j]) => j);
}
