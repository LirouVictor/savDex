// Depois da geração: o service worker (dist/sw.js) e as regras de segurança do _headers.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

import { COM_TEXTO } from './src/chave.js';

const TEMPLATE = new URL('../src/sw-template.js', import.meta.url);
const sha = (texto, forma) => createHash('sha256').update(texto).digest(forma);

// A Dex geral em cada idioma
const RAIZES = ['dex/', 'dex/en/', 'dex/es/'];

/** O que o app do save precisa para abrir: a entrada, src/app.js e o que os dois importam direto. */
function essencial(pacotes) {
  const nomes = new Set();
  const somar = nome => {
    const c = pacotes[nome];
    if (!c || nomes.has(nome)) return;
    nomes.add(nome);
    c.importa.forEach(somar);
  };
  const raizes = Object.entries(pacotes).filter(([, c]) => c.modulos.some(m => /\/src\/(main|app)\.js$/.test(m)));
  if (raizes.length < 2) throw new Error('não achei a entrada e o app do save na geração');
  raizes.forEach(([nome]) => somar(nome));
  return nomes;
}

/**
 * Na instalação, o service worker guarda só o essencial para abrir o app (página, entrada, app e o que eles importam
 * direto, CSS, fontes, ícones, manifest); tabelas e pacotes carregados sob demanda (jogos, IA, outros idiomas, a Dex geral…) são
 * guardados na primeira vez que forem usados. Leveza: quem só abre saves do Quetzal nunca baixa as tabelas de DS.
 */
function serviceWorker(dist, pacotes) {
  const base = essencial(pacotes);
  // A página que diz que não há internet precisa do script do cabeçalho
  const avisos = RAIZES.map(r => `${r}sem-internet/`);
  for (const p of avisos) for (const [f] of readFileSync(`${dist}${p}index.html`, 'utf8').matchAll(/assets\/[\w.-]+\.js/g)) if (!f.includes('nomes-es')) { base.add(f); pacotes[f]?.importa.forEach(i => base.add(i)); }
  const arquivos = readdirSync(dist, { recursive: true, withFileTypes: true }).filter(e => e.isFile())
    .map(e => `${e.parentPath}/${e.name}`.replaceAll('//', '/').slice(dist.length));
  // .woff só é usado em navegadores muito antigos
  // Os sprites (public/sprites) são guardados um a um, quando aparecem
  const fora = arquivos.filter(f => !f.startsWith('dex/') && !f.startsWith('sprites/') && !/\.(html|woff|map)$/.test(f) && f !== '_headers' && f !== 'sw.js');
  // O que não é JS é pequeno e entra sempre; as imagens do pacote (mapas das regiões do Quetzal) e a fonte do estilo
  // Arredondado, só quando forem usadas
  const ja = f => (f.endsWith('.js') ? base.has(f) : !(f.startsWith('assets/') && (f.endsWith('.png') || /fredoka/.test(f))));
  const lista = ['./', ...avisos.map(p => `./${p}`), ...fora.filter(ja).sort().map(f => './' + f)], depois = fora.filter(f => !ja(f)).sort().map(f => './' + f);
  // Os nomes em assets/ mudam com o conteúdo; a página e o que vem de public/, não
  const versao = sha([...lista, ...depois].join('\n') + ['index.html', ...avisos.map(p => `${p}index.html`), ...fora.filter(f => !f.startsWith('assets/'))].map(f => sha(readFileSync(dist + f), 'hex')).join(''), 'hex').slice(0, 12);
  writeFileSync(`${dist}sw.js`, readFileSync(TEMPLATE, 'utf8').replace('__VERSION__', versao)
    .replace('__PRECACHE__', () => JSON.stringify(lista)).replace('__LAZY__', () => JSON.stringify(depois)));
  return `service worker: ${lista.length} arquivos na instalação, ${depois.length} sob demanda`;
}

// Média medida nos 2.351 sprites e ícones em 2026-12, em bytes
const PESO_DA_IMAGEM = 875;

/**
 * O offline.json de cada idioma (dist/dex/, dist/dex/en/…): o que "Guardar a Dex" baixa, com a marca do conteúdo de cada arquivo. São as listas, os dados de
 * todas as páginas em pacotes e a página avulsa que os desenha; as milhares de páginas prontas ficam de fora.
 */
function dexInteira(dist, pacotes, raiz) {
  // Sem isto o aparelho descobre os códigos da página avulsa um de cada vez, e ela demora mais a aparecer
  const avulsa = `${dist}${raiz}avulsa/index.html`, html = readFileSync(avulsa, 'utf8'), precisa = new Set();
  const juntar = f => { if (precisa.has(f)) return; precisa.add(f); (pacotes[f]?.importa || []).forEach(juntar); };
  for (const [, f] of html.matchAll(/(?:component|renderer)-url="\/(assets\/[\w.-]+\.js)"/g)) juntar(f);
  if (precisa.size < 3) throw new Error('não achei os códigos da página avulsa');
  writeFileSync(avulsa, html.replace('</head>', () => `${[...precisa].map(f => `<link rel="modulepreload" href="/${f}">`).join('')}</head>`));

  const paginas = readdirSync(dist + raiz, { withFileTypes: true }).filter(e => e.isDirectory() && !RAIZES.includes(`${raiz}${e.name}/`) && existsSync(`${dist}${raiz}${e.name}/index.html`)).map(e => `${raiz}${e.name}/`).concat(raiz);
  // Os guias são poucas páginas, e a avulsa não os desenha: elas vão prontas
  for (const guia of ['estrategias', 'funcoes']) paginas.push(...readdirSync(`${dist}${raiz}${guia}`, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => `${raiz}${guia}/${e.name}/`));
  // As listas sem frases são as mesmas em todos os idiomas
  const listas = readdirSync(`${dist}dex/dados`).map(f => `${COM_TEXTO.test(f) ? raiz : 'dex/'}dados/${f}`);
  const nomes = new Set([...paginas, ...listas]);
  const somar = f => { if (nomes.has(f)) return; nomes.add(f); (pacotes[f]?.importa || []).forEach(somar); };
  for (const p of paginas) for (const [f] of readFileSync(`${dist}${p}index.html`, 'utf8').matchAll(/assets\/[\w.-]+\.(js|css)/g)) somar(f);
  for (const f of readdirSync(`${dist}assets`)) if (/\.woff2$/.test(f)) nomes.add(`assets/${f}`);
  let bytes = JSON.parse(readFileSync(`${dist}dex/dados/imagens.json`, 'utf8')).length * PESO_DA_IMAGEM;
  const arquivos = {};
  for (const f of [...nomes].sort()) {
    const b = readFileSync(dist + (f.endsWith('/') ? `${f}index.html` : f));
    bytes += gzipSync(b).length;
    arquivos[`/${f}`] = sha(b, 'hex').slice(0, 10);
  }
  const mb = Math.round(bytes / 1e5) / 10;
  writeFileSync(`${dist}${raiz}offline.json`, JSON.stringify({ v: sha(JSON.stringify(arquivos), 'hex').slice(0, 12), mb, arquivos }));
  return `Dex sem internet (/${raiz}): ${nomes.size} arquivos, ${mb} MB`;
}

/** A regra de segurança (CSP) precisa do hash de cada script embutido nas páginas; sem ele o navegador os bloqueia. */
function seguranca(dist) {
  const dex = new Set(), inicio = new Set();
  let paginas = 0;
  for (const f of readdirSync(dist, { recursive: true })) {
    if (!f.endsWith('.html')) continue;
    paginas++;
    for (const [, attrs, codigo] of readFileSync(dist + f, 'utf8').matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
      if (/\bsrc=/.test(attrs) || !codigo) continue;
      (f === 'index.html' ? inicio : dex).add(`'sha256-${sha(codigo, 'base64')}'`);
    }
  }
  const headers = readFileSync(`${dist}_headers`, 'utf8').trimEnd().replace("'sha256-__HASHES__'", [...inicio].join(' '));
  const regra = /Content-Security-Policy: (.*)/.exec(headers)[1].replace(/script-src [^;]*/, `script-src 'self' ${[...dex].join(' ')} https://static.cloudflareinsights.com`);
  if (regra.length > 1900) throw new Error('A regra passou do tamanho que o Cloudflare aceita por linha');
  writeFileSync(`${dist}_headers`, `${headers}\n\n# Dex geral\n/dex/*\n  ! Content-Security-Policy\n  Content-Security-Policy: ${regra}\n`);
  return `${paginas} páginas, ${inicio.size + dex.size} scripts embutidos na regra de segurança`;
}

export default function publicar() {
  const pacotes = {};
  // Quem importa quem, que só o Vite sabe
  const anotar = {
    name: 'savdex-pacotes',
    apply: 'build',
    generateBundle(_, bundle) {
      if (this.environment && this.environment.name !== 'client') return;
      for (const c of Object.values(bundle)) if (c.type === 'chunk') pacotes[c.fileName] = { importa: c.imports || [], modulos: Object.keys(c.modules || {}) };
    },
  };
  return {
    name: 'savdex-publicar',
    hooks: {
      'astro:config:setup': ({ updateConfig }) => updateConfig({ vite: { plugins: [anotar] } }),
      'astro:build:done': ({ dir, logger }) => {
        const dist = fileURLToPath(dir);
        logger.info(seguranca(dist));
        for (const r of RAIZES) logger.info(dexInteira(dist, pacotes, r));
        logger.info(serviceWorker(dist, pacotes));
      },
    },
  };
}
