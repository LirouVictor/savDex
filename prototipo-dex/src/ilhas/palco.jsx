// O que a página de um Pokémon e a de uma Mega têm em comum: o topo com o sprite e os vizinhos, e o dano recebido.

import { useEffect, useState } from 'preact/hooks';
import { spriteUrl, SPRITE_BASE } from '../../../src/ui/sprites.js';
import { Tipo, link, vezes } from './pecas.jsx';
import { useVizinhos } from './estado.js';

export const decimal = n => String(Math.round(n * 10) / 10).replace('.', ',');

/** Vizinho na lista, com a miniatura (vizinhoDaLista em src/chave.js). `num` = o número de quem está na página. */
function Lado({ item, nome, num }) {
  if (!item) return <span />;
  const [url, sprite, n, mega] = item.split('~');
  const rotulo = mega ? mega.replaceAll('_', ' ') : +n === num ? 'Normal' : `#${String(n).padStart(4, '0')}`;
  return (
    <a class="dex-lado" href={link('pokemon', url)} aria-label={`${nome}: ${url}`} rel={nome === 'Anterior' ? 'prev' : 'next'}>
      <img data-sprite="1" data-fit src={spriteUrl(sprite)} width="52" height="46" alt="" decoding="async" crossorigin="anonymous" />
      <span>{nome === 'Anterior' ? `‹ ${rotulo}` : `${rotulo} ›`}</span>
    </a>
  );
}

/** `mega` = a página é de uma Mega, então o vizinho de mesmo número é o Pokémon normal. */
export function Palco({ d, tipos, brilhante, mega, children }) {
  const [ant, prox] = useVizinhos('pokemon', d.url, d.viz);
  const foto = brilhante ? `${SPRITE_BASE}/shiny/${d.sprite}.png` : spriteUrl(d.sprite);
  // A barra do topo tem a cor do tipo no estilo Arredondado, e o tipo pode mudar com a geração
  useEffect(() => { const b = document.querySelector('.topbar'); if (b) b.className = `topbar top-tipo t-${tipos[0]}`; }, [tipos[0]]);
  return (
    <div class={`mon-hero dex-palco t-${tipos[0]}`}>
      <nav class="dex-roda" aria-label="Na lista">
        <Lado item={ant} nome="Anterior" num={mega ? d.num : null} />
        <div class="dex-foto"><img data-sprite="1" data-centro key={foto} src={foto} width="192" height="192" alt={`${d.nome}${brilhante ? ' brilhante' : ''}`} decoding="async" crossorigin="anonymous" /></div>
        <Lado item={prox} nome="Próximo" num={mega ? d.num : null} />
      </nav>
      <div class="dex-nome"><span class="mon-sub">#{String(d.num).padStart(4, '0')}</span><h1 class={`mon-name${mega ? ' mega' : ''}`}>{d.nome}</h1></div>
      {d.forma ? <p class="dex-forma">{d.forma}</p> : null}
      <div class="types">{tipos.map(t => <Tipo key={t} t={t} />)}</div>
      {children}
    </div>
  );
}

export const Brilhante = ({ ligado, tocar }) => <button type="button" class="btn btn-ghost dex-brilho" aria-pressed={String(ligado)} onClick={tocar}>✦ <span>Brilhante</span></button>;

export function Dano({ dano }) {
  const [hab, setHab] = useState('');
  const opcoes = Object.keys(dano), atual = opcoes.includes(hab) ? hab : '';
  return (
    <section class="dsec">
      <h2>Dano recebido</h2>
      {opcoes.length > 1 ? <div class="mu-abs" role="group" aria-label="Habilidade">{opcoes.map(o => <button key={o} type="button" class="btn btn-ghost btn-small" aria-pressed={String(o === atual)} onClick={() => setHab(o)}>{o || 'Só os tipos'}</button>)}</div> : null}
      {dano[atual].map(([x, tipos]) => (
        <div class="mu-row" key={x}><span class={`mu-x ${x > 1 ? 'weak' : x > 0 ? 'resist' : 'immune'}`}>{vezes(x)}</span><span class="mu-types">{tipos.map(t => <Tipo key={t} t={t} />)}</span></div>
      ))}
    </section>
  );
}
