// As telas de Golpes da Dex do save: a lista e o detalhe de um golpe.

import { useMemo, useState } from 'preact/hooks';
import { t } from '../i18n.js';
import { Abas, Atalho, Busca, Contagem, MenuDaFila, MostrarMais, Parte, Sinal, maiuscula, nomeDaCategoria, useAosPoucos } from '../pecas/base.jsx';
import { Info } from '../pecas/Dica.jsx';
import { LinhaGolpe } from '../pecas/Linhas.jsx';
import { Efeito } from '../pecas/Efeito.jsx';
import { montar } from '../pecas/montar.js';
import { TopoGolpe } from '../pecas/TopoGolpe.jsx';
import { GruposDeEspecies, GruposDoSave, TemNoSave } from '../pokedex/DoSave.jsx';
import { BarraDoDetalhe } from '../save/pecas.jsx';
import { tiposDoJogo } from '../pokedex/view.js';
import { filterMoves, meusDoGolpe, quemAprende } from './view.js';

const VAZIO = { q: '', type: '', cat: '', mine: '', min: '', sort: 'name' };
export const PODERES = ['60', '80', '100', '120'];

/** `md` = movesState() de app.js: recebe daqui a lista filtrada (`list`, para ‹ › no detalhe). */
export function ListaGolpes({ md, T, abrir }) {
  const [f, setF] = useState(VAZIO);
  const mudar = m => setF({ ...f, ...m });
  const alternar = (k, v) => mudar({ [k]: f[k] === v ? '' : v });
  const lista = useMemo(() => filterMoves(md.rows, f), [f]);
  md.list = lista;
  const [n, mais] = useAosPoucos(lista.length, JSON.stringify(f));
  const filtrando = Object.keys(VAZIO).some(k => k !== 'sort' && f[k]);
  const info = md.dex.rom ? null : <Info titulo={t('Golpes')} texto={t('Quem aprende: golpes por nível dos jogos oficiais mais recentes; o jogo do save pode ser diferente. TM e tutor não entram.')} />;
  return (<>
    <div class="search-form">
      <Busca id="mv-q" rotulo={t('Nome do golpe')} valor={f.q} mudar={q => mudar({ q })} />
      <div class="pdx-quick dex-fila">
        <MenuDaFila aria-label={t('Tipo')} valor={f.type} mudar={type => mudar({ type })} opcoes={[['', t('Tipos')], ...tiposDoJogo(T).map(k => [k, maiuscula(k)])]} />
        <MenuDaFila aria-label={t('Ordem')} neutro="name" valor={f.sort} mudar={sort => mudar({ sort })}
          opcoes={[['name', t('Ordem: nome')], ['power', t('Ordem: poder')], ['accuracy', t('Ordem: precisão')], ['pp', t('Ordem: PP')], ['species', t('Ordem: quantos aprendem')]]} />
        <MenuDaFila aria-label={t('Seus Pokémon')} valor={f.mine} mudar={mine => mudar({ mine })} opcoes={[['', t('Seus Pokémon')], ['can', t('Sabem ou aprendem')], ['know', t('Já sabem')]]} />
        {[0, 1, 2].map(c => <Atalho key={c} ligado={f.cat === String(c)} onClick={() => alternar('cat', String(c))}>{nomeDaCategoria(c)}</Atalho>)}
        <MenuDaFila aria-label={t('Poder mínimo')} valor={f.min} mudar={min => mudar({ min })} opcoes={[['', t('Poder')], ...PODERES.map(p => [p, t('Poder {n} ou mais', { n: p })])]} />
      </div>
    </div>
    {filtrando ? <Contagem n={lista.length} limpar={() => setF({ ...VAZIO, sort: f.sort })}>{info}</Contagem>
      : <p class="pdx-count hint"><span role="status">{t('{n} golpes', { n: lista.length })}</span> {info}</p>}
    <ul class="results" id="mv-results">{lista.slice(0, n).map(r => (
      <li key={r.id}><LinhaGolpe abre={{ onClick: ev => abrir(r, ev.currentTarget) }} nome={r.info.name} tipo={r.info.type} cat={r.info.category} poder={r.info.power} precisao={r.info.accuracy} pp={r.info.pp}
        marca={<TemNoSave tem={r.know} pode={r.can} dizTem={t('Pokémon do save que já sabem')} dizPode={t('Pokémon do save que podem aprender')} />} /></li>
    ))}</ul>
    {!lista.length ? <p class="hint">{t('Nenhum golpe com esses filtros.')}</p> : null}
    <MostrarMais n={n} total={lista.length} mais={mais} />
  </>);
}

/**
 * O detalhe de um golpe: os números e a descrição no topo e, em abas, os do save e quem aprende.
 * @param {{ r: object, dex: object, learners: Map, all: Array, entryOf: (m) => object, minhas: Set, texto: { text: string|null, note?: string }, nav, aba: string,
 *   aoMudarAba: (k: string) => void, ir: (d: number) => void, abrirMon: (m) => void, abrirEspecie: (e) => void, fechar: () => void }} p
 */
export function Golpe({ r, dex, learners, all, entryOf, minhas, texto, nav, aba = 'mine', aoMudarAba, ir, abrirMon, abrirEspecie, fechar }) {
  const x = r.info, meus = meusDoGolpe(r.id, learners.get(r.id), all, dex, entryOf), quem = quemAprende(r.id, learners.get(r.id), dex);
  const nMeus = meus.reduce((n, g) => n + g.linhas.length, 0);
  // Sem ninguém do save, abre em quem aprende
  const [atual, setAba] = useState(aba === 'mine' && !nMeus ? 'who' : aba);
  return (<>
    <BarraDoDetalhe nome={x.name} tipo={x.type} nav={nav} ir={ir} fechar={fechar} />
    <div class="mon mv-detail">
      <TopoGolpe titulo={['h2', 'detail-title']} nome={x.name} tipo={x.type} cat={x.category} poder={x.power} precisao={x.accuracy} pp={x.pp}
        etiquetas={r.know ? <li class="pdx-chip on"><Sinal id="check" /> {t('{n} do save sabem', { n: r.know })}</li> : null}>
        <Efeito texto={texto.text || t('Sem descrição para este golpe.')} nota={texto.note} />
      </TopoGolpe>
      <Abas abas={[['mine', t('No seu save'), nMeus], ['who', t('Quem aprende'), r.species]]} atual={atual} mudar={k => { setAba(k); aoMudarAba(k); }} />
      <Parte k="mine" atual={atual}><GruposDoSave grupos={meus} abrir={abrirMon} vazio={t('Nenhum Pokémon do save sabe ou aprende este golpe.')} /></Parte>
      <Parte k="who" atual={atual}>
        {quem.some(([, l]) => l.length) ? <>
          {dex.rom ? null : <p class="hint"><Info titulo={t('Quem aprende')} texto={t('Golpes por nível dos jogos oficiais mais recentes; o jogo do save pode ser diferente. TM e tutor não entram.')} /> {t('Provável')}</p>}
          <GruposDeEspecies grupos={quem} minhas={minhas} abrir={abrirEspecie} />
        </> : <p class="hint">{t('Nenhuma espécie aprende este golpe pelos dados do app.')}</p>}
      </Parte>
    </div>
  </>);
}

export const desenharLista = (el, p) => montar(el, <ListaGolpes {...p} />);
export const desenharGolpe = (dlg, p) => montar(dlg, <Golpe {...p} />);
