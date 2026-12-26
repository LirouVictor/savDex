// Depois da geração: acha os scripts embutidos nas páginas (os que o Astro põe para acordar as partes interativas) e
// escreve a regra de segurança de /dex/ no _headers do site, com o hash de cada um. Sem isso o navegador os bloqueia.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const hashes = new Set();
let paginas = 0;
for (const f of readdirSync(dist + 'dex', { recursive: true })) {
  if (!f.endsWith('.html')) continue;
  paginas++;
  for (const [, attrs, codigo] of readFileSync(`${dist}dex/${f}`, 'utf8').matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\bsrc=/.test(attrs) || !codigo) continue;
    hashes.add(`'sha256-${createHash('sha256').update(codigo).digest('base64')}'`);
  }
}
const arquivo = dist + '_headers';
const headers = readFileSync(arquivo, 'utf8').split('\n# Dex aberta')[0].trimEnd();
const regra = /Content-Security-Policy: (.*)/.exec(headers)[1].replace(/script-src [^;]*/, `script-src 'self' ${[...hashes].join(' ')} https://static.cloudflareinsights.com`);
if (regra.length > 1900) throw new Error('A regra passou do tamanho que o Cloudflare aceita por linha');
writeFileSync(arquivo, `${headers}\n\n# Dex aberta\n/dex/*\n  ! Content-Security-Policy\n  Content-Security-Policy: ${regra}\n\n/dex/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n`);
console.log(`${paginas} páginas, ${hashes.size} scripts embutidos na regra de segurança`);
