// Aba "Competitivo" da página do Pokémon.

import { useState } from 'preact/hooks';
import { Icone, Ref, link } from './pecas.jsx';

const Bloco = ({ titulo, l, tipo, largo }) => (l.length ? (
  <div class={`usage-col${largo ? ' usage-wide' : ''}`}><h3>{titulo}</h3>
    <ul class="usage-list">{l.map(([r, p]) => <li key={r}><span>{tipo ? <Ref r={r} tipo={tipo} /> : r}</span><span class="usage-bar"><i style={`width:${p}%`} /></span><b>{p}%</b></li>)}</ul></div>
) : null);

export default function Uso({ usos }) {
  const [grupo, setGrupo] = useState(''), [qual, setQual] = useState('');
  const grupos = [...new Set(usos.map(x => x.grupo))], g = grupos.includes(grupo) ? grupo : grupos[0];
  const formas = usos.filter(x => x.grupo === g), u = formas.find(x => x.nome === qual) || formas[0];
  return (
    <section class="dsec usage"><h2>Uso no competitivo</h2>
      {grupos.length > 1 ? <div class="mu-abs" role="group" aria-label="Formato">{grupos.map(x => <button key={x} type="button" class="btn btn-ghost btn-small" aria-pressed={String(x === g)} onClick={() => setGrupo(x)}>{x}</button>)}</div> : null}
      {formas.length > 1 ? <div class="mu-abs" role="group" aria-label="Forma">{formas.map(x => <button key={x.nome} type="button" class="btn btn-ghost btn-small" aria-pressed={String(x === u)} onClick={() => setQual(x.nome)}>{x.nome}</button>)}</div> : null}
      <p class="usage-head">{u.formato}: em {u.taxa || '<1'}% dos times (nº {u.pos})</p>
      <div class="usage-cols">
        <Bloco titulo="Golpes" l={u.golpes} tipo="golpes" /><Bloco titulo="Itens" l={u.itens} tipo="itens" /><Bloco titulo="Habilidades" l={u.habs} tipo="habilidades" />
        <Bloco titulo="Naturezas" l={u.nats} /><Bloco titulo={u.pontos ? 'Natureza e pontos' : 'Natureza e EVs'} l={u.evs} largo />
      </div>
      {u.junto.length ? <><h3>Costuma jogar com</h3><ul class="usage-mates">{u.junto.map(([e, x], i) => (
        <li key={i}><a class="usage-mate" href={link('pokemon', e[0])}><Icone sprite={e[3]} icone={e[4]} /><b>{e[1]}{e[2] ? <> <small>({e[2]})</small></> : null}</b><small>{x}×</small></a></li>
      ))}</ul></> : null}
      <p class="hint">Estatísticas públicas do Smogon ({u.mes}, corte 1500), contadas nas partidas do simulador Pokémon Showdown. A porcentagem é de quantos usam cada opção. Em “Costuma jogar com”, quantas vezes mais que o acaso os dois aparecem no mesmo time.{u.pontos ? ' É o formato oficial de torneio, em duplas. Nele, no lugar dos EVs, cada stat recebe de 0 a 32 pontos, até 66 no total.' : ''}{/National Dex/.test(u.formato) ? ' O National Dex não é oficial: é uma regra do Smogon, em batalhas individuais, que aceita todos os Pokémon, golpes e itens, mesmo os que não estão nos jogos da geração.' : ''}</p>
    </section>
  );
}
