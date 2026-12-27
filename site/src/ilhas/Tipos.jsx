// Dex de tipos: um tipo sozinho ou dois combinados, na tabela da geração escolhida.

import { useMemo } from 'preact/hooks';
import { atacando, defendendo } from '../dados/tipos-combinados.js';
import { tiposEm } from '../dados/dano.js';
import { GERACOES, MARCA } from '../geracoes.js';
import { useGeracao, useLista } from './estado.js';
import { t } from '../../../src/i18n.js';
import { muLabel } from '../../../src/ui/multiplicador.js';
import { EscolhaGeracao, Falha, Mon, MostrarMais, raiz, Tipo, useAosPoucos, useFiltros } from './pecas.jsx';

const TODAS = GERACOES.map(x => x.g);
const PASSO = 24;
const maiuscula = t => t[0].toUpperCase() + t.slice(1);

/** `bom(x)` = o que é bom para quem escolheu os tipos (verde). */
const Linhas = ({ l, bom }) => (l.length ? l.map(([x, tipos]) => (
  <div class="mu-row" key={x}><span class={`mu-x ${x === 0 ? 'immune' : bom(x) ? 'resist' : 'weak'}`}>{muLabel(x)}</span><span class="mu-types">{tipos.map(k => <Tipo key={k} t={k} />)}</span></div>
)) : <p class="hint">{t('Dano normal em todos.')}</p>);

function Pokemon({ tipos, g }) {
  const { dados, erro, repetir } = useLista(`g${g}-pokemon`);
  const l = useMemo(() => (dados ? dados.linhas.filter(x => tipos.every(k => x[6].includes(k)) && !(x[9] & MARCA.mega && x[9] & MARCA.fora)) : []), [dados, tipos.join()]);
  const [n, mais] = useAosPoucos(l.length, `${g}|${tipos}`, PASSO);
  return (
    <section class="win" aria-labelledby="tipos-mon">
      <div class="win-title"><h2 id="tipos-mon">Pokémon</h2>{dados ? <small>{l.length ? t('{n}, com as formas', { n: l.length }) : 0}</small> : null}</div>
      {erro ? <Falha repetir={repetir} /> : !dados ? <p class="hint" role="status">{t('Carregando a lista…')}</p> : !l.length ? <p class="hint">{t('Nenhum Pokémon tem essa combinação na geração {g}.', { g })}</p> : null}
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
  const tipos = [...new Set([f.tipo, f.tipo2])].filter(x => existem.includes(x));
  // Dois no máximo: o terceiro toque troca o segundo
  const tocar = k => {
    const [a = '', b = ''] = tipos.includes(k) ? tipos.filter(x => x !== k) : [...tipos.slice(0, 1), k];
    mudar({ tipo: a, tipo2: b });
  };
  const nome = tipos.map(maiuscula).join(' + ');
  return <>
    <section class="win" aria-labelledby="tipos-h">
      <div class="win-title"><h1 id="tipos-h">{t('Tipos')}</h1><small>{nome || t('escolha um ou dois')}</small></div>
      <EscolhaGeracao g={g} gs={TODAS} />
      <div class="dex-tipos" role="group" aria-label={t('Tipos, até dois')}>
        {existem.map(k => <button key={k} type="button" class={`t-${k}`} aria-pressed={String(tipos.includes(k))} onClick={() => tocar(k)}>{k}</button>)}
      </div>
    </section>
    {tipos.length ? <>
      <div class="dex-par">
        <section class="win" aria-labelledby="tipos-def"><div class="win-title"><h2 id="tipos-def">{t('Defendendo')}</h2><small>{t('dano que recebe')}</small></div><Linhas l={defendendo(tipos, g)} bom={x => x < 1} /></section>
        <section class="win" aria-labelledby="tipos-atq"><div class="win-title"><h2 id="tipos-atq">{t('Atacando')}</h2><small>{tipos.length > 1 ? t('o melhor dos dois') : t('dano que causa')}</small></div><Linhas l={atacando(tipos, g)} bom={x => x > 1} />
          <div class="dex-acoes">{tipos.map(k => <a key={k} class="btn btn-ghost btn-small" href={`${raiz()}golpes/?tipo=${k}`}>{t('Golpes {tipo}', { tipo: maiuscula(k) })}</a>)}</div></section>
      </div>
      <Pokemon tipos={tipos} g={g} />
    </> : null}
  </>;
}
