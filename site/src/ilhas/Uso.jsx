// Aba "Competitivo" da página do Pokémon.

import { useState } from 'preact/hooks';
import { BlocoDeUso, Parceiros } from '../../../src/pecas/Uso.jsx';
import { Ref, link, srcDe } from './pecas.jsx';

const linhas = (l, tipo) => l.map(([r, p]) => [r, tipo ? <Ref r={r} tipo={tipo} /> : r, p]);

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
        <BlocoDeUso titulo="Golpes" linhas={linhas(u.golpes, 'golpes')} /><BlocoDeUso titulo="Itens" linhas={linhas(u.itens, 'itens')} /><BlocoDeUso titulo="Habilidades" linhas={linhas(u.habs, 'habilidades')} />
        <BlocoDeUso titulo="Naturezas" linhas={linhas(u.nats)} /><BlocoDeUso titulo={u.pontos ? 'Natureza e pontos' : 'Natureza e EVs'} linhas={linhas(u.evs)} largo />
      </div>
      <Parceiros titulo="Costuma jogar com" linhas={u.junto.map(([[url, nome, forma, sprite, icone], vezes]) => ({ abre: { href: link('pokemon', url) }, src: srcDe(sprite, icone), icone, nome, forma, vezes }))} />
      <p class="hint">Estatísticas públicas do Smogon ({u.mes}, corte 1500), contadas nas partidas do simulador Pokémon Showdown. A porcentagem é de quantos usam cada opção. Em “Costuma jogar com”, quantas vezes mais que o acaso os dois aparecem no mesmo time.{u.pontos ? ' É o formato oficial de torneio, em duplas. Nele, no lugar dos EVs, cada stat recebe de 0 a 32 pontos, até 66 no total.' : ''}{/National Dex/.test(u.formato) ? ' O National Dex não é oficial: é uma regra do Smogon, em batalhas individuais, que aceita todos os Pokémon, golpes e itens, mesmo os que não estão nos jogos da geração.' : ''}</p>
    </section>
  );
}
