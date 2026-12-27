// Linha evolutiva em cartões: um estágio embaixo do outro, com o método entre eles; quem se divide mostra os ramos numa
// grade. O desenho (.evo em main.css) é o mesmo da Dex geral (Evolucao em prototipo-dex/src/ilhas/Especie.jsx).

import { esc } from './render.js';
import { t } from '../i18n.js';
import { SILHOUETTE, spriteUrl } from './sprites.js';

/**
 * A linha como árvore. @param {Array<[number, number, ...any]>} chain nós [id, id de quem evolui, …]
 * @returns {Array<{ n: Array, f: Array }>} as raízes, cada uma com os que evoluem dela
 */
export function evoArvore(chain) {
  const raizes = chain.filter(n => !n[1] || !chain.some(o => o[0] === n[1]));
  const no = (n, acima) => ({
    n, f: chain.filter(c => c[1] === n[0] && !raizes.includes(c) && !acima.has(c[0])).map(c => no(c, new Set([...acima, c[0]]))),
  });
  return raizes.map(r => no(r, new Set([r[0]])));
}

const conector = texto => `<p class="evo-como"><i aria-hidden="true"></i><span>${esc(texto)}</span></p>`;

/**
 * HTML de um nó e dos que vêm dele. O método do primeiro de cada ramo vai dentro do cartão; o dos seguintes, entre eles.
 * @param {(n: Array, como: string) => string} cartao @param {(n: Array) => string} como texto do método
 */
function linhaHtml(no, cartao, como, dentro = '') {
  const partes = [cartao(no.n, dentro)];
  while (no.f.length === 1) {
    no = no.f[0];
    partes.push(conector(como(no.n) || ''), cartao(no.n, ''));
  }
  const linha = `<div class="evo-linha">${partes.join('')}</div>`;
  if (!no.f.length) return linha;
  return `${linha}${conector(t('{n} evoluções', { n: no.f.length }))}<div class="evo-ramos">${no.f.map(r =>
    `<div class="evo-ramo${divide(r) ? ' largo' : ''}">${linhaHtml(r, cartao, como, como(r.n) || '')}</div>`).join('')}</div>`;
}
/** O ramo se divide de novo? Então ocupa a fileira inteira. */
const divide = no => no.f.length > 1 || no.f.some(divide);

export const evoHtml = (chain, cartao, como) => `<div class="evo">${evoArvore(chain).map(r => linhaHtml(r, cartao, como)).join('')}</div>`;

/** @param {{ ids: number[], aqui: boolean, nome: string, tipo?: string|null, sprite?: number|null, como?: string }} c `ids` = números do jogo (ou da PokeAPI) */
export const evoCartao = ({ ids, aqui, nome, tipo, sprite, como }) => `<div class="evo-node${tipo ? ` t-${esc(tipo)}` : ''}${aqui ? ' here' : ''}" data-evo-id="${ids.join(' ')}"${aqui ? ' aria-current="true"' : ''}>
    <span class="evo-in"><span class="evo-t"><b>${esc(nome)}</b>${como ? `<small>${esc(como)}</small>` : ''}</span>
    <span class="evo-f"><img data-sprite="1" src="${esc(sprite ? spriteUrl(sprite) : SILHOUETTE)}" data-next="${esc(SILHOUETTE)}" alt="" width="76" height="76" decoding="async" loading="lazy" crossorigin="anonymous"></span></span>
  </div>`;
