// Busca da tela inicial: acha Pokémon, golpe, habilidade ou item e abre a página dele na Dex nacional (/dex/).
// A lista de nomes é um arquivo do próprio site, baixado só quando alguém toca na busca.

import { t } from './i18n.js';
import { iconUrl, spriteUrl } from './ui/sprites.js';

// Cópia da de src/ui/render.js: importar de lá traria a tela do save para a entrada do site
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const LIMITE = 8;
const ICONE = { golpes: 'bolt', habilidades: 'spark', itens: 'bolsa' };
const limpo = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/**
 * Os nomes que mais combinam: o igual, depois o que começa com o texto, a palavra que começa com ele e o que o contém.
 * @param {Record<string, Array<[string, string, (string | null)?, number?, number?]>>} indice tipo → [endereço, nome, forma, sprite, tem ícone]
 */
export function achar(indice, texto, limite = LIMITE) {
  const q = limpo(texto);
  if (!q) return [];
  const achados = [];
  for (const [tipo, lista] of Object.entries(indice)) {
    for (const [url, nome, forma, sprite, icone] of lista) {
      const n = limpo(forma ? `${nome} ${forma}` : nome);
      const nota = n === q ? 0 : n.startsWith(q) ? 1 : ` ${n}`.includes(` ${q}`) ? 2 : n.includes(q) ? 3 : -1;
      if (nota >= 0) achados.push({ tipo, url, nome, forma, sprite, icone, nota });
    }
  }
  // sort é estável: no empate fica a ordem das listas, com os Pokémon primeiro
  return achados.sort((a, b) => a.nota - b.nota).slice(0, limite);
}
export const enderecoDe = x => `./dex/${x.tipo}/${x.url}/`;

export function achadosHtml(l) {
  const TIPO = { pokemon: 'Pokémon', golpes: t('Golpe'), habilidades: t('Habilidade'), itens: t('Item') };
  return `<ul class="home-achados">${l.map(x => `<li><a href="${esc(enderecoDe(x))}">${x.tipo === 'pokemon'
    ? `<img src="${x.icone ? iconUrl(x.sprite) : spriteUrl(x.sprite)}" data-sprite="1" alt="" decoding="async" crossorigin="anonymous">`
    : `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" shape-rendering="crispEdges"><use href="#${ICONE[x.tipo]}"/></svg>`}
    <span><b>${esc(x.nome)}</b>${x.forma ? ` <small>${esc(x.forma)}</small>` : ''}</span><small>${TIPO[x.tipo]}</small></a></li>`).join('')}</ul>`;
}

export function setupInicio() {
  const form = document.querySelector('#busca-dex');
  const campo = form.querySelector('input'), lista = document.querySelector('#busca-lista');
  let indice = null, pedido = null;
  const baixar = () => (pedido ||= fetch('./dex/dados/busca.json').then(r => {
    if (!r.ok) throw new Error(`busca.json: ${r.status}`);
    return r.json();
  }).then(j => { indice = j; }).catch(e => { pedido = null; throw e; }));
  const recado = s => { lista.innerHTML = `<p class="hint">${s}</p>`; };
  /** Mostra o que combina com o texto de agora; devolve o primeiro. */
  async function mostrar() {
    if (!campo.value.trim()) { lista.textContent = ''; return null; }
    if (!indice) {
      recado(t('Procurando…'));
      try { await baixar(); } catch (e) {
        console.error(e);
        recado(t('Não consegui baixar a busca. Confira a conexão e toque em Ir de novo.'));
        return null;
      }
      if (!campo.value.trim()) { lista.textContent = ''; return null; } // apagou o texto enquanto baixava
    }
    const l = achar(indice, campo.value);
    if (l.length) lista.innerHTML = achadosHtml(l); else recado(t('Nada na Dex com esse nome.'));
    return l[0] || null;
  }
  campo.addEventListener('focus', () => baixar().catch(() => {}), { once: true });
  campo.addEventListener('input', mostrar);
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!campo.value.trim()) { location.href = './dex/'; return; }
    const x = await mostrar();
    if (x) location.href = enderecoDe(x);
  });
}
