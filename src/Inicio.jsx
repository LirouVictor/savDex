// O que muda na tela inicial: o Pokémon do dia e a busca, que abre a página na Dex geral (/dex/). O resto é fixo e vem de
// site/src/pages/index.astro.

import { render } from 'preact';
import { useRef, useState } from 'preact/hooks';
import { t } from './i18n.js';
import { achar, doDia, enderecoDe } from './inicio.js';
import { Sprite, Tipo } from './pecas/base.jsx';
import { raiz } from './ui/raiz.js';
import { iconUrl, spriteUrl } from './ui/sprites.js';

const ICONE = { golpes: 'bolt', habilidades: 'spark', itens: 'bolsa' };

const Dia = ({ sprite, nome, tipos }) => (<>
  <span class="dia-t"><small>{t('Pokémon do dia')}</small><b>{nome}</b><span class="types">{tipos.map(x => <Tipo key={x} t={x} />)}</span>
    <span class="dia-ver">{t('Ver na Dex')}<i class="seta" aria-hidden="true" /></span></span>
  <span class="dia-f"><img data-sprite="1" src={spriteUrl(sprite)} width="144" height="144" alt="" decoding="async" crossorigin="anonymous" /></span>
</>);

export function Achados({ lista }) {
  const TIPO = { pokemon: 'Pokémon', golpes: t('Golpe'), habilidades: t('Habilidade'), itens: t('Item') };
  return (
    <ul class="home-achados">{lista.map(x => <li key={x.tipo + x.url}><a href={enderecoDe(x)}>
      {x.tipo === 'pokemon' ? <Sprite src={x.icone ? iconUrl(x.sprite) : spriteUrl(x.sprite)} loading={undefined} />
        : <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" shape-rendering="crispEdges"><use href={`#${ICONE[x.tipo]}`} /></svg>}
      <span><b>{x.nome}</b>{x.forma ? <> <small>{x.forma}</small></> : null}</span><small>{TIPO[x.tipo]}</small></a></li>)}</ul>
  );
}

// A lista de nomes é um arquivo do próprio site, baixado só quando alguém toca na busca
let pedido = null;
const baixar = () => (pedido ||= fetch('/dex/dados/busca.json').then(r => {
  if (!r.ok) throw new Error(`busca.json: ${r.status}`);
  return r.json();
}).catch(e => { pedido = null; throw e; }));

function Busca() {
  const [r, setR] = useState(null), campo = useRef(null); // r = { recado } ou { lista }
  /** Mostra o que combina com o texto de agora; devolve o primeiro. */
  const mostrar = async () => {
    const texto = () => campo.current.value.trim();
    if (!texto()) { setR(null); return null; }
    let indice;
    try {
      const espera = setTimeout(() => setR({ recado: t('Procurando…') }), 100);
      indice = await baixar().finally(() => clearTimeout(espera));
    } catch (e) {
      console.error(e);
      setR({ recado: t('Não consegui baixar a busca. Confira a conexão e toque em Ir de novo.') });
      return null;
    }
    if (!texto()) { setR(null); return null; } // apagou o texto enquanto baixava
    const lista = achar(indice, texto());
    setR(lista.length ? { lista } : { recado: t('Nada na Dex com esse nome.') });
    return lista[0] || null;
  };
  const ir = async e => {
    e.preventDefault();
    if (!campo.current.value.trim()) { location.href = raiz(); return; }
    const x = await mostrar();
    if (x) location.href = enderecoDe(x);
  };
  return (<>
    <form class="home-busca" role="search" onSubmit={ir}>
      <input type="search" id="busca-q" aria-label={t('Buscar na Dex')} placeholder={t('Buscar na Dex')} autocomplete="off" enterkeyhint="go" ref={campo} onInput={mostrar} onFocus={() => { baixar().catch(() => {}); }} />
      <button class="btn" type="submit">{t('Ir')}</button>
    </form>
    <div id="busca-lista" aria-live="polite">{r && (r.recado ? <p class="hint">{r.recado}</p> : <Achados lista={r.lista} />)}</div>
  </>);
}

/** Depois do idioma carregado, para o texto sair na língua certa. */
export function desenharInicio() {
  const p = doDia(), dia = document.querySelector('#dia');
  dia.href = enderecoDe({ tipo: 'pokemon', url: p.nome.toLowerCase() });
  dia.classList.add(`t-${p.tipos[0]}`);
  render(<Dia {...p} />, dia);
  const busca = document.querySelector('#busca-dex');
  busca.textContent = '';
  render(<Busca />, busca);
}
