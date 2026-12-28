// Recebe "Relatar um bug" e "Sugerir um recurso" (Cloudflare Pages Functions) e guarda no banco D1 ligado como PEDIDOS.
// Só aceita os campos abaixo: o save nunca chega aqui. Tabela, limites e consultas: docs/PEDIDOS.md.

import { MAX, MINIMO } from '../../src/pedido/limites.js';
import { marca, receber, resposta, seFor, texto } from '../comum.js';

const MAX_CORPO = 4000, POR_PESSOA = 5, POR_DIA = 500;

/** Como texto(), mas guarda as quebras de linha de quem escreveu. */
const paragrafos = (v, max) => (typeof v === 'string' ? v.split(/\r?\n/).map(l => texto(l, max)).join('\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, max) : '');

/** Só os campos conhecidos, no tamanho certo; nulo se faltar o tipo ou o texto. */
export function limpar(p) {
  if (!p || typeof p !== 'object') return null;
  const tipo = seFor(p.tipo, /^(bug|ideia)$/), escrito = paragrafos(p.texto, MAX.texto), bug = tipo === 'bug';
  if (!tipo || escrito.length < MINIMO) return null;
  return {
    tipo, texto: escrito, jogo: texto(p.jogo, MAX.jogo) || null, idioma: seFor(p.idioma, /^(pt|en|es)$/),
    repetir: (bug && paragrafos(p.repetir, MAX.repetir)) || null,
    lugar: bug ? seFor(p.lugar, /^(save|#dex(-[a-z]{1,20})?|\/dex\/[a-z0-9/-]{0,80})$/) : null,
    navegador: (bug && texto(p.navegador, 40)) || null, tela: (bug && texto(p.tela, 40)) || null,
  };
}

export async function onRequestPost(ctx) {
  const { p, r } = await receber(ctx, MAX_CORPO);
  if (r) return r;
  const x = limpar(p);
  if (!x) return resposta(400, 'curto');
  try {
    const db = ctx.env.PEDIDOS, dia = new Date().toISOString().slice(0, 10);
    const quem = await marca(db, ctx.request.headers.get('cf-connecting-ip') || '', dia, 'recado ');
    // Conta só esta tabela: mensagem demais aqui não trava os pedidos de jogos, e vice-versa
    const n = await db.prepare('SELECT count(*) AS total, coalesce(sum(quem = ?), 0) AS meus FROM recados WHERE dia = ?').bind(quem, dia).first();
    if (n.meus >= POR_PESSOA || n.total >= POR_DIA) return resposta(429, 'muitos');
    // O mesmo texto da mesma rede no mesmo dia entra uma vez só (índice único)
    await db.prepare('INSERT OR IGNORE INTO recados (dia, quem, tipo, texto, repetir, jogo, lugar, navegador, tela, idioma) VALUES (?,?,?,?,?,?,?,?,?,?)')
      .bind(dia, quem, x.tipo, x.texto, x.repetir, x.jogo, x.lugar, x.navegador, x.tela, x.idioma).run();
    return resposta(200);
  } catch (e) {
    console.error(e);
    return resposta(500, 'banco');
  }
}
