// As peças de um Pokémon do save, usadas na página, no PC, no detalhe e nas listas da Dex.

import { useState } from 'preact/hooks';
import { nome, t } from '../i18n.js';
import { formName } from '../export.js';
import { Abre, Desenho, Sinal, Sprite, comSinais } from '../pecas/base.jsx';
import { TYPE_ABBR, monLabel } from '../ui/render.js';
import { iconSrc, spriteSrc } from '../ui/sprites.js';

/** Atributos do sprite: o normal entra no lugar se não houver versão shiny. */
export const spriteDe = m => ({ src: spriteSrc(m.species, m.shiny), 'data-next': m.shiny && m.species.spriteId ? spriteSrc(m.species) : undefined });
export const Icone = ({ sp, ...resto }) => <Sprite src={iconSrc(sp)} class={sp.hasIcon ? 'ico' : undefined} {...resto} />;
export const nomeDe = m => (m.hasNickname ? m.nickname : m.species.name);
/** O tipo em três letras, para o cartão pequeno. */
const abreviado = k => (nome(k) === k ? TYPE_ABBR[k] || k.slice(0, 3) : nome(k).slice(0, 3));
export const especieDe = sp => nome(sp.name) + (sp.form ? ` (${sp.form === '?' ? t('forma ?') : formName(sp.form)})` : '');
export const ondeEsta = m => (m.location === 'party' ? `${t('Equipe')} ${m.slot}` : `${m.where} · ${m.slot}`);

export function Genero({ g }) {
  if (!g || !g.symbol) return null;
  const f = g.symbol === '♀';
  return <> <svg class={`gender ${f ? 'f' : 'm'}`} viewBox="0 0 12 12" width="12" height="12" role="img" aria-label={t(g.name)}><title>{t(g.name)}</title><use href={f ? '#female' : '#male'} /></svg></>;
}
export const Estrela = ({ m }) => (m.shiny ? <> <span class="shiny" title="Shiny"><Sinal id="star" /><span class="sr"> shiny</span></span></> : null);

/** Quanto se sabe do que foi lido: nada a dizer do que está confirmado. */
export const Selo = ({ conf }) => (conf === 'provável' ? <> <span class="badge" title={t('Identificação provável, ainda não confirmada')}>{t('provável')}</span></>
  : conf === 'desconhecido' ? <> <span class="badge" title={t('ID ainda não mapeado')}>?</span></> : null);

/** Cartão da equipe: sprite grande na cor do tipo. A barra de HP só aparece se o Pokémon está ferido. Sem `abrir`, não é botão. */
export function CartaoDaEquipe({ m, abrir }) {
  const Caixa = abrir ? 'button' : 'div', toque = abrir ? { type: 'button', 'aria-label': monLabel(m), onClick: e => abrir(m, e.currentTarget) } : {};
  const sp = m.species, max = m.stats && m.stats.hp, ferido = max && m.hp != null && m.hp < max, r = ferido ? Math.max(0, m.hp) / max : 1;
  return (
    <Caixa class={`ptile${sp.types[0] ? ` t-${sp.types[0]}` : ''}`} {...toque}>
      <Sprite {...spriteDe(m)} width="96" height="96" />
      <span class="ptile-marks">{m.shiny ? <span class="shiny" aria-hidden="true"><Sinal id="star" /></span> : null}<Genero g={m.gender} /></span>
      <span class={`ptile-name${nomeDe(m).length > 10 ? ' ptile-long' : ''}`}>{nomeDe(m)}</span>
      {m.level ? <span class="ptile-lv">{t('Nv.')} {m.level}</span> : null}
      {sp.types.length ? <span class="ptile-types" aria-hidden="true">{sp.types.map(k => <i key={k} class={`t-${k}`} title={k}>{abreviado(k)}</i>)}</span> : null}
      {ferido ? <span class={`ptile-hp${r < 0.2 ? ' low' : r < 0.5 ? ' mid' : ''}`} title={`${t('HP atual / máximo')}: ${m.hp}/${max}`}><i style={`width:${Math.round(r * 100)}%`} /></span> : null}
    </Caixa>
  );
}

/**
 * Equipe em blocos com uma frase embaixo de cada um (equipes salvas, montador e IA). `membros` = [{ m, diz, fora }]:
 * `fora` = não está no save ou na equipe, e fica apagado; `abrir(i, botao)` devolve null quando não há o que abrir.
 */
export const EquipeEmBlocos = ({ membros, abrir }) => (
  <ul class="party-grid builder-grid">{membros.map(({ m, diz, fora, parado }, i) => (
    <li key={i} class={`ref-tile${fora ? ' miss' : ''}`}><CartaoDaEquipe m={m} abrir={parado ? null : (_, b) => abrir(i, b)} />{diz ? <small class="ref-tile-status">{diz}</small> : null}</li>
  ))}</ul>
);

/** Um Pokémon do save numa lista. `etiquetas` = [[curta, explicação], …]; `texto` entra no lugar de onde ele está; `tag` = antes do nome. */
export const LinhaDoSave = ({ m, abrir, etiquetas = [], texto, tag }) => (
  <li><Abre class="result own-row" onClick={e => abrir(m, e.currentTarget)}>
    <Icone sp={m.species} />
    <span class="r-main">{tag}<b>{nomeDe(m)}</b><Genero g={m.gender} /><Estrela m={m} />
      <span class="r-sub own-sub"><span>{texto ?? `${m.hasNickname ? `${m.species.name} · ` : ''}${ondeEsta(m)}`}</span>{etiquetas.map(([curta, diz]) => <span key={curta} class="how-tag" title={diz}>{comSinais(curta)}<span class="sr"> ({diz})</span></span>)}</span></span>
    <span class="r-lv">{t('Nv.')} {m.level ?? '?'}</span>
  </Abre></li>
);

/** A barra de cima da janela: o nome (quando o topo sai da tela), ‹ posição na lista › e fechar. `nav` = { i, n } ou null; `children` = botões a mais. */
export function BarraDoDetalhe({ nome, sp, tipo, nav, ir, fechar, children }) {
  const seta = (d, ico, rotulo, fim) => <button class="btn btn-ghost btn-icon pdx-arrow" type="button" aria-label={rotulo} disabled={fim} onClick={() => ir(d)}><Desenho id={ico} /></button>;
  return (
    <div class={`sheet-bar pdx-sheet-bar${tipo ? ` t-${tipo}` : ''}`}>
      <b class="sheet-bar-name" aria-hidden="true">{sp ? <Icone sp={sp} data-fit="" loading={undefined} /> : null}<span>{nome}</span></b>
      {nav && nav.n > 1 ? <>
        {seta(-1, 'esq', t('Anterior'), nav.i <= 0)}
        <span class="pdx-pos" title={t('{i} de {n} na lista', { i: nav.i + 1, n: nav.n })}>{nav.i + 1}/{nav.n}</span>
        {seta(1, 'dir', t('Próximo'), nav.i >= nav.n - 1)}
      </> : null}
      {children}
      <button class="btn btn-ghost btn-icon close" type="button" aria-label={t('Fechar')} onClick={fechar}><Desenho id="x" /></button>
    </div>
  );
}

/** O título e o fechar das janelas que não são de um Pokémon (histórico, escolher equipe). */
export const BarraDaJanela = ({ id, titulo, fechar }) => (
  <div class="sheet-bar janela-bar"><h2 id={id}>{titulo}</h2><button class="btn btn-ghost btn-icon close" type="button" aria-label={t('Fechar')} onClick={fechar}><Desenho id="x" /></button></div>
);

/** `copiar()` devolve se deu certo; o botão diz o resultado. */
export function BotaoCopiar({ copiar }) {
  const [ok, setOk] = useState(null);
  return <button class="btn btn-ghost btn-small" type="button" onClick={async () => setOk(await copiar())}>{ok == null ? t('Copiar (Showdown)') : ok ? t('Copiado!') : t('Não foi possível copiar')}</button>;
}

/** Contas ou resposta a caminho: a esfera do logo girando. */
export const Espera = ({ children, nota }) => (
  <p class="ai-wait"><svg class="ai-spin" viewBox="0 0 32 32" width="40" height="40" aria-hidden="true" shape-rendering="crispEdges"><use href="#logo" /></svg>
    <span class="pixel">{children}</span><span class="dots" aria-hidden="true" />{nota ? <><br /><small>{nota}</small></> : null}</p>
);

/** Caixa de marcar: o nome da opção e, embaixo, o que ela faz. */
export const Marcar = ({ nome, diz, ligado, mudar }) => (
  <label class="ai-skip"><input type="checkbox" checked={ligado} onChange={e => mudar(e.currentTarget.checked)} /><span class="chk-text"><b>{nome}</b>{diz ? <small>{diz}</small> : null}</span></label>
);
