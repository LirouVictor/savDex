// O que muda na tela inicial: o Pokémon do dia, a busca, que abre a página na Dex geral (/dex/), e a de jogos. O resto é fixo e vem de
// site/src/pages/index.astro.

import { render } from 'preact';
import { t } from './i18n.js';
import { enderecoDe } from './busca.js';
import { doDia } from './inicio.js';
import { Tipo } from './pecas/base.jsx';
import { BuscaDoInicio } from './pecas/BuscaGeral.jsx';
import { ListaDeJogos } from './pecas/ListaDeJogos.jsx';
import { spriteUrl } from './ui/sprites.js';

const Dia = ({ sprite, nome, tipos }) => (<>
  <span class="dia-t"><small>{t('Pokémon do dia')}</small><b class={/\S{11}/.test(nome) ? 'longo' : undefined}>{nome}</b><span class="types">{tipos.map(x => <Tipo key={x} t={x} />)}</span>
    <span class="dia-ver">{t('Ver na Dex')}<i class="seta" aria-hidden="true" /></span></span>
  <span class="dia-f"><img data-sprite="1" src={spriteUrl(sprite)} width="144" height="144" alt="" decoding="async" crossorigin="anonymous" /></span>
</>);

/** A lista tem todos os Pokémon e pesa mais que o resto da tela inicial: vem à parte, e a busca não espera por ela. */
async function desenharDia() {
  const dia = document.querySelector('#dia');
  try {
    const p = doDia((await import('./data/do-dia.json')).default);
    dia.href = enderecoDe({ tipo: 'pokemon', url: p.url });
    dia.classList.add(`t-${p.tipos[0]}`);
    render(<Dia {...p} />, dia);
  } catch (e) {
    console.error(e);
    dia.remove(); // sem a lista (sem internet na primeira vez), sobraria um cartão vazio
  }
}

/** Depois do idioma carregado, para o texto sair na língua certa. */
export function desenharInicio() {
  desenharDia();
  const busca = document.querySelector('#busca-dex');
  busca.textContent = '';
  render(<BuscaDoInicio />, busca);
  render(<ListaDeJogos />, document.querySelector('#jogos'));
}
