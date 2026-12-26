import { NATURES, natureFromId } from '../../../src/parser/natures.js';
import { useSave } from './estado.js';
import { useFiltros } from './pecas.jsx';

const STATS = [['atk', 'Atk'], ['def', 'Def'], ['spa', 'SpA'], ['spd', 'SpD'], ['spe', 'Spe']];
const ROTULO = Object.fromEntries(STATS);
const TODAS = NATURES.map((_, i) => natureFromId(i));

export default function Naturezas() {
  const [f, mudar] = useFiltros({ mais: '', menos: '' });
  const s = useSave();
  const conta = n => (s.situacao === 'aberto' ? s.mons.filter(m => m.natureza === n).length : 0);
  const linhas = TODAS.filter(n => (!f.mais || n.plus === f.mais) && (!f.menos || n.minus === f.menos));
  const escolha = (k, titulo) => (
    <fieldset class="dex-nat-f"><legend>{titulo}</legend>
      {STATS.map(([id, nome]) => <button key={id} type="button" class="pdx-qchip" aria-pressed={String(f[k] === id)} onClick={() => mudar({ [k]: f[k] === id ? '' : id, ...(f[k] !== id && f[k === 'mais' ? 'menos' : 'mais'] === id ? { [k === 'mais' ? 'menos' : 'mais']: '' } : {}) })}>{nome}</button>)}
    </fieldset>
  );
  return (
    <section class="win" aria-labelledby="lista-h">
      <div class="win-title"><h1 id="lista-h">Naturezas</h1><small>{linhas.length} de 25</small></div>
      <p class="hint">Cada natureza aumenta um stat em 10% e reduz outro em 10%. As neutras não mudam nada. O HP nunca muda. Vale para todos os jogos da Dex.</p>
      {escolha('mais', 'Quero mais')}{escolha('menos', 'Pode cair')}
      <table class="dex-nat"><thead><tr><th scope="col">Natureza</th><th scope="col">Aumenta</th><th scope="col">Reduz</th>{s.situacao === 'aberto' ? <th scope="col">No save</th> : null}</tr></thead>
        <tbody>{linhas.map(n => (
          <tr key={n.name}><th scope="row">{n.name}</th>
            <td>{n.plus ? <span class="dex-mais10">+{ROTULO[n.plus]}</span> : '—'}</td><td>{n.minus ? <span class="dex-menos10">−{ROTULO[n.minus]}</span> : '—'}</td>
            {s.situacao === 'aberto' ? <td>{conta(n.name) || '—'}</td> : null}</tr>
        ))}</tbody></table>
    </section>
  );
}
