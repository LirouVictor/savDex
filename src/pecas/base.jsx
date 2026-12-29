// Peças pequenas que a Dex geral e a Dex do save dividem. O desenho fica em src/styles/main.css.

import { useEffect, useRef, useState } from 'preact/hooks';
import { t } from '../i18n.js';
import './nomes-na-tela.js';
export { TIPOS } from './tipos.js';

export const semAcento = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export const maiuscula = s => s[0].toUpperCase() + s.slice(1);
/** Função, e não uma lista pronta: o idioma pode chegar depois deste arquivo. */
export const nomeDaCategoria = c => [t('Físico'), t('Especial'), t('Status')][c];

export const Tipo = ({ t: tipo }) => <span class={`type t-${tipo}`}>{tipo}</span>;
export const Categoria = ({ c }) => (c == null ? null : <span class={`cat-chip cat-${c}`}><i aria-hidden="true" />{nomeDaCategoria(c)}</span>);
export const Sprite = ({ src, ...resto }) => <img data-sprite="1" src={src} alt="" decoding="async" loading="lazy" crossorigin="anonymous" {...resto} />;

/** Ícone de site/src/pecas/icones.js, no desenho do estilo ligado. `diz` = o que o leitor de tela fala; sem ele, o ícone é só enfeite. */
export const Desenho = ({ id, px = 16, diz, ...resto }) => <svg viewBox="0 0 16 16" width={px} height={px} {...(diz ? { role: 'img', 'aria-label': diz } : { 'aria-hidden': 'true' })} {...resto}><use href={`#${id}`} /></svg>;
/** O ícone pequeno que vai no meio do texto (✓, ★, ♂…). */
export const Sinal = ({ id, ...resto }) => <Desenho id={id} px={12} class="sinal" {...resto} />;
/** Troca os sinais de uma frase pelos ícones: como letra, eles sairiam na fonte do aparelho. */
export const comSinais = texto => texto.split(/([✓↑])/).map((x, i) => (i % 2 ? <Sinal key={i} id={x === '✓' ? 'check' : 'sobe'} diz={x} /> : x));

/** O que se toca para abrir algo: link na Dex geral (cada Pokémon tem página), botão no save (abre a janela do detalhe). */
export const Abre = ({ href, onClick, children, ...resto }) => (href ? <a href={href} {...resto}>{children}</a> : <button type="button" onClick={onClick} {...resto}>{children}</button>);

/** `opcoes` = [[valor, nome], …]; o desenho vem do molde de `select` em src/styles/main.css. */
export const Menu = ({ opcoes, valor, mudar, ...resto }) => (
  <select {...resto} value={String(valor)} onChange={e => mudar(e.currentTarget.value)}>
    {opcoes.map(([v, nome]) => <option key={v} value={String(v)}>{nome}</option>)}
  </select>
);
/** Menu na fileira de filtros: do tamanho do texto, e aceso quando não está em `neutro`. */
export const MenuDaFila = ({ neutro = '', valor, ...resto }) => <Menu class="pdx-qchip" data-on={String(valor) !== neutro ? '' : undefined} valor={valor} {...resto} />;

export const Atalho = ({ ligado, onClick, children, ...resto }) => <button type="button" class="pdx-qchip" aria-pressed={String(!!ligado)} onClick={onClick} {...resto}>{children}</button>;
export const BotaoFiltros = ({ aberto, emUso, tocar }) => (
  <button type="button" class="pdx-qchip" aria-expanded={String(aberto)} aria-controls="filtros" onClick={tocar}>{emUso ? t('Filtros (em uso)') : t('Filtros')}</button>
);

export const Busca = ({ rotulo, valor, mudar, id = 'busca' }) => (<>
  <label class="sr" for={id}>{rotulo}</label>
  <input id={id} type="search" placeholder={rotulo} autocomplete="off" enterkeyhint="search" value={valor} onInput={e => mudar(e.currentTarget.value)} />
</>);

/** Botões dos tipos; `tocar(tipo)` decide o que ligar. */
export const GradeTipos = ({ tipos, valores, tocar, rotulo = t('Tipo') }) => (
  <div class="pdx-tgrid" role="group" aria-label={rotulo}>
    {tipos.map(k => <button key={k} type="button" class={`type t-${k}`} aria-pressed={String(valores.includes(k))} onClick={() => tocar(k)}>{k}</button>)}
  </div>
);
/** Dois tipos no máximo: o terceiro toque troca o segundo. Devolve o que muda no filtro. */
export function tocarTipo(f, tipo) {
  if (f.tipo === tipo) return { tipo: f.tipo2, tipo2: '' };
  if (f.tipo2 === tipo) return { tipo2: '' };
  return f.tipo ? { tipo2: tipo } : { tipo };
}

/** Quantos passaram pelos filtros, e o botão que desliga todos. */
export const Contagem = ({ n, limpar, children }) => (
  <p class="pdx-count hint"><span role="status">{t(n === 1 ? '1 resultado' : '{n} resultados', { n })}</span> <button type="button" class="pdx-fchip pdx-fclear" onClick={limpar}>{t('Limpar')}</button>{children}</p>
);

/** Lista desenhada aos poucos: só o que coube na tela mais o que a pessoa pediu. */
export function useAosPoucos(total, chave, passo = 60) {
  const [n, setN] = useState(passo);
  useEffect(() => setN(passo), [chave]);
  return [Math.min(n, total), () => setN(n + passo)];
}
/** O botão diz quantos entram no toque, e não quantos faltam. */
export const MostrarMais = ({ n, total, mais, passo = 60 }) => (n < total ? (
  <div class="dex-mais"><p class="hint" role="status">{t('Mostrando {s} de {n}', { s: n, n: total })}</p>
    <button type="button" class="btn btn-ghost" onClick={mais}>{t('Mostrar mais {n}', { n: Math.min(passo, total - n) })}</button></div>) : null);

/** Abas de uma página. `abas` = [[chave, nome, quantos?], …]. As setas do teclado trocam de aba quando o foco está nelas. */
export function Abas({ abas, atual, mudar }) {
  const el = useRef(null);
  const tecla = e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.stopPropagation(); // no detalhe do save, a mesma seta passa para o próximo da lista
    const i = abas.findIndex(([k]) => k === atual), j = (i + (e.key === 'ArrowRight' ? 1 : -1) + abas.length) % abas.length;
    mudar(abas[j][0]);
    el.current.children[j].focus();
  };
  return (
    <div class="bt-tabs pdx-tabs" role="tablist" aria-label={t('Partes da página')} ref={el} onKeyDown={tecla}>
      {abas.map(([k, nome, n]) => (
        <button key={k} type="button" role="tab" class="pdx-tab" id={`aba-${k}`} aria-controls={`parte-${k}`} aria-selected={String(k === atual)} onClick={() => mudar(k)}>
          {nome}{n != null ? <> <span class="tab-n">{n}</span></> : null}
        </button>
      ))}
    </div>
  );
}
export const Parte = ({ k, atual, children }) => <div class="pdx-pane" role="tabpanel" id={`parte-${k}`} aria-labelledby={`aba-${k}`} hidden={k !== atual}>{children}</div>;
