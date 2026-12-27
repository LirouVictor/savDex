// "O que mudou" (comparação com uma versão anterior do save) e a janela Histórico, com as versões guardadas.

import { useState } from 'preact/hooks';
import { t, locale } from '../i18n.js';
import { Atalho } from '../pecas/base.jsx';
import { BarraDaJanela, LinhaDoSave } from '../save/pecas.jsx';

export const quando = ts => new Date(ts).toLocaleString(locale(), { dateStyle: 'short', timeStyle: 'short' });

/** Os grupos que têm algo: { um, varios, itens: [[pokémon, texto]], nota, saiu }. */
function grupos(d) {
  const nv = n => (n ? `${t('Nv.')} ${n}` : '');
  return [
    { um: t('novo'), varios: t('novos'), itens: d.added.map(m => [m]) },
    { um: t('evoluiu'), varios: t('evoluíram'), itens: d.evolved.map(e => [e.to, t('era {name}', { name: e.from.species.name })]) },
    { um: t('subiu de nível'), varios: t('subiram de nível'), itens: d.leveled.map(e => [e.mon, `${nv(e.from)} → ${e.to}`]) },
    { um: t('aprendeu golpes'), varios: t('aprenderam golpes'), itens: d.learned.map(e => [e.mon, e.moves.map(mv => mv.name).join(', ')]) },
    { um: t('treinado'), varios: t('treinados'), itens: (d.trained || []).map(e => [e.mon, e.what.map(w => t(w)).join(', ')]), nota: t('Mesmo Pokémon com IVs, natureza ou habilidade diferentes (itens de treino do jogo).') },
    { um: t('saiu'), varios: t('saíram'), saiu: true, itens: d.removed.map(m => [m]), nota: t('Estavam na versão mais antiga e não aparecem na mais nova: soltos, trocados ou usados no jogo. Se um deles ainda estiver com você, o app não conseguiu reconhecê-lo (mudou demais entre as versões).') },
  ].filter(g => g.itens.length);
}

/**
 * @param {object} p
 *   `d` = resultado de diffSaves, sempre da versão mais antiga para a mais nova; `base` = a versão comparada; `versoes` =
 *   quantas estão guardadas; `trocado` = o save aberto agora é o mais antigo dos dois; `inicio` = o grupo já aberto (testes)
 */
export function Mudancas({ d, base, versoes, trocado = false, abrir, verHistorico, inicio = 0 }) {
  const [i, setI] = useState(inicio);
  const lista = grupos(d), g = lista[i], total = d.total.after - d.total.before;
  return (
    <section class="win changes" aria-labelledby="changes-h">
      <div class="win-title"><h2 id="changes-h">{t('O que mudou')}</h2><small>{t(trocado ? 'até a versão aberta em {when}' : 'desde {when}', { when: quando(base.savedAt) })}</small></div>
      {trocado ? <p class="hint">{t('Este save é mais antigo que o comparado (menos tempo de jogo). A comparação vai sempre do mais antigo para o mais novo.')}</p> : null}
      <p class="k-line">{t('Pokémon: {before} → {after}', { before: d.total.before, after: d.total.after })}{total ? ` (${total > 0 ? '+' : ''}${total})` : ''} · {t('shinies: {before} → {after}', { before: d.shinies.before, after: d.shinies.after })}</p>
      {!d.changed || !g ? <p class="hint">{t('Nenhuma mudança nos Pokémon desde essa versão.')}</p> : <>
        <div class="ch-sum" role="group" aria-label={t('O que mudou')}>{lista.map((x, k) => (
          <Atalho key={x.um} ligado={k === i} onClick={() => setI(k)}><b class={x.saiu ? 'down' : 'up'}>{x.itens.length}</b> {x.itens.length === 1 ? x.um : x.varios}</Atalho>))}</div>
        {g.nota ? <p class="hint">{g.nota}</p> : null}
        <ul class="results">{g.itens.map(([m, texto], k) => <LinhaDoSave key={`${i}-${k}`} m={m} texto={texto} abrir={(x, b) => abrir(x, b, g.itens.map(y => y[0]))} />)}</ul>
      </>}
      {versoes > 1 ? <button class="btn btn-ghost btn-small ch-outra" type="button" onClick={e => verHistorico(e.currentTarget)}>{t('Comparar com outra versão ({n})', { n: versoes - 1 })}</button> : null}
    </section>
  );
}

/** Primeira versão guardada: ainda não há o que comparar, então só uma linha (o resto num toque). */
export const PrimeiraVersao = () => (
  <details class="win win-fold changes changes-first">
    <summary class="win-title"><h2 id="changes-h">{t('O que mudou')}</h2><small>{t('versão guardada')}</small></summary>
    <p class="hint">{t('Esta versão do save ficou guardada neste aparelho. Da próxima vez que você abrir o save depois de jogar, o app mostra aqui quem chegou, evoluiu, subiu de nível ou aprendeu golpes.')}</p>
  </details>
);

/** A janela Histórico. `atual` = assinatura do save aberto; `comparando` = id da versão em uso no "O que mudou". */
export const Versoes = ({ lista, atual, comparando, comparar, apagar, fechar }) => (<>
  <BarraDaJanela id="history-title" titulo={t('Histórico')} fechar={fechar} />
  <p class="hint">{t('Cada vez que você abre o save depois de jogar, uma versão fica guardada neste aparelho (até 30).')}</p>
  <ul class="hist">{lista.map(e => {
    const aberta = e.signature === atual, emUso = e.id === comparando;
    return (
      <li key={e.id} class="hist-row">
        <span><b>{quando(e.savedAt)}</b>{aberta || emUso ? <span class="builder-tag">{aberta ? t('atual') : t('comparando')}</span> : null}
          <small>{e.name} · {t('{n} Pokémon', { n: e.total })} · {t('save nº {n}', { n: e.saveIndex })}</small></span>
        {aberta || emUso ? null : <button class="btn btn-ghost btn-small" type="button" onClick={() => comparar(e)}>{t('Comparar')}</button>}
      </li>
    );
  })}</ul>
  <button class="btn btn-ghost btn-small btn-danger" type="button" onClick={apagar}>{t('Apagar o histórico deste save')}</button>
</>);
