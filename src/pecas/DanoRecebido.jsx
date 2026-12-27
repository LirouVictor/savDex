// Dano recebido por tipo de ataque, com a escolha da habilidade quando ela muda a conta (Levitate, Thick Fat…): a mesma
// peça na Dex geral, nas Megas e na Dex do save.

import { useState } from 'preact/hooks';
import { t } from '../i18n.js';
import { muLabel } from '../ui/multiplicador.js';

/** @param {{ dano: Record<string, Array<[number, string[]]>>, titulo?: string }} p `dano`: '' = só pelos tipos, e uma entrada por habilidade; `inicial`: a habilidade já escolhida */
export function DanoRecebido({ dano, inicial = '', titulo: H = 'h2' }) {
  const [hab, setHab] = useState(inicial);
  const opcoes = Object.keys(dano), atual = opcoes.includes(hab) ? hab : '';
  if (!dano[''].length) return null; // espécie sem tipo conhecido
  return (
    <section class="dsec mu-sec">
      <H>{t('Dano recebido')}</H>
      {opcoes.length > 1 ? <div class="mu-abs" role="group" aria-label={t('Habilidade')}>{opcoes.map(o => (
        <button key={o} type="button" class="btn btn-ghost btn-small" aria-pressed={String(o === atual)} onClick={() => setHab(o)}>{o || t('Só os tipos')}</button>
      ))}</div> : null}
      {dano[atual].map(([x, tipos]) => (
        <div class="mu-row" key={x}><span class={`mu-x ${x > 1 ? 'weak' : x > 0 ? 'resist' : 'immune'}`}>{muLabel(x)}</span><span class="mu-types">{tipos.map(k => <span key={k} class={`type t-${k}`}>{k}</span>)}</span></div>
      ))}
    </section>
  );
}
