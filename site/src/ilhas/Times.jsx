// Vitrine de times: Mundial (duplas) e finais do Smogon (individual), com filtro por Pokémon.

import { useMemo, useState } from 'preact/hooks';
import { useDados, useLista } from './estado.js';
import { endereco } from '../chave.js';
import { nomesDaBusca, t } from '../../../src/i18n.js';
import { Falha, Icone, Menu, MostrarMais, Tipo, link, semAcento, useAosPoucos, useFiltros } from './pecas.jsx';

const PASSO = 20, ACHADOS = 6;
const FONTES = [['mundial', 'Mundial (duplas)'], ['smogon', 'Smogon (individual)']];
const quantosTimes = n => t(n === 1 ? '1 time' : '{n} times', { n });
const nomeDe = e => (e[2] ? `${e[1]} (${e[2]})` : e[1]);

const Nome = ({ tipo, n }) => <a href={link(tipo, endereco(n))}>{n}</a>;
/** O que a lista do time traz de cada Pokémon. O que ela não traz aparece dito uma vez só, no fim. */
function Sets({ x, chave, marcado }) {
  const { dados, erro, repetir } = useLista('sets-mundial');
  if (erro) return <Falha repetir={repetir} />;
  if (!dados) return <p class="hint" role="status">{t('Carregando os golpes…')}</p>;
  const { u, s } = dados[chave];
  const falta = [[4, 'natureza'], [5, 'EVs'], [6, 'IVs']].filter(([i]) => !s.some(p => p[i])).map(([, n]) => t(n));
  return <>
    <ul class="time-sets">{s.map(([item, hab, tera, golpes, nat, ev, iv], i) => (
      <li key={i} class={x.t[i][0] === marcado ? 'on' : undefined}>
        <h3><Icone sprite={x.t[i][3]} /><span><a href={link('pokemon', x.t[i][5] || x.t[i][0])}>{nomeDe(x.t[i])}</a>{tera ? <small>Tera <Tipo t={tera} /></small> : null}</span></h3>
        <dl>{item ? <div><dt>{t('Item')}</dt><dd><Nome tipo="itens" n={item} /></dd></div> : null}<div><dt>{t('Habilidade')}</dt><dd><Nome tipo="habilidades" n={hab} /></dd></div>
          {nat ? <div><dt>{t('Natureza')}</dt><dd>{nat}</dd></div> : null}{ev ? <div><dt>EVs</dt><dd>{ev}</dd></div> : null}{iv ? <div><dt>IVs</dt><dd>{iv}</dd></div> : null}</dl>
        <ul class="time-golpes">{golpes.map(n => <li key={n}><Nome tipo="golpes" n={n} /></li>)}</ul>
      </li>
    ))}</ul>
    <p class="hint">{falta.length ? `${t('Este time não teve {falta} publicados.', { falta: falta.join(', ').replace(/, ([^,]*)$/, ` ${t('nem')} $1`) })} ` : ''}<a href={u} target="_blank" rel="noopener">{t('Lista original')}</a></p>
  </>;
}
/** `chave` = o time tem sets publicados (Mundial). */
const Time = ({ x, marcado, chave }) => {
  const [aberto, setAberto] = useState(false);
  return <li class="time">
    <div class="time-topo"><span class={`time-pos${x.p === 1 ? ' um' : ''}`}>{t('{n}º', { n: x.p })}</span>
      <span class="time-quem"><b>{x.n}</b><small>{x.d}</small></span>
      {x.u ? <a href={x.u} target="_blank" rel="noopener">Replay</a> : null}</div>
    <ul class="time-seis">{x.t.map((e, i) => <li key={i}><a href={link('pokemon', e[5] || e[0])} class={e[0] === marcado ? 'on' : undefined} aria-label={nomeDe(e)} title={nomeDe(e)}><Icone sprite={e[3]} /></a></li>)}</ul>
    {chave ? <button type="button" class="btn btn-ghost btn-small time-abrir" aria-expanded={String(aberto)} aria-label={t('Golpes e itens do time de {nome}', { nome: x.n })} onClick={() => setAberto(!aberto)}>{aberto ? t('Fechar') : t('Golpes e itens')}</button> : null}
    {aberto ? <Sets x={x} chave={chave} marcado={marcado} /> : null}
  </li>;
};

/** Campo para escolher um Pokémon, só entre os que aparecem nos times. */
function Escolha({ times, atual, escolher }) {
  const [q, setQ] = useState('');
  const todos = useMemo(() => {
    const m = new Map();
    for (const x of times) for (const e of new Map(x.t.map(p => [p[0], p])).values()) { const a = m.get(e[0]) || { e, n: 0 }; a.n++; m.set(e[0], a); }
    return [...m.values()].sort((a, b) => b.n - a.n);
  }, [times]);
  if (atual) {
    const e = todos.find(x => x.e[0] === atual)?.e;
    return <div class="time-escolhido">{e ? <Icone sprite={e[3]} /> : null}<b>{e ? e[1] : atual}</b><button type="button" class="pdx-qchip" onClick={() => escolher('')}>{t('Limpar')}</button></div>;
  }
  const termo = semAcento(q).trim();
  const achados = todos.filter(x => !termo || semAcento(nomesDaBusca(nomeDe(x.e))).includes(termo)).slice(0, ACHADOS);
  return <>
    <label class="sr" for="busca">{t('Pokémon no time')}</label>
    <input id="busca" type="search" placeholder={t('Pokémon no time')} autocomplete="off" enterkeyhint="search" value={q} onInput={e => setQ(e.currentTarget.value)} />
    {termo && !achados.length ? <p class="hint" role="status">{t('Nenhum time daqui tem esse Pokémon.')}</p> : null}
    {achados.length ? <><p class="time-mais">{termo ? t('Encontrados') : t('Mais usados')}</p><ul class="sp-chips time-usados">{achados.map(({ e, n }) => (
      <li key={e[0]}><button type="button" class="sp-chip" onClick={() => { setQ(''); escolher(e[0]); }}><Icone sprite={e[3]} /><span><b>{nomeDe(e)}</b><small>{quantosTimes(n)}</small></span></button></li>
    ))}</ul></> : null}
  </>;
}

export default function Times({ mundial }) {
  const doMundial = useDados(mundial);
  const [f, mudar] = useFiltros({ de: 'mundial', grupo: '', pokemon: '', jogador: '' });
  const noSmogon = f.de === 'smogon';
  const baixado = useLista('times-smogon', noSmogon);
  const fonte = noSmogon ? baixado.dados : doMundial;
  const doGrupo = useMemo(() => (fonte ? fonte.times.filter(x => (!f.grupo || x.g === f.grupo) && (!f.jogador || x.n === f.jogador)) : []), [fonte, f.grupo, f.jogador]);
  const l = f.pokemon ? doGrupo.filter(x => x.t.some(e => e[0] === f.pokemon)) : doGrupo;
  const [n, mais] = useAosPoucos(l.length, JSON.stringify(f), PASSO);
  const grupos = fonte ? fonte.grupos : [];
  const partes = grupos.filter(([k]) => l.slice(0, n).some(x => x.g === k));
  const mostra = l.slice(0, n);
  return <>
    <section class="win" aria-labelledby="times-h">
      <div class="win-title"><h1 id="times-h">{t('Times')}</h1>{fonte ? <small>{quantosTimes(l.length)}</small> : null}</div>
      <div class="bt-tabs time-fontes" role="group" aria-label={t('De onde são os times')}>{FONTES.map(([k, nome]) => <button key={k} type="button" aria-pressed={String(f.de === k)} aria-selected={String(f.de === k)} onClick={() => mudar({ de: k, grupo: '', jogador: '' })}>{t(nome)}</button>)}</div>
      <div class="search-form time-form">
        <Menu aria-label={noSmogon ? t('Formato') : t('Ano')} valor={f.grupo} mudar={grupo => mudar({ grupo })} opcoes={[['', noSmogon ? t('Todos os formatos') : t('Todos os anos')], ...grupos]} />
        {f.jogador ? <div class="time-escolhido"><b>{t('Times de {nome}', { nome: f.jogador })}</b><button type="button" class="pdx-qchip" onClick={() => mudar({ jogador: '' })}>{t('Limpar')}</button></div> : null}
        <Escolha times={doGrupo} atual={f.pokemon} escolher={pokemon => mudar({ pokemon })} />
      </div>
    </section>
    {noSmogon && baixado.erro ? <Falha repetir={baixado.repetir} /> : null}
    {!fonte && !baixado.erro ? <p class="hint" role="status">{t('Carregando os times…')}</p> : null}
    {fonte && !l.length ? <p class="hint">{t('Nenhum time com esses filtros.')}</p> : null}
    {noSmogon ? <ul class="times">{mostra.map((x, i) => <Time key={i} x={x} marcado={f.pokemon} />)}</ul>
      : partes.map(([k, nome, url]) => <section key={k} aria-labelledby={`g-${k}`}><div class="time-grupo"><h2 id={`g-${k}`}>{nome}</h2><a href={url} target="_blank" rel="noopener" aria-label={t('Fonte: Victory Road, {nome}', { nome })}>{t('Fonte')}</a></div>
        <ul class="times">{mostra.filter(x => x.g === k).map(x => <Time key={x.p} x={x} marcado={f.pokemon} chave={`${k}-${x.p}`} />)}</ul></section>)}
    <MostrarMais n={n} total={l.length} mais={mais} passo={PASSO} />
    <p class="hint">{noSmogon ? t('Campeões e vices de finais de torneio do Smogon na geração 9, conferidos no replay da final. O replay não mostra o set inteiro, então aqui fica só a equipe.') : t('Fase final do Mundial, divisão Masters. Colocações, equipes e listas do Victory Road. Natureza, EVs e IVs só aparecem quando a lista do time traz.')}</p>
  </>;
}
