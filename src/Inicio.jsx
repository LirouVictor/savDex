// O que muda na tela inicial: o Pokémon do dia e a busca, que abre a página na Dex geral (/dex/). O resto é fixo e vem de
// site/src/pages/index.astro.

import { render } from 'preact';
import { t } from './i18n.js';
import { enderecoDe } from './busca.js';
import { doDia } from './inicio.js';
import { Tipo } from './pecas/base.jsx';
import { BuscaDoInicio } from './pecas/BuscaGeral.jsx';
import { spriteUrl } from './ui/sprites.js';

const Dia = ({ sprite, nome, tipos }) => (<>
  <span class="dia-t"><small>{t('Pokémon do dia')}</small><b>{nome}</b><span class="types">{tipos.map(x => <Tipo key={x} t={x} />)}</span>
    <span class="dia-ver">{t('Ver na Dex')}<i class="seta" aria-hidden="true" /></span></span>
  <span class="dia-f"><img data-sprite="1" src={spriteUrl(sprite)} width="144" height="144" alt="" decoding="async" crossorigin="anonymous" /></span>
</>);

/** Depois do idioma carregado, para o texto sair na língua certa. */
export function desenharInicio() {
  const p = doDia(), dia = document.querySelector('#dia');
  dia.href = enderecoDe({ tipo: 'pokemon', url: p.nome.toLowerCase() });
  dia.classList.add(`t-${p.tipos[0]}`);
  render(<Dia {...p} />, dia);
  const busca = document.querySelector('#busca-dex');
  busca.textContent = '';
  render(<BuscaDoInicio />, busca);
}
