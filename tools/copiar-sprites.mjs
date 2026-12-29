// Copia para public/sprites/pokemon/ os sprites normais e brilhantes do PokeAPI/sprites que o app usa.
//   git clone --depth 1 --filter=blob:none --no-checkout https://github.com/PokeAPI/sprites <pasta>
//   git -C <pasta> sparse-checkout set --no-cone '/sprites/pokemon/*.png' '/sprites/pokemon/shiny/*.png' && git -C <pasta> checkout
//   npm run sprites -- <pasta>
// Só entram os nomes com número e os tipos do Arceus e do Silvally: o app não pede os outros, e cada arquivo conta no
// limite do Cloudflare Pages (docs/RESTRICOES.md).

import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const origem = process.argv[2];
if (!origem) throw new Error('Diga a pasta do PokeAPI/sprites: npm run sprites -- <pasta>');
const destino = fileURLToPath(new URL('../public/sprites/pokemon/', import.meta.url));
const USADO = /^(\d+|(493|773)-[a-z]+)\.png$/;
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47]);

const pastas = ['', 'shiny'].map(p => [p, readdirSync(join(origem, 'sprites/pokemon', p)).filter(f => USADO.test(f))]);
for (const [p, arquivos] of pastas) {
  if (arquivos.length < 1300) throw new Error(`Só ${arquivos.length} sprites em "${p}": a pasta veio incompleta`);
  for (const f of arquivos) if (!readFileSync(join(origem, 'sprites/pokemon', p, f)).subarray(0, 4).equals(PNG)) throw new Error(`${p}/${f} não é PNG`);
}
rmSync(destino, { recursive: true, force: true });
let bytes = 0;
for (const [p, arquivos] of pastas) {
  mkdirSync(join(destino, p), { recursive: true });
  for (const f of arquivos) { const de = join(origem, 'sprites/pokemon', p, f); copyFileSync(de, join(destino, p, f)); bytes += readFileSync(de).length; }
}
console.log(`${pastas.map(([p, a]) => `${a.length} ${p || 'normais'}`).join(', ')}: ${(bytes / 1e6).toFixed(1)} MB`);
