#!/usr/bin/env node
// Gera as descrições das habilidades em inglês do pokeemerald-expansion (master), src/data/abilities.h: a que o jogo mostra
// no resumo. É a engine do Quetzal; nos outros jogos vale o Pokémon Showdown (site/tools/gerar-textos-do-save.mjs), e esta
// entra só no que ele não descreve.
//
// Saída (versionada; carregada só quando o jogador toca numa habilidade):
//   - src/data/ability-text.json: { nome normalizado: descrição }
//
// Uso: npm run texts   (precisa de rede)

import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'src/data');
const EXP = 'https://raw.githubusercontent.com/rh-hideout/pokeemerald-expansion/master';

async function get(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`${r.status} ${url}`);
      return await r.text();
    } catch (e) {
      if (attempt >= 4) throw e;
      await new Promise(res => setTimeout(res, 1000 * 2 ** attempt));
    }
  }
}

export const normName = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');

// Texto do jogo numa linha: quebras viram espaço; "POKéMON" da Gen 3 vira "Pokémon"
const clean = s => s.replace(/[\n\f­]+/g, ' ').replace(/\s+/g, ' ').replace(/POKéMON/g, 'Pokémon').replace(/POKé/g, 'Poké').trim();

/** As descrições do abilities.h: o texto de `.description`, só o primeiro ramo dos `#if` (o padrão da engine). */
function parseAbilities(src) {
  const out = new Map();
  const re = /\[ABILITY_([A-Z0-9_]+)\]\s*=\s*\{([\s\S]*?)\n\s{4}\},/g;
  let m;
  while ((m = re.exec(src))) {
    const body = m[2];
    const name = (body.match(/\.name\s*=\s*_\("([^"]*)"\)/) || [])[1];
    const at = body.indexOf('.description');
    if (!name || at < 0) continue;
    let desc = body.slice(at).split(/\n\s*\.(?!description)[a-zA-Z]+\s*=/)[0];
    desc = desc.replace(/#else[\s\S]*?#endif/g, '').replace(/#\w+.*$/gm, '');
    const text = [...desc.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map(x => x[1]).join('').replace(/\\n/g, ' ');
    if (text) out.set(m[1], { name, text: clean(text) });
  }
  return out;
}

const abH = await get(`${EXP}/src/data/abilities.h`);

const abilityText = {};
for (const [constant, { name, text }] of parseAbilities(abH)) {
  if (name === '-------' || text === 'No special ability.') continue;
  abilityText[normName(name)] = text;
  // Pelo nome da constante também (nomes curtos nas ROMs: o Unbound escreve "Neutralize Gas")
  abilityText[normName(constant)] ??= text;
}
if (Object.keys(abilityText).length < 300 || !/flinch/i.test(abilityText.stench || '')) throw new Error('abilities.h não bateu');

await writeFile(path.join(OUT, 'ability-text.json'), JSON.stringify(abilityText) + '\n');
console.log(`ability-text.json: ${Object.keys(abilityText).length} nomes`);
