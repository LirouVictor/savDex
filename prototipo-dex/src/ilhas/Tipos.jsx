// Dex de tipos: um tipo sozinho ou dois combinados, na tabela da geração escolhida.

import { useMemo } from 'preact/hooks';
import { atacando, defendendo } from '../dados/tipos-combinados.js';
import { tiposEm } from '../dados/dano.js';
import { GERACOES, MARCA } from '../geracoes.js';
import { escolherGeracao, useGeracao, useLista } from './estado.js';
import { Falha, Mon, MostrarMais, RAIZ, Tipo, useAosPoucos, useFiltros, vezes } from './pecas.jsx';

const TODAS = GERACOES.map(x => x.g);
const PASSO = 24;
const maiuscula = t => t[0].toUpperCase() + t.slice(1);

/** `bom(vezes)` = o que é bom para quem escolheu os tipos (verde). */
const Linhas = ({ l, bom }) => (l.length ? l.map(([x, tipos]) => (
  <div class="mu-row" key={x}><span class={`mu-x ${x === 0 ? 'immune' : bom(x) ? 'resist' : 'weak'}`}>{vezes(x)}</span><span class="mu-types">{tipos.map(t => <Tipo key={t} t={t} />)}</span></div>
)) : <p class="hint">Dano normal em todos.</p>);

function Pokemon({ tipos, g }) {
  const { dados, erro, repetir } = useLista(`g${g}-pokemon`);
  const l = useMemo(() => (dados ? dados.linhas.filter(x => tipos.every(t => x[6].includes(t)) && !(x[9] & MARCA.mega && x[9] & MARCA.fora)) : []), [dados, tipos.join()]);
  const [n, mais] = useAosPoucos(l.length, `${g}|${tipos}`, PASSO);
  return (
    <section class="win" aria-labelledby="tipos-mon">
      <div class="win-title"><h2 id="tipos-mon">Pokémon</h2>{dados ? <small>{l.length}{l.length ? ', com as formas' : ''}</small> : null}</div>
      {erro ? <Falha repetir={repetir} /> : !dados ? <p class="hint" role="status">Carregando a lista…</p> : !l.length ? <p class="hint">Nenhum Pokémon tem essa combinação na geração {g}.</p> : null}
      <ul class="sp-chips">{l.slice(0, n).map(x => <li key={x[0]}><Mon e={x} /></li>)}</ul>
      <MostrarMais n={n} total={l.length} mais={mais} passo={PASSO} />
    </section>
  );
}

export default function Tipos() {
  const { g } = useGeracao(TODAS);
  const [f, mudar] = useFiltros({ tipo: '', tipo2: '' });
  const existem = tiposEm(g);
  // Um tipo que ainda não existia na geração sai da conta, mas volta se a pessoa trocar de geração
  const tipos = [...new Set([f.tipo, f.tipo2])].filter(t => existem.includes(t));
  // Dois no máximo: o terceiro toque troca o segundo
  const tocar = t => {
    const [a = '', b = ''] = tipos.includes(t) ? tipos.filter(x => x !== t) : [...tipos.slice(0, 1), t];
    mudar({ tipo: a, tipo2: b });
  };
  const nome = tipos.map(maiuscula).join(' + ');
  return <>
    <section class="win" aria-labelledby="tipos-h">
      <div class="win-title"><h1 id="tipos-h">Tipos</h1><small>{nome || 'escolha um ou dois'}</small></div>
      <div class="dex-jogo search-form">
        <label for="geracao">Ver como na</label>
        <select id="geracao" value={String(g)} onChange={e => escolherGeracao(Number(e.currentTarget.value))}>
          {TODAS.map(x => <option key={x} value={String(x)}>Geração {x}</option>)}
        </select>
      </div>
      <div class="dex-tipos" role="group" aria-label="Tipos, até dois">
        {existem.map(t => <button key={t} type="button" class={`t-${t}`} aria-pressed={String(tipos.includes(t))} onClick={() => tocar(t)}>{t}</button>)}
      </div>
    </section>
    {tipos.length ? <>
      <div class="dex-par">
        <section class="win" aria-labelledby="tipos-def"><div class="win-title"><h2 id="tipos-def">Defendendo</h2><small>dano que recebe</small></div><Linhas l={defendendo(tipos, g)} bom={x => x < 1} /></section>
        <section class="win" aria-labelledby="tipos-atq"><div class="win-title"><h2 id="tipos-atq">Atacando</h2><small>{tipos.length > 1 ? 'o melhor dos dois' : 'dano que causa'}</small></div><Linhas l={atacando(tipos, g)} bom={x => x > 1} />
          <div class="dex-acoes">{tipos.map(t => <a key={t} class="btn btn-ghost btn-small" href={`${RAIZ}golpes/?tipo=${t}`}>Golpes {maiuscula(t)}</a>)}</div></section>
      </div>
      <Pokemon tipos={tipos} g={g} />
    </> : null}
  </>;
}
