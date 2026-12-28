// O que as funções que recebem mensagens têm em comum. Não exporta onRequest: não vira um endereço do site.

export const resposta = (status, erro) => new Response(JSON.stringify(erro ? { erro } : { ok: true }), {
  status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' },
});

export const texto = (v, max) => (typeof v === 'string' ? v.replace(/\p{C}/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, max) : '');
export const seFor = (v, forma) => (typeof v === 'string' && forma.test(v) ? v : null);

/**
 * O pedido já lido, ou a resposta que o recusa: { p } ou { r }.
 * @param {number} max tamanho máximo do que chega, em caracteres
 */
export async function receber({ request, env }, max) {
  if (!env.PEDIDOS) return { r: resposta(503, 'desligado') };
  // O navegador põe a origem sozinho; quem não a manda, ou manda outra, não é a página
  if (request.headers.get('origin') !== new URL(request.url).origin) return { r: resposta(403, 'origem') };
  const corpo = await request.text();
  if (corpo.length > max) return { r: resposta(413, 'grande') };
  let p;
  try { p = JSON.parse(corpo); } catch { return { r: resposta(400, 'formato') }; }
  // Campo escondido na tela: só robô preenche. A resposta é a mesma, para ele não insistir
  return p?.site ? { r: resposta(200) } : { p };
}

/**
 * Uma marca de quem mandou que só vale no dia: o IP misturado a um segredo sorteado, apagado no dia seguinte. Depois disso não
 * há como voltar da marca ao IP. No IPv6, a rede (os 4 primeiros grupos), porque um aparelho troca o resto sozinho.
 * `uso` muda a marca, para que não dê para ligar o pedido de jogo de alguém à mensagem que a mesma pessoa mandou.
 */
export async function marca(db, ip, dia, uso = '') {
  await db.batch([
    db.prepare('DELETE FROM sal WHERE dia < ?').bind(dia),
    db.prepare('INSERT OR IGNORE INTO sal (dia, sal) VALUES (?, ?)').bind(dia, crypto.randomUUID()),
  ]);
  const { sal } = await db.prepare('SELECT sal FROM sal WHERE dia = ?').bind(dia).first();
  const rede = ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip;
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${sal} ${uso}${rede}`));
  return [...new Uint8Array(h).subarray(0, 12)].map(b => b.toString(16).padStart(2, '0')).join('');
}
