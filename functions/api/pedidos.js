// Recebe os pedidos de jogos da aba "Seu save funciona?" (Cloudflare Pages Functions) e guarda no banco D1 ligado como PEDIDOS.
// Só aceita os campos abaixo: save e ROM nunca chegam aqui. Tabelas e consultas: docs/PEDIDOS.md.

import { chaveDoJogo } from '../../src/pedido/arquivo.js';

const MAX_CORPO = 2000, POR_PESSOA = 10, POR_DIA = 2000;

const resposta = (status, erro) => new Response(JSON.stringify(erro ? { erro } : { ok: true }), {
  status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' },
});

const texto = (v, max) => (typeof v === 'string' ? v.replace(/\p{C}/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, max) : '');
const seFor = (v, forma) => (typeof v === 'string' && forma.test(v) ? v : null);
function pagina(v) {
  try { const u = new URL(texto(v, 200)); return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null; } catch { return null; }
}

/** Só os campos conhecidos, no formato esperado; nulo se faltar o nome do jogo ou o arquivo testado. */
export function limpar(p) {
  if (!p || typeof p !== 'object') return null;
  const jogo = texto(p.jogo, 60), chave = chaveDoJogo(jogo);
  if (chave.length < 2) return null;
  // A tela só deixa pedir depois de testar um arquivo; sem o tamanho dele, o pedido não veio dela
  if (!Number.isSafeInteger(p.tamanho) || p.tamanho <= 0) return null;
  return {
    jogo, chave, versao: texto(p.versao, 30) || null, pagina: pagina(p.pagina),
    console: seFor(p.console, /^(GBA|DS|GB|GBC)$/), tamanho: p.tamanho,
    codigo: seFor(p.codigo, /^[A-Z0-9]{4} \(rev \d{1,3}\)$/), base: seFor(p.base, /^[A-Za-z0-9 ]{2,20}$/),
    titulo: texto(p.titulo, 16) || null, sha1: seFor(p.sha1, /^[0-9a-f]{40}$/), idioma: seFor(p.idioma, /^(pt|en|es)$/),
  };
}

/**
 * Uma marca de quem pediu que só vale no dia: o IP misturado a um segredo sorteado, apagado no dia seguinte. Depois disso não
 * há como voltar da marca ao IP. No IPv6, a rede (os 4 primeiros grupos), porque um aparelho troca o resto sozinho.
 */
async function marca(db, ip, dia) {
  await db.batch([
    db.prepare('DELETE FROM sal WHERE dia < ?').bind(dia),
    db.prepare('INSERT OR IGNORE INTO sal (dia, sal) VALUES (?, ?)').bind(dia, crypto.randomUUID()),
  ]);
  const { sal } = await db.prepare('SELECT sal FROM sal WHERE dia = ?').bind(dia).first();
  const rede = ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip;
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${sal} ${rede}`));
  return [...new Uint8Array(h).subarray(0, 12)].map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function onRequestPost({ request, env }) {
  if (!env.PEDIDOS) return resposta(503, 'desligado');
  // O navegador põe a origem sozinho; quem não a manda, ou manda outra, não é a página
  if (request.headers.get('origin') !== new URL(request.url).origin) return resposta(403, 'origem');
  const corpo = await request.text();
  if (corpo.length > MAX_CORPO) return resposta(413, 'grande');
  let p;
  try { p = JSON.parse(corpo); } catch { return resposta(400, 'formato'); }
  // Campo escondido na tela: só robô preenche. A resposta é a mesma, para ele não insistir
  if (p?.site) return resposta(200);
  const x = limpar(p);
  if (!x) return resposta(400, 'jogo');
  try {
    const db = env.PEDIDOS, dia = new Date().toISOString().slice(0, 10);
    const quem = await marca(db, request.headers.get('cf-connecting-ip') || '', dia);
    const n = await db.prepare('SELECT count(*) AS total, coalesce(sum(quem = ?), 0) AS meus FROM pedidos WHERE dia = ?').bind(quem, dia).first();
    if (n.meus >= POR_PESSOA || n.total >= POR_DIA) return resposta(429, 'muitos');
    // O mesmo jogo pedido de novo no mesmo dia pela mesma rede não conta duas vezes (índice único)
    await db.prepare('INSERT OR IGNORE INTO pedidos (dia, quem, chave, jogo, versao, pagina, console, tamanho, codigo, base, titulo, sha1, idioma) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)')
      .bind(dia, quem, x.chave, x.jogo, x.versao, x.pagina, x.console, x.tamanho, x.codigo, x.base, x.titulo, x.sha1, x.idioma).run();
    return resposta(200);
  } catch (e) {
    console.error(e);
    return resposta(500, 'banco');
  }
}
