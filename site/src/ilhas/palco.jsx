// O topo das páginas de um Pokémon e de uma Mega: a peça comum (src/pecas/Palco.jsx) com os vizinhos da lista.

import { useEffect } from 'preact/hooks';
import { spriteUrl, SPRITE_BASE } from '../../../src/ui/sprites.js';
import { Palco as Topo } from '../../../src/pecas/Palco.jsx';
import { numero } from '../../../src/pecas/Linhas.jsx';
import { t } from '../../../src/i18n.js';
import { link } from './pecas.jsx';
import { useVizinhos } from './estado.js';

export { Brilhante, decimal, genero } from '../../../src/pecas/Palco.jsx';

/** Vizinho na lista (vizinhoDaLista em src/chave.js). `num` = o número de quem está na página. */
function vizinho(item, num) {
  if (!item) return null;
  const [url, sprite, n, mega] = item.split('~');
  return { abre: { href: link('pokemon', url) }, src: spriteUrl(sprite), nome: url, rotulo: mega ? mega.replaceAll('_', ' ') : +n === num ? t('Normal') : numero(n) };
}

/** `mega` = a página é de uma Mega, então o vizinho de mesmo número é o Pokémon normal. */
export function Palco({ d, tipos, brilhante, mega, children }) {
  const [ant, prox] = useVizinhos('pokemon', d.url, d.viz), num = mega ? d.num : null;
  // A barra do topo tem a cor do tipo no estilo Arredondado, e o tipo pode mudar com a geração
  useEffect(() => { const b = document.querySelector('.topbar'); if (b) b.className = `topbar top-tipo t-${tipos[0]}`; }, [tipos[0]]);
  return (
    <Topo tipos={tipos} foto={brilhante ? `${SPRITE_BASE}/shiny/${d.sprite}.png` : spriteUrl(d.sprite)} alt={`${d.nome}${brilhante ? ` ${t('brilhante')}` : ''}`}
      num={d.num} nome={d.nome} forma={d.forma} mega={mega} anterior={vizinho(ant, num)} proximo={vizinho(prox, num)}>{children}</Topo>
  );
}
