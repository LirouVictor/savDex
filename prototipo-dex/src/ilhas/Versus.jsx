// Versus: dois Pokémon lado a lado, com os valores da geração escolhida.

import { useEffect, useMemo, useState } from 'preact/hooks';
import { danoRecebido, tiposEm } from '../dados/dano.js';
import { endereco } from '../chave.js';
import { ATUAL, GERACOES, na } from '../geracoes.js';
import { useGeracao, useLista } from './estado.js';
import { EscolhaGeracao, Falha, Icone, Tipo, link, semAcento, soma } from './pecas.jsx';

const STATS = ['HP', 'Atk', 'Def', 'SpA', 'SpD', 'Spe'];
const RESULTADOS = 30;
const nomeDe = x => (x.forma ? `${x.nome} (${x.forma})` : x.nome);
const ler = ([k, nome, forma, sprite, icone, gs, v]) => ({ k, nome, forma, sprite, icone, gs, v });

function Escolher({ todos, fora, pegar, rotulo }) {
  const [q, setQ] = useState('');
  const achados = useMemo(() => {
    const t = semAcento(q).split(/\s+/).filter(Boolean);
    return t.length ? todos.filter(x => x.k !== fora && t.every(y => semAcento(`${x.nome} ${x.forma || ''}`).includes(y))) : [];
  }, [q, todos, fora]);
  return (
    <div class="search-form dex-vs-busca">
      <label for="vs-busca">{rotulo}</label>
      <input id="vs-busca" type="search" placeholder="Nome do Pokémon" autocomplete="off" enterkeyhint="search" value={q} onInput={e => setQ(e.currentTarget.value)} />
      {q.trim() && !achados.length ? <p class="hint" role="status">Nenhum Pokémon com esse nome.</p> : null}
      <ul class="sp-chips">{achados.slice(0, RESULTADOS).map(x => (
        <li key={x.k}><button type="button" class="sp-chip" onClick={() => { setQ(''); pegar(x.k); }}><Icone sprite={x.sprite} icone={x.icone} /><span><b>{x.nome}</b>{x.forma ? <small>{x.forma}</small> : null}</span></button></li>
      ))}</ul>
      {achados.length > RESULTADOS ? <p class="hint">Mostrando {RESULTADOS} de {achados.length}. Escreva mais para achar o seu.</p> : null}
    </div>
  );
}

const Cabeca = ({ x, tipos, trocar }) => (
  <div class="dex-vs-cab">
    <a class="cmp-head" href={link('pokemon', x.k.replace('.', '-'))}><Icone sprite={x.sprite} icone={x.icone} /><b>{x.nome}</b>{x.forma ? <small>{x.forma}</small> : null}
      <span class="cmp-types">{tipos.map(t => <Tipo key={t} t={t} />)}</span></a>
    <button type="button" class="btn btn-ghost btn-small" aria-label={`Trocar ${nomeDe(x)}`} onClick={trocar}>Trocar</button>
  </div>
);
const Num = ({ x, y }) => <td class={`num${x > y ? ' cmp-hi' : ''}`}>{x}{x > y ? <span class="sr"> (maior)</span> : null}</td>;
const Barra = ({ x, lado }) => <td class={`cmp-bar ${lado}`}><div class="bar"><i style={`width:${Math.round(Math.min(1, x / 255) * 100)}%;--h:${Math.round(Math.min(1, x / 150) * 120)}`} /></div></td>;
const VEZES = { 0.5: '½×', 0.25: '¼×', 0.125: '⅛×' };
const Vezes = ({ x }) => (x == null ? <span class="cmp-n">1×</span> : <span class={`mu-x ${x > 1 ? 'weak' : x > 0 ? 'resist' : 'immune'}`}>{VEZES[x] || `${x}×`}</span>);
const porTipo = (tipos, g) => new Map(danoRecebido(tipos, null, g)[''].flatMap(([x, l]) => l.map(t => [t, x])));

function Dano({ a, b, g }) {
  const ma = porTipo(a, g), mb = porTipo(b, g);
  const todos = tiposEm(g).filter(t => ma.has(t) || mb.has(t));
  const muda = todos.filter(t => ma.get(t) !== mb.get(t)), igual = todos.filter(t => ma.get(t) === mb.get(t));
  const Tabela = ({ l }) => <table class="cmp-mu"><tbody>{l.map(t => <tr key={t}><td><Vezes x={ma.get(t)} /></td><th scope="row"><Tipo t={t} /></th><td><Vezes x={mb.get(t)} /></td></tr>)}</tbody></table>;
  return (
    <section class="dsec"><h2>Dano recebido</h2>
      {muda.length ? <Tabela l={muda} /> : <p class="hint">Recebem o mesmo dano de todos os tipos.</p>}
      {igual.length ? <details class="cmp-same"><summary>Iguais nos dois ({igual.length})</summary><Tabela l={igual} /></details> : null}
      <p class="hint">Só pelos tipos; não conta habilidade nem item.</p></section>
  );
}

function Lado({ a, b, g, trocar }) {
  // Sem geração em comum, cada um mostra os valores da última em que existe
  const de = x => na(x.v, x.gs.includes(g) ? g : Math.max(...x.gs));
  const [ta, sa, ha] = de(a), [tb, sb, hb] = de(b);
  const linhas = STATS.map((n, i) => [g === 1 && i === 3 ? 'Special' : n, sa[i], sb[i]]).filter((_, i) => !(g === 1 && i === 4));
  const habs = l => (l && l.length ? l.map((n, i) => <span key={n}>{i ? <br /> : null}<a href={link('habilidades', endereco(n))}>{n}</a></span>) : '—');
  const tot = [soma(sa, g), soma(sb, g)];
  return (
    <div class="cmp">
      <div class="cmp-heads"><Cabeca x={a} tipos={ta} trocar={() => trocar('a')} /><span class="cmp-x" aria-hidden="true">VS</span><Cabeca x={b} tipos={tb} trocar={() => trocar('b')} /></div>
      <section class="dsec"><h2>Stats base</h2>
        <table class="stats cmp-stats"><tbody>
          {linhas.map(([n, x, y]) => <tr key={n}><Barra x={x} lado="l" /><Num x={x} y={y} /><th scope="row">{n}</th><Num x={y} y={x} /><Barra x={y} lado="r" /></tr>)}
          <tr class="pdx-total"><td /><Num x={tot[0]} y={tot[1]} /><th scope="row">Total</th><Num x={tot[1]} y={tot[0]} /><td /></tr>
        </tbody></table></section>
      {g >= 3 ? <section class="dsec"><h2>Habilidades</h2><div class="cmp-abs"><p>{habs(ha)}</p><p>{habs(hb)}</p></div></section> : null}
      <Dano a={ta} b={tb} g={g} />
    </div>
  );
}

export default function Versus() {
  const { dados, erro, repetir } = useLista('versus');
  const todos = useMemo(() => (dados || []).map(ler), [dados]);
  const [par, setPar] = useState({ a: '', b: '' });
  useEffect(() => { const q = new URLSearchParams(location.search); setPar({ a: q.get('a') || '', b: q.get('b') || '' }); }, []);
  const mudar = m => {
    const novo = { ...par, ...m };
    setPar(novo);
    const q = new URLSearchParams(Object.entries(novo).filter(([, v]) => v));
    history.replaceState(history.state, '', q.size ? `?${q}` : location.pathname);
  };
  const a = todos.find(x => x.k === par.a), b = todos.find(x => x.k === par.b);
  const todas = GERACOES.map(x => x.g);
  const comuns = todas.filter(g => [a, b].every(x => !x || x.gs.includes(g)));
  const { g, pedida } = useGeracao(comuns.length ? comuns : [ATUAL]);
  return (
    <section class="win dex-vs" aria-labelledby="vs-h">
      <div class="win-title"><h1 id="vs-h">Versus</h1></div>
      {a && b && !comuns.length ? <p class="hint">Os dois nunca existiram na mesma geração. Cada um aparece com os valores da última em que existiu.</p>
        : <EscolhaGeracao g={g} pedida={dados ? pedida : null} gs={comuns.length ? comuns : [ATUAL]} oque={a && b ? 'Este par' : 'Este Pokémon'} />}
      {erro ? <Falha repetir={repetir} /> : !dados ? <p class="hint" role="status">Carregando os Pokémon…</p> : null}
      {dados && a && b ? <Lado a={a} b={b} g={g} trocar={k => mudar({ [k]: '' })} /> : null}
      {dados && !(a && b) ? <>
        {a || b ? <p class="dx-text"><b>{nomeDe(a || b)}</b> contra quem?</p> : null}
        <Escolher todos={todos} fora={(a || b)?.k} rotulo={a || b ? 'O outro Pokémon' : 'O primeiro Pokémon'} pegar={k => mudar(a ? { b: k } : { a: k })} />
      </> : null}
    </section>
  );
}
