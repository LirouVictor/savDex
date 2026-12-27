// Refaz src/nacional/textos-completos.json: o efeito por extenso de golpes, habilidades e itens, em inglês, por geração.
// Sai do @pkmn/dex (Pokémon Showdown) já instalado, sem baixar nada. Roda depois de gerar-dados.mjs, porque só entram os
// nomes que estão nas tabelas, e só o texto que diz mais que a frase curta que já está nelas.

import { readFile, writeFile } from 'node:fs/promises';
import { Dex } from '@pkmn/dex';

const PASTA = new URL('../src/nacional/', import.meta.url);
const GS = [1, 2, 3, 4, 5, 6, 7, 8, 9], D = Object.fromEntries(GS.map(g => [g, Dex.forGen(g)]));
const ler = async f => JSON.parse(await readFile(new URL(f, PASTA), 'utf8'));
// O mesmo sinal das frases curtas: "1.5×" em vez de "1.5x"
const limpar = s => s.replace(/^\(Gen \d\) /, '').replace(/(\d)x\b/g, '$1×').trim();

const out = {};
for (const [tipo, nome] of [['golpes', 'moves'], ['habilidades', 'abilities'], ['itens', 'items']]) {
  out[tipo] = {};
  for (const x of await ler(`${tipo}.json`)) {
    if (!x.t?.length || !D[9][nome].get(x.n).exists) continue;
    const l = [];
    for (const g of GS.filter(g => g >= x.t[0][0])) {
      const e = D[g][nome].get(x.n), texto = e.desc && limpar(e.desc);
      if (texto && texto !== l.at(-1)?.[1]) l.push([g, texto]);
    }
    const curta = g => limpar(x.t.filter(y => y[0] <= g).at(-1)[1]);
    if (l.some(([g, texto]) => texto !== curta(g))) out[tipo][x.n] = l;
  }
  if (Object.keys(out[tipo]).length < (tipo === 'itens' ? 10 : 100)) throw new Error(`${tipo}: poucos textos por extenso; o @pkmn/dex mudou?`);
}
await writeFile(new URL('textos-completos.json', PASTA), `{\n${Object.entries(out).map(([k, v]) => `${JSON.stringify(k)}: {\n${Object.entries(v).map(([n, l]) => `${JSON.stringify(n)}: ${JSON.stringify(l)}`).join(',\n')}\n}`).join(',\n')}\n}\n`);
console.log(Object.entries(out).map(([k, v]) => `${k}: ${Object.keys(v).length}`).join(', '));
