// Stats base em barras, com o nome e o valor dentro: a mesma peça na Dex geral, nas Megas e na Dex do save.
// O desenho é o .sb em src/styles/main.css.

import { useState } from 'preact/hooks';
import { t } from '../i18n.js';
import { BASE_ORDER, statRange } from '../parser/stats.js';
import { NIVEIS, STAT_NOME, larguraDaBarra } from '../ui/stats-barra.js';

/** Só as barras. `linhas`: [nome, stat base, texto, o que vai ao lado]; `lado`: o título dessa coluna. */
export const Barras = ({ tipo, linhas, lado, nivel = 0, total }) => (<>
  <p class="sb-cab" aria-hidden="true">{lado}</p>
  <ul class={`sb t-${tipo}`}>{linhas.map(([nome, v, texto, extra]) => (
    <li key={nome}><span class="sb-t"><span class="sb-b" style={`width:${larguraDaBarra(v, nivel)}%`}><span>{nome}</span><b>{texto}</b></span></span><span class="sb-p"><span class="sr">{lado} </span>{extra}</span></li>
  ))}</ul>
  <p class="sb-tot"><span>{t('Total')}</span> <b>{total}</b></p>
</>);

/**
 * A seção inteira, com as abas Base, Nv. 50 e Nv. 100.
 * @param {{ stats: number[], supera: number[], total: number, tipo: string, compara: string, titulo?: string,
 *   comNivel?: boolean, umEspecial?: boolean, nivel?: number, aoMudar?: (n: number) => void }} p `supera`: quantos %
 *   cada stat supera; `compara`: a frase que explica com quem; `comNivel` falso antes da geração 3, em que a conta era
 *   outra; `umEspecial`: geração 1, com um stat só no lugar de Sp. Atk e Sp. Def
 */
export function StatsBase({ stats, supera, total, tipo, compara, titulo: H = 'h2', comNivel = true, umEspecial = false, nivel: inicial = 0, aoMudar }) {
  const [escolhido, setNivel] = useState(inicial);
  const nivel = comNivel ? escolhido : 0;
  const faixa = nivel ? statRange(stats, nivel) : null;
  const linhas = BASE_ORDER.map((k, i) => [umEspecial && k === 'spa' ? 'Special' : STAT_NOME[i], stats[i], faixa ? faixa[k].join('–') : stats[i], `${supera[i]}%`])
    .filter((_, i) => !(umEspecial && BASE_ORDER[i] === 'spd'));
  const mudar = n => { setNivel(n); aoMudar?.(n); };
  return (
    <section class="dsec">
      <H>{t('Stats base')}</H>
      {comNivel ? <div class="bt-tabs sb-nv" role="group" aria-label={t('Nível dos stats')}>
        {NIVEIS.map(n => <button key={n} type="button" aria-pressed={String(n === nivel)} onClick={() => mudar(n)}>{n ? `${t('Nv.')} ${n}` : t('Base')}</button>)}
      </div> : null}
      <Barras tipo={tipo} linhas={linhas} lado={t('supera')} nivel={nivel} total={total} />
      <p class="hint">{compara}{faixa ? ` ${t('A faixa vai do pior caso (IV 0, sem EVs, natureza contra) ao melhor (IV 31, 252 EVs, natureza a favor).')}` : ''}{umEspecial ? ` ${t('Na geração 1, Sp. Atk e Sp. Def eram um stat só, o Special.')}` : ''}</p>
    </section>
  );
}
