// Um ou dois tipos juntos, com a tabela de cada geração. Vai para o aparelho, na tela de Tipos.

import TIPOS from '../nacional/tipos.json';
import { danoRecebido } from './dano.js';
import { na } from '../geracoes.js';

const emGrupos = l => {
  const m = new Map();
  for (const [t, x] of l) if (x !== 1) m.set(x, [...(m.get(x) || []), t]);
  return [...m].sort((a, b) => b[0] - a[0]);
};
/** Dano que quem tem os tipos recebe: [[vezes, [tipos de ataque]], …]. */
export const defendendo = (tipos, g) => danoRecebido(tipos, null, g)[''];
/** Dano que causa usando o melhor dos tipos contra cada alvo de um tipo só: [[vezes, [tipos do alvo]], …]. */
export function atacando(tipos, g) {
  const t = na(TIPOS.tabelas, g), i = tipos.map(x => TIPOS.tipos.indexOf(x));
  return emGrupos(TIPOS.tipos.map((n, alvo) => [n, Math.max(...i.map(a => t[a][alvo] ?? -1))]).filter(([, x]) => x >= 0));
}
