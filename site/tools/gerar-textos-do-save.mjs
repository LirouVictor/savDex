// Refaz src/data/textos/: as descrições de golpes e habilidades que a Dex do save mostra fora do Quetzal, em cada idioma.
// São os textos da Dex geral, sem baixar nada. Quem monta é textosDoSave (src/dados/dex.js), que o Node não lê direto: o
// Vite cuida das peças em JSX e dos JSON.

import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const RAIZ = new URL('../../', import.meta.url), SAIDA = new URL('src/data/textos/', RAIZ);
const vite = await createServer({ root: fileURLToPath(RAIZ), configFile: false, appType: 'custom', logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true }, oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } } });
try {
  const { textosDoSave } = await vite.ssrLoadModule('/site/src/dados/dex.js'), { usarIdioma } = await vite.ssrLoadModule('/site/src/idioma.js');
  await mkdir(SAIDA, { recursive: true });
  for (const lang of ['pt', 'en', 'es']) {
    usarIdioma({ lang });
    for (const [g, x] of Object.entries(textosDoSave())) {
      const linhas = Object.entries(x).map(([k, v]) => `${JSON.stringify(k)}: {\n${Object.entries(v).map(([n, s]) => `${JSON.stringify(n)}: ${JSON.stringify(s)}`).join(',\n')}\n}`);
      await writeFile(new URL(`${lang}-${g}.json`, SAIDA), `{\n${linhas.join(',\n')}\n}\n`);
      console.log(`${lang}, geração ${g}: ${Object.keys(x.golpes).length} golpes, ${Object.keys(x.habilidades).length} habilidades`);
    }
  }
} finally { await vite.close(); }
