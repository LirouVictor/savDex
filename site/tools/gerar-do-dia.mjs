// Lista do Pokémon do dia (src/data/do-dia.json), a partir de site/src/nacional/especies.json: npm run do-dia
//
// Entra uma linha por Pokémon, sem as outras formas. A tela inicial é leve e não carrega a Dex, por isso a lista só tem
// o que o cartão mostra: [sprite, nome, tipos].

import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const especies = JSON.parse(readFileSync(new URL('../src/nacional/especies.json', import.meta.url)));
// O embaralhado sai do nome, e não de um sorteio: rodar de novo dá a mesma ordem, e Pokémon novo não mexe na dos outros
const ordem = nome => createHash('sha256').update(nome).digest('hex');
const lista = especies.filter(e => !e.f)
  .sort((a, b) => (ordem(a.n) < ordem(b.n) ? -1 : 1))
  .map(e => [e.sp, e.n, e.v.at(-1)[1][0].join(' ')]);
writeFileSync(new URL('../../src/data/do-dia.json', import.meta.url), `[\n${lista.map(x => JSON.stringify(x)).join(',\n')}\n]\n`);
console.log(`${lista.length} Pokémon`);
