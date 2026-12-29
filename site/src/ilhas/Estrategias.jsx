// Guia de estratégias: a lista e a página de cada uma. Os textos já chegam no idioma da página (src/dados/estrategias.js);
// {fire} no meio de um deles vira a etiqueta do tipo.

import { Fragment } from 'preact';
import { GERACOES, na } from '../geracoes.js';
import { useDados, useGeracao } from './estado.js';
import { t } from '../../../src/i18n.js';
import { TIPOS, Desenho } from '../../../src/pecas/base.jsx';
import { EscolhaGeracao, Icone, Mon, Tipo, Vizinhos, link, raiz } from './pecas.jsx';

// O <> faz a frase passar pela troca de nomes do espanhol (src/pecas/nomes-na-tela.js)
const Texto = ({ x }) => <>{x.split(/\{(\w+)\}/).map((p, i) => (i % 2 ? <Tipo key={i} t={p} /> : p))}</>;
/** [tipo da página, endereço, nome], um tipo de Pokémon ou uma frase. */
const Valor = ({ v }) => (Array.isArray(v) ? <a href={link(v[0], v[1])}>{v[2]}</a> : TIPOS.includes(v) ? <Tipo t={v} /> : <span>{v.frase}</span>);
const nomeDe = e => (e[2] ? `${e[1]} (${e[2]})` : e[1]);

export function Lista({ grupos, total }) {
  return (
    <section class="win" aria-labelledby="es-h">
      <div class="win-title"><h1 id="es-h">{t('Estratégias')}</h1><small>{t('{n} estratégias', { n: total })}</small></div>
      <p class="hint">{t('Escolha uma para ver como funciona, quem combina com ela e um exemplo de time.')}</p>
      {grupos.map(([k, nome, l]) => <section key={k} class="es-grupo" aria-labelledby={`es-${k}`}><h2 id={`es-${k}`}>{nome}</h2>
        <ul class="es-cartoes">{l.map(x => <li key={x.url}><a class={`t-${x.tipo}`} href={`${raiz()}estrategias/${x.url}/`}><i><Desenho id={x.icone} px={32} /></i><span><b>{x.nome}</b><small><Texto x={x.curto} /></small></span></a></li>)}</ul></section>)}
    </section>
  );
}

const Linha = ({ rot, v, nota, children }) => <li><b>{Array.isArray(rot) ? <a href={link(rot[0], rot[1])}>{rot[2]}</a> : <Texto x={rot} />}</b>{v ? <strong>{v}</strong> : null}{nota ? <small><Texto x={nota} /></small> : null}{children}</li>;
/** Efeitos e defesas. */
const Fatos = ({ l }) => <ul class="es-linhas">{l.map(([rot, v, nota], i) => <Linha key={i} rot={rot} v={v.length ? v.map((y, j) => <Valor key={j} v={y} />) : null} nota={nota} />)}</ul>;
/** Habilidades, golpes e itens, com alguns dos Pokémon que têm a habilidade. */
const Combinam = ({ titulo, l }) => (l.length ? <section class="dsec"><h2>{titulo}</h2><ul class="es-linhas">{l.map(([rot, v, nota, mons]) => (
  <Linha key={rot[1] + v} rot={rot} v={<Texto x={v} />} nota={nota}>{mons.length ? <span class="es-mons">{mons.map(e => <a key={e[0]} href={link('pokemon', e[0])} aria-label={nomeDe(e)} title={nomeDe(e)}><Icone sprite={e[3]} /></a>)}</span> : null}</Linha>
))}</ul></section> : null);

function Quem({ titulo, l, golpes }) {
  const nomes = golpes.map((x, i) => <Fragment key={i}>{i ? ', ' : ''}<a href={link(x[0], x[1])}>{x[2]}</a></Fragment>);
  return <section class="dsec"><h2>{titulo}</h2>
    {l.length ? <ul class="sp-chips">{l.map(([e, como]) => <li key={e[0]}><Mon e={e}><small>{como}</small></Mon></li>)}</ul> : null}
    {golpes.length ? <p class="hint">{l.length ? t('Sem a habilidade, este golpe faz o mesmo, mas gasta um turno:') : t('Nesta geração, só com o golpe:')} {nomes}</p> : null}
  </section>;
}

const Time = ({ time: [formato, l] }) => (
  <section class="dsec"><h2>{t('Exemplo de time')} <span class="learn-count">{formato === 'duplas' ? t('Duplas') : t('Individual')}</span></h2>
    <p class="hint">{t('Montado pelo savDex para mostrar a ideia. Não é um time de torneio.')}</p>
    <ul class="time-sets es-time">{l.map(([e, item, hab, golpes, papel]) => (
      <li key={e[0]}><h3><Icone sprite={e[3]} /><span><a href={link('pokemon', e[0])}>{nomeDe(e)}</a></span></h3>
        <p>{papel}</p>
        <dl><div><dt>{t('Item')}</dt><dd><a href={link(item[0], item[1])}>{item[2]}</a></dd></div>{hab ? <div><dt>{t('Habilidade')}</dt><dd><a href={link(hab[0], hab[1])}>{hab[2]}</a></dd></div> : null}</dl>
        <ul class="time-golpes">{golpes.map(x => <li key={x[1]}><a href={link(x[0], x[1])}>{x[2]}</a></li>)}</ul></li>
    ))}</ul>
  </section>
);

export function Estrategia({ json }) {
  const d = useDados(json), gs = GERACOES.map(x => x.g).filter(g => g >= d.g);
  const { g, pedida } = useGeracao(gs);
  return (<>
    <Vizinhos tipo="estrategias" url={d.url} viz={d.viz} onde="estreito" />
    <article class="win mon mv-detail">
      <div class={`mon-hero es-topo t-${d.tipo}`}><div><i><Desenho id={d.icone} px={32} /></i><h1>{d.nome}</h1></div><p>{na(d.resumo, g)}</p></div>
      <EscolhaGeracao g={g} pedida={pedida} gs={gs} aviso={t('Este guia começa na geração {de}. Mostrando a {g}.', { de: d.g, g })}><Vizinhos tipo="estrategias" url={d.url} viz={d.viz} onde="largo" /></EscolhaGeracao>
      <div class="es-cols">
        <section class="dsec"><h2>{t('Como jogar')}</h2><ol class="es-passos">{d.passos.map((x, i) => <li key={i}>{x}</li>)}</ol></section>
        <section class="dsec"><h2>{t('O que faz')}</h2><Fatos l={na(d.faz, g)} /></section>
        <div>
          <Quem titulo={d.tituloQuem} {...na(d.quem, g)} />
          <Combinam titulo={t('Habilidades que combinam')} l={na(d.habilidades, g)} />
        </div>
        <div>
          <Combinam titulo={t('Golpes que combinam')} l={na(d.golpes, g)} />
          <Combinam titulo={t('Itens que ajudam')} l={na(d.itens, g)} />
        </div>
      </div>
      <Time time={na(d.time, g)} />
      <div class="es-cols">
        <section class="dsec"><h2>{t('Como se defender')}</h2><Fatos l={na(d.defesa, g)} /></section>
        {d.mudou.length ? <section class="dsec dex-mudou"><h2>{t('O que mudou')}</h2><ol>{d.mudou.map(([de, texto]) => <li key={de} class={de === g ? 'aqui' : undefined}><h3>{t('Geração {n}', { n: de })}</h3><p>{texto}</p></li>)}</ol></section> : null}
      </div>
    </article></>
  );
}
