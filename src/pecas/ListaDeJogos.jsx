// Jogos suportados, na tela inicial: a pessoa digita o dela e vê se abre. A lista e a conta ficam em src/jogos.js.

import { useState } from 'preact/hooks';
import { t } from '../i18n.js';
import { JOGOS, acharJogos, notaDe } from '../jogos.js';
import { MostrarMais, useAosPoucos } from './base.jsx';

const PASSO = 8;

export function ListaDeJogos({ inicial = '' }) {
  const [q, setQ] = useState(inicial), lista = acharJogos(q);
  const [n, mais] = useAosPoucos(lista.length, q, PASSO);
  return (<>
    <label class="busca-campo"><input type="search" id="jogos-q" aria-label={t('Buscar um jogo')} placeholder={t('Buscar entre {n} jogos', { n: JOGOS.length })} autocomplete="off" value={q} onInput={e => setQ(e.currentTarget.value)} /></label>
    <div class="jogos-r" aria-live="polite">
      {lista.length ? <ul class="jogos">{lista.slice(0, n).map(j => <li key={j.nome}><span><b>{j.nome}</b><small>{notaDe(j)}</small></span><i>{j.console}</i></li>)}</ul>
        : <div class="win jogos-nada"><p><b>{t('“{q}” não está na lista.', { q: q.trim() })}</b></p>
          <p class="hint">{t('Hacks que mantêm o formato desses jogos também abrem, mas nomes de espécies, golpes e itens podem não bater se o hack os mudou. Save de outro jogo mostra um aviso em vez de dados errados.')}</p>
          <a class="btn btn-ghost" href="#funciona">{t('Conferir ou pedir um jogo')}</a></div>}
      <MostrarMais n={n} total={lista.length} mais={mais} passo={PASSO} />
    </div>
  </>);
}
