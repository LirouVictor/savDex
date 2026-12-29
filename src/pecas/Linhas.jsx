// As linhas das listas (Pokémon, golpe e habilidade), iguais na Dex geral e na do save. `abre` = { href } ou { onClick }.

import { nomeForma, t } from '../i18n.js';
import { Abre, Categoria, Sinal, Sprite, Tipo } from './base.jsx';

export const numero = n => `#${String(n).padStart(4, '0')}`;
const num = v => (v > 1 ? v : '—');

/**
 * @param {{ abre: object, src: string, nome: string, forma?: string|null, num?: number|null, sub?: boolean, tipos: string[], bst: number }} p
 *   `sub` = forma logo depois da própria espécie: entra recuada, só com o nome da forma; `marca` = ao lado do nome; `etiqueta` = ao lado dos tipos
 */
export const LinhaPokemon = ({ abre, src, nome, forma, num: n, sub, tipos, bst, marca, etiqueta, atual }) => (
  <Abre {...abre} class={`result pdx-row${sub ? ' pdx-form' : ''}${tipos[0] ? ` t-${tipos[0]}` : ''}`} aria-current={atual ? 'true' : undefined}>
    <Sprite src={src} data-fit="" />
    <span class="r-main">{!sub && n != null ? <span class="pdx-no">{numero(n)}</span> : null}
      <b>{sub ? <><span class="sr">{nome} </span>{nomeForma(forma)}</> : nome}</b>{!sub && forma ? <span class="form"> ({nomeForma(forma)})</span> : null}{marca}
      <span class="r-sub pdx-sub">{tipos.map(k => <Tipo key={k} t={k} />)}{etiqueta}</span></span>
    <span class="pdx-bst" title={t('Total dos stats base')}>{bst}<small>BST</small></span>
  </Abre>
);

/** As duas metades da linha de um golpe; no detalhe do save, elas ficam num <summary>. */
export const TextoDoGolpe = ({ nome, tipo, cat, marca, etiqueta }) => (
  <span class="r-main"><span class="dx-name"><b>{nome}</b>{marca}</span>
    <span class="r-sub mv-sub">{tipo ? <Tipo t={tipo} /> : null}<Categoria c={cat} />{etiqueta}</span></span>
);
export const NumerosDoGolpe = ({ poder, precisao, pp }) => <span class="mv-nums"><span>{num(poder)}<small>{t('Poder')}</small></span><span>{num(precisao)}<small>{t('Prec.')}</small></span><span>{num(pp)}<small>PP</small></span></span>;

export const LinhaGolpe = ({ abre, nome, tipo, cat, poder, precisao, pp, marca, etiqueta }) => (
  <Abre {...abre} class={`result mv-row${tipo ? ` t-${tipo}` : ''}`}>
    <TextoDoGolpe nome={nome} tipo={tipo} cat={cat} marca={marca} etiqueta={etiqueta} /><NumerosDoGolpe poder={poder} precisao={precisao} pp={pp} />
  </Abre>
);

export const LinhaHabilidade = ({ abre, nome, texto, quantos, marca }) => (
  <Abre {...abre} class="result dex-hab">
    <span class="r-main"><span class="dx-name"><b>{nome}</b>{marca}</span><span class="r-sub">{texto || t('Ainda sem descrição.')}</span></span>
    <span class="pdx-bst">{quantos}<small>Pokémon</small></span>
  </Abre>
);

/** Pokémon numa grade (quem aprende, quem tem). `nivel` 0 = ao evoluir; `meu` = há um no save. */
export const MiniPokemon = ({ abre, src, icone, nome, forma, nivel, meu, children }) => {
  const sub = [nomeForma(forma), nivel != null ? (nivel === 0 ? t('Evo.') : `${t('Nv.')} ${nivel}`) : null].filter(Boolean).join(' · ');
  return (
    <Abre {...abre} class={`sp-chip${meu ? ' own' : ''}`}><Sprite src={src} class={icone ? 'ico' : undefined} />
      <span><b>{nome}{meu ? <> <span class="sp-own" title={t('Você tem')}><Sinal id="check" /><span class="sr"> {t('Você tem')}</span></span></> : null}</b>{sub ? <small>{sub}</small> : null}{children}</span></Abre>
  );
};
