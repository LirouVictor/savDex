// O topo da página de um golpe: nome, tipo, categoria, os três números e a descrição.

import { t } from '../i18n.js';
import { Categoria, Tipo } from './base.jsx';

/** `titulo` = [elemento, id]; `etiquetas` = <li> a mais; `semNumeros` = golpe que não usa poder, precisão e PP próprios; `children` = a descrição. */
export const TopoGolpe = ({ titulo: [H, id] = ['h1'], nome, tipo, cat, poder, precisao, pp, etiquetas, semNumeros, children }) => (
  <div class={`mon-hero dx-hero${tipo ? ` t-${tipo}` : ''}`}>
    <H id={id}>{nome}</H>
    <ul class="pdx-chips">{tipo ? <li><Tipo t={tipo} /></li> : null}{cat == null ? null : <li><Categoria c={cat} /></li>}{etiquetas}</ul>
    {semNumeros ? null : <dl class="dx-stats"><div><dt>{t('Poder')}</dt><dd>{poder > 1 ? poder : '—'}</dd></div><div><dt>{t('Precisão')}</dt><dd>{precisao ? `${precisao}%` : '—'}</dd></div><div><dt>PP</dt><dd>{pp || '—'}</dd></div></dl>}
    {children}
  </div>
);
