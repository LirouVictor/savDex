// As telas de Habilidades da Dex do save: a lista e o detalhe de uma habilidade.

import { useMemo, useState } from 'preact/hooks';
import { t } from '../i18n.js';
import { Abas, Atalho, Busca, Contagem, MenuDaFila, MostrarMais, Parte, Sinal, useAosPoucos } from '../pecas/base.jsx';
import { Efeito } from '../pecas/Efeito.jsx';
import { LinhaHabilidade } from '../pecas/Linhas.jsx';
import { montar } from '../pecas/montar.js';
import { GruposDeEspecies, GruposDoSave, TemNoSave } from '../pokedex/DoSave.jsx';
import { BarraDoDetalhe } from '../save/pecas.jsx';
import { filterAbilities, meusDaHabilidade } from './view.js';

const VAZIO = { q: '', mine: '', slot: '', sort: 'name' };
const soOculta = r => !r.normal.length && r.hidden.length > 0;

/** `ad` = abilitiesState() de app.js: recebe daqui a lista filtrada (`list`, para ‹ › no detalhe). */
export function ListaHabilidades({ ad, abrir }) {
  const [f, setF] = useState(VAZIO);
  const mudar = m => setF({ ...f, ...m });
  const alternar = (k, v) => mudar({ [k]: f[k] === v ? '' : v });
  const lista = useMemo(() => filterAbilities(ad.rows, f), [f]);
  ad.list = lista;
  const [n, mais] = useAosPoucos(lista.length, JSON.stringify(f));
  return (<>
    <div class="search-form">
      <Busca id="ab-q" rotulo={t('Nome ou efeito')} valor={f.q} mudar={q => mudar({ q })} />
      <div class="pdx-quick dex-fila">
        <MenuDaFila aria-label={t('Ordem')} neutro="name" valor={f.sort} mudar={sort => mudar({ sort })} opcoes={[['name', t('Ordem: nome')], ['species', t('Ordem: quantos têm')]]} />
        <MenuDaFila aria-label={t('Seus Pokémon')} valor={f.mine} mudar={mine => mudar({ mine })} opcoes={[['', t('Seus Pokémon')], ['has', t('Têm')], ['could', t('Têm ou podem ter')]]} />
        <Atalho ligado={f.slot === 'normal'} onClick={() => alternar('slot', 'normal')}>{t('Comum')}</Atalho>
        <Atalho ligado={f.slot === 'hidden'} onClick={() => alternar('slot', 'hidden')}>{t('Só oculta')}</Atalho>
      </div>
    </div>
    {f.q || f.mine || f.slot ? <Contagem n={lista.length} limpar={() => setF({ ...VAZIO, sort: f.sort })} /> : <p class="pdx-count hint" role="status">{t('{n} habilidades', { n: lista.length })}</p>}
    <ul class="results" id="ab-results">{lista.slice(0, n).map(r => (
      <li key={r.key}><LinhaHabilidade abre={{ onClick: ev => abrir(r, ev.currentTarget) }} nome={r.name} texto={r.curto} quantos={r.species}
        marca={<><TemNoSave tem={r.mine.length} pode={r.could.length} dizTem={t('Pokémon do save que têm')} dizPode={t('Pokémon do save que podem ter (outra habilidade da espécie)')} />
          {soOculta(r) ? <span class="dex-m">{t('só oculta')}</span> : null}</>} /></li>
    ))}</ul>
    {!lista.length ? <p class="hint">{t('Nenhuma habilidade com esses filtros.')}</p> : null}
    <MostrarMais n={n} total={lista.length} mais={mais} />
  </>);
}

/** O detalhe de uma habilidade: a descrição no topo e, em abas, os do save e quem tem. As funções são as do detalhe do golpe. */
export function Habilidade({ r, all, entryOf, minhas, free, nav, aba = 'mine', aoMudarAba, ir, abrirMon, abrirEspecie, fechar }) {
  const meus = meusDaHabilidade(r, all, entryOf, free), nMeus = r.mine.length + r.could.length;
  const [atual, setAba] = useState(aba === 'mine' && !nMeus ? 'who' : aba);
  return (<>
    <BarraDoDetalhe nome={r.name} nav={nav} ir={ir} fechar={fechar} />
    <div class="mon mv-detail">
      <div class="mon-hero">
        <h2 id="detail-title">{r.name}</h2>
        {soOculta(r) || r.mine.length ? <ul class="pdx-chips">{soOculta(r) ? <li class="pdx-chip">{t('só oculta')}</li> : null}{r.mine.length ? <li class="pdx-chip on"><Sinal id="check" /> {t('{n} do save têm', { n: r.mine.length })}</li> : null}</ul> : null}
        <Efeito texto={r.text || t('Sem descrição para esta habilidade.')} nota={r.note} />
      </div>
      <Abas abas={[['mine', t('No seu save'), nMeus], ['who', t('Quem tem'), r.species]]} atual={atual} mudar={k => { setAba(k); aoMudarAba(k); }} />
      <Parte k="mine" atual={atual}><GruposDoSave grupos={meus} abrir={abrirMon} vazio={t('Nenhum Pokémon do save tem esta habilidade.')} /></Parte>
      <Parte k="who" atual={atual}><GruposDeEspecies minhas={minhas} abrir={abrirEspecie}
        grupos={[[t('Habilidade comum'), r.normal.map(e => [e, null])], [t('Habilidade oculta'), r.hidden.map(e => [e, null])]]} /></Parte>
    </div>
  </>);
}

export const desenharLista = (el, p) => montar(el, <ListaHabilidades {...p} />);
export const desenharHabilidade = (dlg, p) => montar(dlg, <Habilidade {...p} />);
