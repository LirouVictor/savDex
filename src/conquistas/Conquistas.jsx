// As conquistas na página do save (as mais perto de ganhar) e na janela, com todas e o detalhe de cada uma.

import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { num, t } from '../i18n.js';
import { Desenho, MostrarMais, Tipo, useAosPoucos } from '../pecas/base.jsx';
import { TIPOS } from '../pecas/tipos.js';
import { BarraDaJanela, CartaoDaEquipe, ondeEsta } from '../save/pecas.jsx';
import { maisPerto } from './contas.js';
import { REDONDO, tracos } from './icones.js';

/** O ícone na medalha da cor do grupo. Os dois desenhos vão juntos, e o CSS mostra o do estilo ligado. */
const Medalha = ({ id }) => (
  <span class="cq-medalha" aria-hidden="true">
    <svg viewBox="0 0 16 16" class="cq-px" shape-rendering="crispEdges"><path fill="currentColor" d={tracos(id, '#')} /><path fill="var(--a)" d={tracos(id, '+')} /></svg>
    <svg viewBox="0 0 24 24" class="cq-rd" dangerouslySetInnerHTML={{ __html: REDONDO[id] }} />
  </span>
);
const cores = c => `--g:${c.cor};--a:${c.tom}`;
const Trofeus = ({ c }) => (
  <span class="cq-trofeus"><span class="sr">{t('{n} de {total} troféus', { n: c.ganhas, total: c.metas.length })}</span>
    {c.metas.map((_, i) => <Desenho key={i} id="trofeu" class={i < c.ganhas ? undefined : 'falta'} />)}</span>
);

export const Linha = ({ c, abrir }) => (
  <li><button type="button" class={`cq${c.ganhas ? '' : ' zero'}`} style={cores(c)} onClick={e => abrir(c.id, e.currentTarget)}>
    <Medalha id={c.id} />
    <span class="cq-texto"><span class="cq-nome"><b>{c.nome}</b><Trofeus c={c} /></span>
      {c.meta == null ? <><span class="cq-completa"><Desenho id="check" />{t('Completa')}</span><small>{c.conta}</small></>
        : <><small>{c.pede}</small><span class="cq-prog"><i aria-hidden="true"><b style={`width:${Math.min(100, 100 * c.tem / c.meta)}%`} /></i><span>{t('{n} de {total}', { n: num(c.tem), total: num(c.meta) })}</span></span></>}
    </span></button></li>
);

const Total = ({ c }) => (
  <div class="cq-total"><b>{c.ganhas}<small>/{c.total}</small></b><i aria-hidden="true"><span style={`width:${100 * c.ganhas / c.total}%`} /></i></div>
);

export function QuadroDasConquistas({ c, ver }) {
  if (!c) return null;
  const perto = maisPerto(c.todas);
  return (
    <section class="win" id="conquistas-win" aria-labelledby="conquistas-h">
      <div class="win-title"><h2 id="conquistas-h">{t('Conquistas')}</h2><small>{t('troféus')}</small></div>
      <Total c={c} />
      {perto.length ? <><p class="hint">{t('Mais perto de ganhar')}</p><ul class="cq-lista cq-perto">{perto.map(x => <Linha key={x.id} c={x} abrir={(id, el) => ver(el, id)} />)}</ul></>
        : <p class="hint">{t('Você ganhou todos os troféus.')}</p>}
      <button class="btn btn-ghost cq-botao" type="button" onClick={e => ver(e.currentTarget)}><Desenho id="trofeu" /><span>{t('Ver todas')}</span></button>
    </section>
  );
}

function situacao(c) {
  if (c.guardado) return t('Agora: {conta}. Os troféus que você já ganhou ficam guardados neste aparelho.', { conta: c.conta });
  return c.meta == null ? c.conta : t('{conta}. Próximo troféu: {pede}.', { conta: c.conta, pede: c.pede });
}

/** As metas, quem do save conta e o que falta. */
export function Detalhe({ c, abrir }) {
  const quem = c.quem || [], [n, mais] = useAosPoucos(quem.length, c.id, 24);
  return (<>
    <div class="cq-metas">{c.metas.map((m, i) => (
      <div key={m} class={i < c.ganhas ? undefined : 'falta'}><Desenho id="trofeu" px={22} />{c.partes && c.partes[i] ? <span>{c.partes[i]}%<small>{num(m)}</small></span> : <span>{num(m)}</span>}<span class="sr">{i < c.ganhas ? t('Ganho') : t('Falta')}</span></div>))}</div>
    {c.diz ? <p class="hint">{c.diz}</p> : null}
    {c.falta && c.falta.length ? <><h3>{t('Faltam')}</h3>
      <p class="cq-falta">{c.falta.map(x => (TIPOS.includes(x) ? <Tipo key={x} t={x} /> : <span key={x} class="chip">{x}</span>))}</p></> : null}
    {quem.length ? <><h3>{t('Quem conta')}</h3>
      <ul class="party-grid builder-grid">{quem.slice(0, n).map((m, i) => <li key={i} class="ref-tile"><CartaoDaEquipe m={m} abrir={(x, b) => abrir(x, b, quem)} /><small class="ref-tile-status">{ondeEsta(m)}</small></li>)}</ul>
      <MostrarMais n={n} total={quem.length} mais={mais} passo={24} /></> : null}
  </>);
}

export function JanelaDasConquistas({ c, id = null, janela, abrir, compartilhar, fechar }) {
  const [aberta, setAberta] = useState(id), rolagem = useRef(0), x = c.todas.find(y => y.id === aberta);
  // O detalhe começa no topo, e voltar para a lista cai onde ela estava
  useLayoutEffect(() => { if (janela) janela.scrollTop = x ? 0 : rolagem.current; }, [aberta]);
  if (x) {
    return (
      <div class={`cq-detalhe${x.ganhas ? '' : ' zero'}`} style={cores(x)}>
        <div class="sheet-bar janela-bar"><button class="btn btn-ghost btn-icon" type="button" aria-label={t('Ver todas')} onClick={() => setAberta(null)}><Desenho id="esq" /></button>
          <button class="btn btn-ghost btn-icon close" type="button" aria-label={t('Fechar')} onClick={fechar}><Desenho id="x" /></button></div>
        <div class="cq-topo"><Medalha id={x.id} /><h2 id="cq-title">{x.nome}</h2><p>{situacao(x)}</p></div>
        <Detalhe c={x} abrir={abrir} />
      </div>
    );
  }
  return (<>
    <BarraDaJanela id="cq-title" titulo={t('Conquistas')} fechar={fechar} />
    <div class="cq-todas"><Total c={c} />
      <button class="btn cq-botao" type="button" onClick={e => compartilhar(e.currentTarget)}>{t('Compartilhar')}</button>
      <div class="cq-grupos">{c.grupos.filter(g => g.lista.length).map(g => (
        <section key={g.id} aria-labelledby={`cq-${g.id}`}>
          <div class="cq-grupo"><h3 id={`cq-${g.id}`}>{g.nome}</h3><small>{t('{n} de {total}', { n: g.lista.reduce((a, y) => a + y.ganhas, 0), total: g.lista.reduce((a, y) => a + y.metas.length, 0) })}</small></div>
          <ul class="cq-lista">{g.lista.map(y => <Linha key={y.id} c={y} abrir={k => { rolagem.current = janela ? janela.scrollTop : 0; setAberta(k); }} />)}</ul>
        </section>))}</div>
    </div>
  </>);
}
