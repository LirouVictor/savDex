// O resultado do montador e a janela "Escolher equipe". As contas ficam em index.js; a equipe montada, em ai/Telas.jsx.

import { useState } from 'preact/hooks';
import { t } from '../i18n.js';
import { Montada } from '../ai/Telas.jsx';
import { Atalho } from '../pecas/base.jsx';
import { montar } from '../pecas/montar.js';
import { BarraDaJanela, Icone } from '../save/pecas.jsx';
import { refsLine, refTitle, teamChoices } from './index.js';

/**
 * A equipe escolhida numa barra, com o botão das outras, e o resultado dela.
 * @param {object} p `verOutras()` busca as alternativas do plano; `ocupado` = 'trocar' | 'outras' enquanto o app calcula
 */
export function Resultado({ results, i, T, ocupado, escolher, verOutras, ...montada }) {
  const linha = refsLine(results), cur = results[i] || results[0], total = teamChoices(results).length;
  // Com várias equipes, a conta delas fica na janela Escolher equipe
  const topo = linha && !(cur && cur.kind === 'ref' && total > 1) ? <p class="hint builder-head">{linha}</p> : null;
  if (!cur) return <>{topo}<p class="hint">{t('Não deu para montar uma equipe de 6 com os Pokémon deste save.')}</p></>;
  const ref = cur.kind === 'ref';
  // `botoes` = Copiar e Salvar, que são de Montada
  const cabeca = botoes => (<>
    <div class="mt-topo">{ocupado === 'trocar' ? <span class="hint" role="status">{t('Adaptando a equipe')}<span class="dots" aria-hidden="true" /></span> : <>
      <span class="builder-current-name">{ref ? <span class="mt-de">{t('Sua equipe adaptada de:')}</span> : null}{cur.tag ? <span class="builder-tag">{cur.tag}</span> : null}<b>{ref ? refTitle(cur.ref.ref, cur.ref.format) : cur.name}</b>
        {ref ? <small>{cur.name} · {t('{n} dos 6 são seus', { n: cur.ref.owned })}</small> : <small>{t('Equipe montada pelo app')}</small>}</span>
      <div class="mt-botoes">{total > 1 ? <button class="btn btn-small" type="button" onClick={e => escolher(e.currentTarget)}>{t('Trocar equipe ({n})', { n: total })}</button> : null}{botoes}</div></>}
    </div>
    {/* Alternativas da montagem livre: só calcula quando a pessoa pede (no celular, a busca de cada plano leva alguns segundos) */}
    {cur.alt || ref ? null : !cur.alts ? <p class="builder-more"><button class="btn btn-ghost btn-small" type="button" disabled={ocupado === 'outras'} onClick={verOutras}>
      {ocupado === 'outras' ? <>{t('Procurando outras opções')}<span class="dots" aria-hidden="true" /></> : t('Ver outras opções deste plano')}</button></p>
      : !cur.alts.count ? <p class="hint builder-more">{t('Nenhuma outra opção deste plano chega perto desta.')}</p> : null}
  </>);
  return (<>
    {topo}
    <Montada key={i} app topo={cabeca} r={cur.r} byRef={cur.shown} reais={cur.byRef} evolved={cur.evolved} T={T} {...montada} />
  </>);
}

/**
 * Janela "Escolher equipe": filtro por origem e uma linha por equipe, agrupadas por quantos Pokémon da pessoa cada uma
 * tem (6 de 6 primeiro). Sem nota: ela é do app, não do competitivo.
 */
export function EscolherEquipe({ results, i, escolher, fechar }) {
  const [filtro, setFiltro] = useState('');
  const todas = teamChoices(results), n = k => todas.filter(x => x.kind === k).length, refs = todas.some(x => x.kind !== 'free');
  const lista = filtro ? todas.filter(x => x.kind === filtro) : todas;
  const botao = (k, nome, quantas) => <Atalho ligado={filtro === k} onClick={() => setFiltro(k)}>{nome} <small>{quantas}</small></Atalho>;
  return (
    <div class="mon">
      <BarraDaJanela id="detail-title" titulo={t('Escolher equipe')} fechar={fechar} />
      <p class="hint">{refs ? `${refsLine(results)} ` : ''}{refs ? t('Primeiro as equipes com mais Pokémon seus; com o mesmo número, as que a sua versão adaptada mais aproveita e mais mantém da original. Campeãs não passam na frente.') : t('Uma equipe por plano que o seu save comporta.')}</p>
      {n('tour') && n('sample') ? <div class="picker-filters" role="group" aria-label={t('Filtrar')}>{botao('', t('Todas'), todas.length)}{botao('tour', t('Torneios'), n('tour'))}{botao('sample', t('Exemplo'), n('sample'))}</div> : null}
      <ul class="builder-list picker-list">{lista.map((x, k) => (<>
        {/* O cabeçalho de cada grupo; a montagem livre, no fim, sem grupo */}
        {x.owned != null && (!k || x.owned !== lista[k - 1].owned) ? <li key={`g${x.owned}`} class="picker-group">{x.owned === 6 ? t('Você tem os 6') : t('Você tem {n} dos 6', { n: x.owned })}</li> : null}
        <li key={x.key}><button class="builder-pick" type="button" aria-pressed={String(x.key === `r${i}`)} onClick={() => escolher(x.key)}>
          {/* O selo na linha de baixo: vários torneios começam igual, e os nomes precisam ficar alinhados */}
          <span class="builder-pick-name"><b>{x.title}</b>{x.seis ? <span class="mt-seis">{x.seis.map((p, j) => <span key={j} class={`${p.tipo ? `t-${p.tipo}` : ''}${p.meu ? '' : ' falta'}`} title={p.nome}><Icone sp={{ spriteId: p.sprite, hasIcon: false, name: p.nome }} /></span>)}</span> : null}{x.tag || x.sub ? <small>{x.tag ? <><span class="builder-tag">{x.tag}</span> </> : null}{x.sub}</small> : null}</span>
          {x.owned != null ? <b class="builder-pick-owned" title={t('Pokémon seus na equipe')}>{x.owned}/6</b> : null}</button></li>
      </>))}</ul>
    </div>
  );
}
export const desenharEscolha = (dlg, p) => montar(dlg, <EscolherEquipe {...p} />);
