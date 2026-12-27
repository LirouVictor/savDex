// Os golpes que um Pokémon aprende, numa lista que abre e fecha: nível ou TM, nome, tipo, categoria e poder.

import { t } from '../i18n.js';
import { Sinal, Tipo, comSinais, nomeDaCategoria } from './base.jsx';

/**
 * @param {{ titulo: string, selo?: any, dica?: any, coluna?: string|null, aberta?: boolean, linhas: Array<{ antes?: string,
 *   rotulo?: string, nome: any, sub?: string, tipo?: string|null, cat?: number|null, poder?: number, tem?: boolean, futuro?: boolean }> }} p
 *   `coluna` = o que é o rótulo (Nv., TM); sem ela, a lista não o mostra. `antes` = divisória antes da linha
 */
export function ListaDeGolpes({ titulo, selo, dica, coluna, aberta, linhas }) {
  if (!linhas.length) return null;
  const c = coluna ? '' : ' lm-nolv';
  return (
    <details class="dsec learn fold" open={aberta}>
      <summary><span>{titulo}</span>{selo}<span class="learn-count">{linhas.length}</span></summary>
      {dica ? <p class="hint">{comSinais(dica)}</p> : null}
      <ul class={`learn-list${coluna === 'TM' ? ' dex-tm' : ''}`}>
        <li class={`lm lm-head${c}`} aria-hidden="true">{coluna ? <span>{coluna}</span> : null}<span>{t('Golpe')}</span><span>{t('Tipo')}</span><span>{t('Cat.')}</span><span>{t('Poder')}</span></li>
        {linhas.map((l, i) => [
          l.antes ? <li key={`antes-${i}`} class="lm-now"><span>{l.antes}</span></li> : null,
          <li key={i} class={`lm${c}${l.tem ? ' has' : ''}${l.futuro ? ' future' : ''}`}>
            {coluna ? <span class="lm-lv">{l.rotulo}</span> : null}
            <span class="lm-main"><b>{l.nome}{l.tem ? <> <span class="known" title={t('Já conhece')}><Sinal id="check" diz={t('Já conhece')} /></span></> : null}</b>{l.sub ? <small>{l.sub}</small> : null}</span>
            <span class="lm-type">{l.tipo ? <Tipo t={l.tipo} /> : null}</span>
            {l.cat == null ? <span /> : <span class={`lm-cat cat-${l.cat}`} title={nomeDaCategoria(l.cat)}><i aria-hidden="true" /><span class="sr">{nomeDaCategoria(l.cat)}</span></span>}
            <span class="lm-pow">{l.poder > 1 ? l.poder : '—'}</span>
          </li>,
        ])}
      </ul>
    </details>
  );
}
