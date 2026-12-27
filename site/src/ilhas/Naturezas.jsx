import { NATURES, natureFromId } from '../../../src/parser/natures.js';
import { t } from '../../../src/i18n.js';
import { useFiltros } from './pecas.jsx';

const STATS = [['atk', 'Atk'], ['def', 'Def'], ['spa', 'SpA'], ['spd', 'SpD'], ['spe', 'Spe']];
const ROTULO = Object.fromEntries(STATS);
const TODAS = NATURES.map((_, i) => natureFromId(i));

export default function Naturezas() {
  const [f, mudar] = useFiltros({ mais: '', menos: '' });
  const linhas = TODAS.filter(n => (!f.mais || n.plus === f.mais) && (!f.menos || n.minus === f.menos));
  const escolha = (k, titulo) => (
    <fieldset class="dex-nat-f"><legend>{titulo}</legend>
      {STATS.map(([id, nome]) => <button key={id} type="button" class="pdx-qchip" aria-pressed={String(f[k] === id)} onClick={() => mudar({ [k]: f[k] === id ? '' : id, ...(f[k] !== id && f[k === 'mais' ? 'menos' : 'mais'] === id ? { [k === 'mais' ? 'menos' : 'mais']: '' } : {}) })}>{nome}</button>)}
    </fieldset>
  );
  return (
    <section class="win dex-naturezas" aria-labelledby="lista-h">
      <div class="win-title"><h1 id="lista-h">{t('Naturezas')}</h1><small>{t('{i} de {n}', { i: linhas.length, n: 25 })}</small></div>
      <p class="hint">{t('Cada natureza aumenta um stat em 10% e reduz outro em 10%. As neutras não mudam nada. O HP nunca muda. Existem desde a geração 3 e nunca mudaram. Desde a geração 8, um Mint muda o efeito nos stats sem trocar a natureza.')}</p>
      {escolha('mais', t('Quero mais'))}{escolha('menos', t('Pode cair'))}
      <table class="dex-nat"><thead><tr><th scope="col">{t('Natureza')}</th><th scope="col">{t('Aumenta')}</th><th scope="col">{t('Reduz')}</th></tr></thead>
        <tbody>{linhas.map(n => (
          <tr key={n.name}><th scope="row">{n.name}</th>
            <td>{n.plus ? <span class="dex-mais10">+{ROTULO[n.plus]}</span> : '—'}</td><td>{n.minus ? <span class="dex-menos10">−{ROTULO[n.minus]}</span> : '—'}</td></tr>
        ))}</tbody></table>
    </section>
  );
}
