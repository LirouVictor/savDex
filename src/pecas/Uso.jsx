// O uso no competitivo (Smogon), na Dex geral e no save: quantos % levam cada opção e quem joga junto.

import { nomeForma } from '../i18n.js';
import { Abre, Sprite } from './base.jsx';

/** @param {{ titulo: string, linhas: Array<[string, any, number]>, largo?: boolean, h?: string }} p cada linha é [chave, o que mostrar, %] */
export const BlocoDeUso = ({ titulo, linhas, largo, h: H = 'h3' }) => (linhas.length ? (
  <div class={`usage-col${largo ? ' usage-wide' : ''}`}><H>{titulo}</H>
    <ul class="usage-list">{linhas.map(([k, nome, p]) => <li key={k}><span>{nome}</span><span class="usage-bar"><i style={`width:${p}%`} /></span><b>{p}%</b></li>)}</ul></div>
) : null);

/** `vezes` = quantas vezes mais que o acaso os dois aparecem no mesmo time. */
export const Parceiros = ({ titulo, linhas, h: H = 'h3' }) => (linhas.length ? <><H>{titulo}</H><ul class="usage-mates">{linhas.map((x, i) => (
  <li key={i}><Abre {...x.abre} class="usage-mate"><Sprite src={x.src} class={x.icone ? 'ico' : undefined} /><b>{x.nome}{x.forma ? <> <small>({nomeForma(x.forma)})</small></> : null}</b><small>{x.vezes}×</small></Abre></li>
))}</ul></> : null);
