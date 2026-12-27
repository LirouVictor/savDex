// Soma a contagem de uso (Cloudflare Pages Functions) no banco D1 ligado como PEDIDOS: um total por dia para cada item da
// lista de src/uso/eventos.js. Não lê nem guarda IP, navegador ou qualquer marca de quem mandou. Consultas: docs/USO.md.

import { EVENTOS } from '../../src/uso/eventos.js';

// O teto segura quem tentar inflar um número e, com isso, gastar as gravações do banco que os pedidos também usam
const MAX_CORPO = 2000, TETO = 5000;

const resposta = status => new Response(null, { status, headers: { 'cache-control': 'no-store' } });

export async function onRequestPost({ request, env }) {
  if (!env.PEDIDOS) return resposta(503);
  if (request.headers.get('origin') !== new URL(request.url).origin) return resposta(403);
  const corpo = await request.text();
  if (corpo.length > MAX_CORPO) return resposta(413);
  let lista;
  try { lista = JSON.parse(corpo).eventos; } catch { return resposta(400); }
  const eventos = Array.isArray(lista) ? EVENTOS.filter(e => lista.includes(e)) : [];
  if (!eventos.length) return resposta(400);
  try {
    const dia = new Date().toISOString().slice(0, 10);
    const somar = env.PEDIDOS.prepare('INSERT INTO uso (dia, evento, n) VALUES (?, ?, 1) ON CONFLICT (dia, evento) DO UPDATE SET n = n + 1 WHERE n < ?');
    await env.PEDIDOS.batch(eventos.map(e => somar.bind(dia, e, TETO)));
    return resposta(204);
  } catch (e) {
    console.error(e);
    return resposta(500);
  }
}
