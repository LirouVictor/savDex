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
      const nota = n === q ? 0 : n.startsWith(q) ? 1 : ` ${n}`.includes(` ${q}`) ? 2 : n.includes(q) || q.split(' ').every(p => ` ${n}`.includes(` ${p}`)) ? 3 : -1; // "mega charizard" acha "Charizard Mega X"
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

// Pokémon do dia: "sprite nome tipo [tipo]", um por dia, na ordem. O teste confere com a Dex nacional.
export const DO_DIA = [
  '94 Gengar ghost poison', '1 Bulbasaur grass poison', '448 Lucario fighting steel', '25 Pikachu electric',
  '149 Dragonite dragon flying', '197 Umbreon dark', '143 Snorlax normal', '282 Gardevoir psychic fairy',
  '6 Charizard fire flying', '131 Lapras water ice', '212 Scizor bug steel', '445 Garchomp dragon ground',
  '133 Eevee normal', '778 Mimikyu ghost fairy', '248 Tyranitar rock dark', '7 Squirtle water', '59 Arcanine fire',
  '350 Milotic water', '359 Absol dark', '571 Zoroark dark', '658 Greninja water dark', '104 Cubone ground',
  '181 Ampharos electric', '376 Metagross steel psychic', '135 Jolteon electric', '823 Corviknight flying steel',
  '257 Blaziken fire fighting', '334 Altaria dragon flying', '612 Haxorus dragon', '700 Sylveon fairy',
  '130 Gyarados water flying', '724 Decidueye grass ghost', '258 Mudkip water', '609 Chandelure ghost fire',
  '468 Togekiss fairy flying', '65 Alakazam psychic', '681 Aegislash steel ghost', '134 Vaporeon water',
  '194 Wooper water ground', '330 Flygon ground dragon', '887 Dragapult dragon ghost', '38 Ninetales fire',
  '254 Sceptile grass', '196 Espeon psychic', '405 Luxray electric', '722 Rowlet grass flying',
  '68 Machamp fighting', '635 Hydreigon dark dragon', '470 Leafeon grass', '849 Toxtricity electric poison',
  '79 Slowpoke water psychic', '392 Infernape fire fighting', '260 Swampert water ground', '637 Volcarona bug fire',
  '105 Marowak ground', '157 Typhlosion fire', '471 Glaceon ice', '937 Ceruledge fire ghost',
  '3 Venusaur grass poison', '478 Froslass ice ghost', '160 Feraligatr water', '959 Tinkaton fairy steel',
  '393 Piplup water', '9 Blastoise water', '983 Kingambit dark steel', '136 Flareon fire', '461 Weavile dark ice',
  '706 Goodra dragon', '389 Torterra grass ground', '214 Heracross bug fighting',
].map(x => { const [sprite, nome, ...tipos] = x.split(' '); return { sprite: +sprite, nome, tipos }; });

/** O Pokémon do dia no fuso do aparelho: troca à meia-noite e é o mesmo o dia todo. */
export const doDia = (d = new Date()) => DO_DIA[Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % DO_DIA.length];

export const diaHtml = ({ sprite, nome, tipos }) => `<span class="dia-t"><small>${t('Pokémon do dia')}</small><b>${esc(nome)}</b>
    <span class="types">${tipos.map(x => `<span class="type t-${x}">${x}</span>`).join('')}</span>
    <span class="dia-ver">${t('Ver na Dex')}<i class="seta" aria-hidden="true"></i></span></span>
  <span class="dia-f"><img data-sprite="1" src="${spriteUrl(sprite)}" width="144" height="144" alt="" decoding="async" crossorigin="anonymous"></span>`;

/** Preenche o cartão do topo; depois do idioma carregado, para o texto sair na língua certa. */
export function mostrarDia() {
  const p = doDia(), a = document.querySelector('#dia');
  a.href = enderecoDe({ tipo: 'pokemon', url: p.nome.toLowerCase() });
  a.classList.add(`t-${p.tipos[0]}`);
  a.innerHTML = diaHtml(p);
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
