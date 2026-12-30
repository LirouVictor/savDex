// Funções dos Pokémon no time: o guia (lista e página de cada uma) e, na página de um Pokémon, as etiquetas do
// topo, a janela delas e o cartão da aba Competitivo. Os textos já chegam no idioma da página (src/dados/funcoes.js).

import { useEffect, useRef } from 'preact/hooks';
import { nomeForma, t } from '../../../src/i18n.js';
import { Desenho } from '../../../src/pecas/base.jsx';
import { na } from '../geracoes.js';
import { useDados, useGeracao } from './estado.js';
import { EscolhaGeracao, Icone, Vizinhos, link, raiz } from './pecas.jsx';

/** No topo das duas listas: o guia de estratégias e o de funções são duas metades da mesma parte da Dex. */
export const AbasDoGuia = ({ atual }) => (
  <nav class="guia-abas" aria-label={t('Guias')}>{[['estrategias', t('Estratégias'), 'plano'], ['funcoes', t('Funções'), 'alvo']].map(([k, nome, ico]) => (
    <a key={k} class="btn btn-ghost" href={`${raiz()}${k}/`} aria-current={k === atual ? 'page' : undefined}><Desenho id={ico} /> {nome}</a>))}</nav>
);

/** O mesmo desenho da lista de Estratégias, sem a cor de tipo, que aqui não diria nada. */
export function Lista({ grupos, total }) {
  return (
    <section class="win" aria-labelledby="fn-h">
      <div class="win-title"><h1 id="fn-h">{t('Funções')}</h1><small>{t('{n} funções', { n: total })}</small></div>
      <p class="hint">{t('O trabalho de cada Pokémon no time. Um mesmo Pokémon pode ter mais de um.')}</p>
      {grupos.map(([k, nome, l]) => <section key={k} class="es-grupo" aria-labelledby={`fn-${k}`}><h2 id={`fn-${k}`}>{nome}</h2>
        <ul class="es-cartoes fn-lista">{l.map(x => <li key={x.url}><a href={`${raiz()}funcoes/${x.url}/`}><i><Desenho id={x.icone} px={32} /></i><span><b>{x.nome}</b><small>{x.curto}</small></span></a></li>)}</ul></section>)}
    </section>
  );
}

const nomeCurto = e => (e[2] ? `${e[1]} (${nomeForma(e[2])})` : e[1]);
const Exemplo = ({ x: [e, tipo, mostra] }) => (
  <li><a class={`t-${tipo}`} href={link('pokemon', e[0])}><Icone sprite={e[3]} /><b>{nomeCurto(e)}</b><small>{typeof mostra === 'number' ? t('{n}% usam', { n: mostra }) : mostra}</small></a></li>
);
/** De onde vêm as porcentagens. */
const Fonte = ({ formato, mes }) => <p class="hint">{t('Quantos usam cada opção no formato {formato}. Estatísticas do Smogon, {mes}.', { formato, mes })}</p>;

export function Funcao({ json }) {
  const d = useDados(json), { g, pedida } = useGeracao(d.gs), [formato, mes] = na(d.fonte, g);
  return (<>
    <Vizinhos tipo="funcoes" url={d.url} viz={d.viz} onde="estreito" />
    <article class="win mon mv-detail">
      <div class="mon-hero es-topo fn-topo"><div><i><Desenho id={d.icone} px={32} /></i><h1>{d.nome}</h1></div><p>{d.resumo}</p></div>
      <EscolhaGeracao g={g} pedida={pedida} gs={d.gs} aviso={t('Não temos dados desta função na geração {pedida}. Mostrando a {g}.', { pedida, g })}><Vizinhos tipo="funcoes" url={d.url} viz={d.viz} onde="largo" /></EscolhaGeracao>
      <div class="es-cols">
        <section class="dsec"><h2>{t('Na prática')}</h2><ol class="fn-cena">{na(d.cena, g).map(([e, tipo, titulo, frase], i) => (
          <li key={i} class={`t-${tipo}`}><Icone sprite={e[3]} /><span><b>{i + 1}. {titulo}</b>{frase}</span></li>))}</ol></section>
        <section class="dsec"><h2>{t('Seu time precisa de um?')}</h2><ul class="fn-sinais">
          {na(d.sinais, g).map(x => <li key={x}><Desenho id="check" diz={t('Sim, se:')} /><span>{x}</span></li>)}
          {na(d.cuidado, g).map(x => <li key={x} class="cuidado"><Desenho id="aviso" diz={t('Cuidado:')} /><span>{x}</span></li>)}</ul></section>
      </div>
      <section class="dsec fn-parte"><h2>{t('Jeitos de cumprir essa função')}</h2>
        <div class="fn-jeitos">{na(d.jeitos, g).map(([titulo, frase, l]) => <div key={titulo}><h3>{titulo}</h3><p>{frase}</p><ul>{l.map(x => <Exemplo key={x[0][0]} x={x} />)}</ul></div>)}</div>
        <Fonte formato={formato} mes={mes} /></section>
    </article></>);
}

const MAX = 3;
/** As funções principais, no topo da página. `resto` = o que o "+N" abre. Quem só tem as de "às vezes" ganha um atalho para elas. */
export function Etiquetas({ f, abrir, resto }) {
  if (!f) return null;
  const l = f.l.filter(x => x.principal).slice(0, MAX), n = f.l.length - l.length;
  return <div class="fn-etiquetas" role="group" aria-label={t('Funções no time')}>
    {l.map(x => <button key={x.url} type="button" aria-haspopup="dialog" onClick={() => abrir(x)}><Desenho id={x.icone} /> {x.nome}</button>)}
    {!l.length ? <button type="button" onClick={resto}><Desenho id="alvo" /> {t(n === 1 ? '1 função às vezes' : '{n} funções às vezes', { n })}</button>
      : n ? <button type="button" aria-label={t(n === 1 ? 'Ver mais 1 função' : 'Ver mais {n} funções', { n })} onClick={resto}>+{n}</button> : null}</div>;
}

const Motivo = ({ m: [tipo, url, nome, pct, nota] }) => <li><b>{tipo ? <a href={link(tipo, url)}>{nome}</a> : nome}</b>{pct != null ? <strong>{pct}%</strong> : null}<small>{nota}</small></li>;
/** Por que o Pokémon tem a função. `x` = a função tocada; null fecha. */
export function JanelaDaFuncao({ x, f, nome, fechar }) {
  const el = useRef(null);
  useEffect(() => { if (x) el.current.showModal(); }, [x]);
  return <dialog ref={el} class="win sheet page-sheet fn-janela" aria-labelledby="fn-t" onClose={fechar} onClick={e => { if (e.target === el.current) el.current.close(); }}>{x ? <>
    <button class="btn btn-ghost btn-icon close" type="button" aria-label={t('Fechar')} onClick={() => el.current.close()}><Desenho id="x" /></button>
    <h2 class="pixel" id="fn-t"><i class="fn-ico"><Desenho id={x.icone} px={32} /></i>{x.nome}</h2>
    <p>{x.resumo}</p>
    <h3>{t('Por que {nome}', { nome })}</h3>
    <ul class="es-linhas">{x.motivos.map(m => <Motivo key={m[2]} m={m} />)}</ul>
    <Fonte formato={f.formato} mes={f.mes} />
    <a class="btn" href={`${raiz()}funcoes/${x.url}/`}>{t('Ver a função')}</a></> : null}</dialog>;
}

const Linha = ({ x }) => {
  const [, , nome, pct, nota] = x.motivos[0], oque = pct == null ? nome : `${nome}, ${pct}%`;
  return <li><a href={`${raiz()}funcoes/${x.url}/`}><i class="fn-ico"><Desenho id={x.icone} px={x.principal ? 32 : 16} /></i><span><b>{x.nome}</b><small>{x.principal ? `${oque}. ${nota}` : oque}</small></span></a></li>;
};
/** Todas as funções, das que quase todos usam às de vez em quando. */
export function CartaoDeFuncoes({ f }) {
  if (!f) return null;
  const sim = f.l.filter(x => x.principal), talvez = f.l.filter(x => !x.principal);
  return <section class="dsec fn-cartao" id="funcoes" tabindex="-1"><h2>{t('Funções no time')}</h2>
    {sim.length ? <ul>{sim.map(x => <Linha key={x.url} x={x} />)}</ul> : null}
    {talvez.length ? <><h3>{sim.length ? t('Às vezes também') : t('Às vezes')}</h3><ul class="fn-talvez">{talvez.map(x => <Linha key={x.url} x={x} />)}</ul></> : null}
    <Fonte formato={f.formato} mes={f.mes} /></section>;
}
