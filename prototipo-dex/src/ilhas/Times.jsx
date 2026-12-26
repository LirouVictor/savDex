// Vitrine de times: Mundial (duplas) e finais do Smogon (individual), com filtro por Pokémon.

import { useMemo, useState } from 'preact/hooks';
import { useDados, useLista } from './estado.js';
import { Falha, Icone, MostrarMais, link, semAcento, useAosPoucos, useFiltros } from './pecas.jsx';

const PASSO = 20, ACHADOS = 6;
const FONTES = [['mundial', 'Mundial (duplas)'], ['smogon', 'Smogon (individual)']];
const nomeDe = e => (e[2] ? `${e[1]} (${e[2]})` : e[1]);

const Time = ({ x, marcado }) => (
  <li class="time">
    <div class="time-topo"><span class={`time-pos${x.p === 1 ? ' um' : ''}`}>{x.p}º</span>
      <span class="time-quem"><b>{x.n}</b><small>{x.d}</small></span>
      {x.u ? <a href={x.u} target="_blank" rel="noopener">Replay</a> : null}</div>
    <ul class="time-seis">{x.t.map((e, i) => <li key={i}><a href={link('pokemon', e[0])} class={e[0] === marcado ? 'on' : undefined} aria-label={nomeDe(e)} title={nomeDe(e)}><Icone sprite={e[3]} /></a></li>)}</ul>
  </li>
);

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
    return <div class="time-escolhido">{e ? <Icone sprite={e[3]} /> : null}<b>{e ? e[1] : atual}</b><button type="button" class="pdx-qchip" onClick={() => escolher('')}>Limpar</button></div>;
  }
  const termo = semAcento(q).trim();
  const achados = todos.filter(x => !termo || semAcento(nomeDe(x.e)).includes(termo)).slice(0, ACHADOS);
  return <>
    <label class="sr" for="busca">Pokémon no time</label>
    <input id="busca" type="search" placeholder="Pokémon no time" autocomplete="off" enterkeyhint="search" value={q} onInput={e => setQ(e.currentTarget.value)} />
    {termo && !achados.length ? <p class="hint" role="status">Nenhum time daqui tem esse Pokémon.</p> : null}
    {achados.length ? <><p class="time-mais">{termo ? 'Encontrados' : 'Mais usados'}</p><ul class="sp-chips">{achados.map(({ e, n }) => (
      <li key={e[0]}><button type="button" class="sp-chip" onClick={() => { setQ(''); escolher(e[0]); }}><Icone sprite={e[3]} icone={e[4]} /><span><b>{nomeDe(e)}</b><small>{n} {n === 1 ? 'time' : 'times'}</small></span></button></li>
    ))}</ul></> : null}
  </>;
}

export default function Times({ mundial }) {
  const doMundial = useDados(mundial);
  const [f, mudar] = useFiltros({ de: 'mundial', grupo: '', pokemon: '' });
  const noSmogon = f.de === 'smogon';
  const baixado = useLista('times-smogon', noSmogon);
  const fonte = noSmogon ? baixado.dados : doMundial;
  const doGrupo = useMemo(() => (fonte ? fonte.times.filter(x => !f.grupo || x.g === f.grupo) : []), [fonte, f.grupo]);
  const l = f.pokemon ? doGrupo.filter(x => x.t.some(e => e[0] === f.pokemon)) : doGrupo;
  const [n, mais] = useAosPoucos(l.length, JSON.stringify(f), PASSO);
  const grupos = fonte ? fonte.grupos : [];
  const partes = grupos.filter(([k]) => l.slice(0, n).some(x => x.g === k));
  const mostra = l.slice(0, n);
  return <>
    <section class="win" aria-labelledby="times-h">
      <div class="win-title"><h1 id="times-h">Times</h1>{fonte ? <small>{l.length} {l.length === 1 ? 'time' : 'times'}</small> : null}</div>
      <div class="bt-tabs time-fontes" role="group" aria-label="De onde são os times">{FONTES.map(([k, nome]) => <button key={k} type="button" aria-pressed={String(f.de === k)} aria-selected={String(f.de === k)} onClick={() => mudar({ de: k, grupo: '' })}>{nome}</button>)}</div>
      <div class="search-form time-form">
        <select aria-label={noSmogon ? 'Formato' : 'Ano'} value={f.grupo} onChange={e => mudar({ grupo: e.currentTarget.value })}>
          <option value="">{noSmogon ? 'Todos os formatos' : 'Todos os anos'}</option>{grupos.map(([k, nome]) => <option key={k} value={k}>{nome}</option>)}
        </select>
        <Escolha times={doGrupo} atual={f.pokemon} escolher={pokemon => mudar({ pokemon })} />
      </div>
    </section>
    {noSmogon && baixado.erro ? <Falha repetir={baixado.repetir} /> : null}
    {!fonte && !baixado.erro ? <p class="hint" role="status">Carregando os times…</p> : null}
    {fonte && !l.length ? <p class="hint">Nenhum time com esses filtros.</p> : null}
    {noSmogon ? <ul class="times">{mostra.map((x, i) => <Time key={i} x={x} marcado={f.pokemon} />)}</ul>
      : partes.map(([k, nome, url]) => <section key={k} aria-labelledby={`g-${k}`}><div class="time-grupo"><h2 id={`g-${k}`}>{nome}</h2><a href={url} target="_blank" rel="noopener" aria-label={`Fonte: Victory Road, ${nome}`}>Fonte</a></div>
        <ul class="times">{mostra.filter(x => x.g === k).map(x => <Time key={x.p} x={x} marcado={f.pokemon} />)}</ul></section>)}
    <MostrarMais n={n} total={l.length} mais={mais} passo={PASSO} />
    <p class="hint">{noSmogon ? 'Campeões e vices de finais de torneio do Smogon na geração 9, conferidos no replay da final.' : 'Fase final do Mundial, divisão Masters. Colocações e equipes do Victory Road, onde estão os golpes, itens e EVs publicados.'}</p>
  </>;
}
