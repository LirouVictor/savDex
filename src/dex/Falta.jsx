// A janela "Pokédex: o que falta", aberta pelo bloco da Pokédex no resumo do save.

import { useState } from 'preact/hooks';
import { t, num } from '../i18n.js';
import { Sinal, Sprite, comSinais } from '../pecas/base.jsx';
import { numero } from '../pecas/Linhas.jsx';
import { montar } from '../pecas/montar.js';
import { BarraDaJanela } from '../save/pecas.jsx';
import { genOf, iconFor, listNote } from './missing.js';

export { missingDex, dexNamer } from './missing.js';

/** De quem do save a espécie evolui; nada, se de ninguém. */
export const DaParaEvoluir = ({ de }) => (de ? <span class="dex-tag dex-evo" title={t('Dá para conseguir evoluindo: {list}', { list: de.join(', ') })}><Sinal id="sobe" /> {de.join(', ')}</span> : null);

const Botao = ({ ligado, tocar, quantos, children }) => <button class="btn btn-ghost btn-small" type="button" aria-pressed={String(ligado)} onClick={tocar}>{children} <small>{num(quantos)}</small></button>;

/** O que falta, por geração: só a geração escolhida é desenhada. */
function PorGeracao({ info, nome, abrir, inicio = {} }) {
  const [filtro, setFiltro] = useState(inicio.filtro || 'all'), [escolhida, setEscolhida] = useState(inicio.gen || 0);
  const passa = { all: () => true, evolve: n => info.evolve.has(n), seen: n => info.seen && info.seen.has(n) };
  const lista = info.missing.filter(passa[filtro]), gens = [...new Set(lista.map(genOf))];
  const gen = gens.includes(escolhida) ? escolhida : gens[0] ?? 0;
  const filtros = [['all', t('Todos')], ['evolve', t('Dá para evoluir')], info.seen && ['seen', t('Já vistos')]].filter(Boolean);
  return (<>
    <div class="dex-filters" role="group" aria-label={t('Filtro')}>{filtros.map(([k, n]) => <Botao key={k} ligado={k === filtro} tocar={() => { setFiltro(k); setEscolhida(0); }} quantos={info.missing.filter(passa[k]).length}>{n}</Botao>)}</div>
    {lista.length ? <>
      <div class="dex-gens" role="group" aria-label={t('Geração')}>{gens.map(g => <Botao key={g} ligado={g === gen} tocar={() => setEscolhida(g)} quantos={lista.filter(n => genOf(n) === g).length}>{t('Gen {n}', { n: g })}</Botao>)}</div>
      <ul class="dex-grid">{lista.filter(n => genOf(n) === gen).map(n => {
        const { src, icone } = iconFor(n), visto = info.seen && info.seen.has(n);
        return (
          <li key={n}><button class={`dex-mon${visto ? ' seen' : ''}`} type="button" onClick={e => abrir({ nat: n }, e.currentTarget)}>
            <Sprite src={src} class={icone ? 'ico' : 'spr'} width="68" height="56" />
            <span class="dex-no">{numero(n)}</span><span class="dex-name">{nome(n)}</span>
            {visto ? <span class="dex-tag dex-seen">{t('visto')}</span> : null}<DaParaEvoluir de={info.evolve.get(n)} />
          </button></li>
        );
      })}</ul></> : <p class="hint">{t('Nenhuma espécie com esse filtro.')}</p>}
    <p class="hint">{comSinais(t('“↑” = dá para conseguir evoluindo um Pokémon que você já tem (equipe ou PC). Toque numa espécie para ver os dados dela na Pokédex.'))}</p>
  </>);
}

/**
 * @param {{ info: object, nome: (n: number) => string, jogo: string, abrir: (m: { nat: number, id?: number }, el) => void,
 *   fechar: () => void, lugares?: () => Promise<any>, inicio?: { filtro?: string, gen?: number } }} p `info` = missingDex;
 *   `lugares()` baixa e devolve a aba "Onde capturar" pronta (só no Quetzal)
 */
export function OQueFalta({ info, nome, jogo, abrir, fechar, lugares, inicio }) {
  const [porLugar, setPorLugar] = useState(false), [aba, setAba] = useState(null), [erro, setErro] = useState(false);
  const verLugares = () => {
    setPorLugar(true); setErro(false);
    if (!aba) lugares().then(setAba, e => { console.error(e); setErro(true); });
  };
  const nota = listNote(jogo);
  return (<>
    <BarraDaJanela id="dex-title" titulo={t('Pokédex: o que falta')} fechar={fechar} />
    <p class="dex-count"><b>{num(info.owned)}</b>/{num(info.total)} {t('capturados')} · {t('faltam {n}', { n: num(info.missing.length) })}</p>
    {!info.missing.length ? <p class="dex-done">{t('Pokédex completa!')}</p> : <>
      {lugares ? <div class="dex-modes" role="group" aria-label={t('Ver')}>
        <button class="btn btn-ghost" type="button" aria-pressed={String(!porLugar)} onClick={() => setPorLugar(false)}>{t('Por geração')}</button>
        <button class="btn btn-ghost" type="button" aria-pressed={String(porLugar)} onClick={verLugares}>{t('Onde capturar')}</button></div> : null}
      <div hidden={porLugar}>{nota ? <p class="hint">{nota}</p> : null}<PorGeracao info={info} nome={nome} abrir={abrir} inicio={inicio} /></div>
      {porLugar ? aba || (erro ? <p class="error" role="alert">{t('Não consegui carregar os lugares. Confira a conexão e tente de novo.')}</p> : <p class="hint">{t('Carregando os lugares…')}</p>) : null}
    </>}
  </>);
}
export const desenharFalta = (dlg, p) => montar(dlg, <OQueFalta {...p} />);
