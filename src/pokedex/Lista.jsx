// A lista de Pokémon da Dex do save, com as peças da Dex geral e os filtros que só o save tem (capturado, onde aparece).

import { useEffect, useMemo, useState } from 'preact/hooks';
import { t } from '../i18n.js';
import { STAT_LABEL, SHOWDOWN_ORDER, formName } from '../export.js';
import { spriteSrc } from '../ui/sprites.js';
import { Atalho, BotaoFiltros, Busca, Contagem, GradeTipos, Menu, MenuDaFila, MostrarMais, Sinal, maiuscula, tocarTipo, useAosPoucos } from '../pecas/base.jsx';
import { Info } from '../pecas/Dica.jsx';
import { LinhaPokemon } from '../pecas/Linhas.jsx';
import { bst } from './entries.js';
import { evoNeedsDex, filterEntries, geracoesDoJogo, listNote, movesMatchingAll, tiposDoJogo } from './view.js';

const VAZIO = { q: '', gen: '', tipo: '', tipo2: '', um: '', caught: '', where: '', evo: '', cat: '', golpe: '', resist: '', stat: 'bst', min: '', sort: 'dex' };
const NA_GAVETA = ['um', 'golpe', 'resist', 'min'];
export const nomeDaForma = sp => (sp.form ? (sp.form === '?' ? t('forma ?') : formName(sp.form)) : null);

/** O valor depois que a pessoa para de digitar: procurar golpes em todas as espécies a cada letra trava. */
function useCalmo(valor, ms = 200) {
  const [v, setV] = useState(valor);
  useEffect(() => { const id = setTimeout(() => setV(valor), ms); return () => clearTimeout(id); }, [valor]);
  return v;
}

/** Um dado baixado só quando um filtro precisa. @returns {[any, boolean]} o dado (null enquanto não vem) e se falhou */
function useSobDemanda(preciso, pronto, baixar) {
  const [r, setR] = useState({ dado: pronto, erro: false });
  useEffect(() => {
    if (!preciso || r.dado) return;
    let vale = true;
    baixar().then(dado => vale && setR({ dado, erro: false }), e => { console.error(e); if (vale) setR({ dado: null, erro: true }); });
    return () => { vale = false; };
  }, [preciso]);
  return [r.dado, r.erro];
}

/**
 * @param {{ pd: object, T: object, jogo: object, abrir: (e, botao) => void, comparar: (a, b, botao) => void,
 *   baixarGolpes: () => Promise<object>, baixarEncontros: () => Promise<Map> }} p `pd` = pokedexState() de app.js:
 *   recebe daqui a lista filtrada (`list`, para ‹ › no detalhe) e as funções `marcar` e `escolherPar`
 */
export function ListaDoSave({ pd, T, jogo, abrir, comparar, baixarGolpes, baixarEncontros }) {
  const [f, setF] = useState(VAZIO);
  const [gaveta, setGaveta] = useState(false);
  const [aberta, marcar] = useState(null);
  const [par, escolherPar] = useState(null);
  Object.assign(pd, { marcar, escolherPar });
  const mudar = m => setF({ ...f, ...m });
  const alternar = (k, v) => mudar({ [k]: f[k] === v ? '' : v });

  const golpe = useCalmo(f.golpe.trim());
  const [dex, erroDex] = useSobDemanda(!!golpe || !!(f.evo && evoNeedsDex(T)), pd.dex, baixarGolpes);
  const [encontros, erroEncontros] = useSobDemanda(!!f.where, pd.obtain, baixarEncontros);
  const golpes = useMemo(() => (golpe && dex ? movesMatchingAll(golpe, pd.entries, dex, T) : null), [golpe, dex]);
  const lista = useMemo(() => filterEntries(pd.entries, {
    ...f, type: f.tipo, type2: f.um ? 'none' : f.tipo2, moves: golpes, min: f.min.trim(),
  }, { caught: pd.caught, dex, T, obtain: encontros }), [f, golpes, dex, encontros]);
  pd.list = lista;

  const [n, mais] = useAosPoucos(lista.length, JSON.stringify(f));
  const filtrando = Object.keys(VAZIO).some(k => k !== 'sort' && k !== 'stat' && f[k]);
  const nota = listNote(jogo), info = nota ? <Info titulo={t('Pokédex')} texto={nota} /> : null;
  const tipos = tiposDoJogo(T), opcoesTipo = tipos.map(k => [k, maiuscula(k)]);
  const hack = !!(T.quetzal || T.unbound || T.expansion);
  const stats = SHOWDOWN_ORDER.map(k => [k, STAT_LABEL[k]]);
  const tocar = (e, i, botao) => (par ? comparar(par, e, botao) : abrir(e, botao));

  return (<>
    <div class="search-form">
      <Busca id="pdx-q" rotulo={t('Pokémon ou habilidade')} valor={f.q} mudar={q => mudar({ q })} />
      <div class="pdx-quick dex-fila">
        <BotaoFiltros aberto={gaveta} emUso={NA_GAVETA.some(k => f[k])} tocar={() => setGaveta(!gaveta)} />
        <MenuDaFila aria-label={t('Geração')} valor={f.gen} mudar={gen => mudar({ gen })} opcoes={[['', t('Gerações')], ...geracoesDoJogo(T, jogo).map(g => [g, g === 'hack' ? t('Próprias do jogo') : t('Geração {n}', { n: g })])]} />
        <MenuDaFila aria-label={t('Tipo')} valor={f.tipo} mudar={tipo => mudar({ tipo, tipo2: '' })} opcoes={[['', t('Tipos')], ...opcoesTipo]} />
        <MenuDaFila aria-label={t('Ordem')} neutro="dex" valor={f.sort} mudar={sort => mudar({ sort })}
          opcoes={[['dex', t('Ordem: nº')], ['name', t('Ordem: nome')], ['bst', t('Ordem: total')], ...stats.map(([k, nome]) => [k, t('Ordem: {s}', { s: nome })])]} />
        {pd.caught ? <Atalho ligado={f.caught === 'no'} onClick={() => alternar('caught', 'no')}>{t('Não capturados')}</Atalho> : null}
        {T.quetzal ? <Atalho ligado={f.where === 'evo'} title={t('Aparece ou evolui de quem aparece')} onClick={() => alternar('where', 'evo')}>{t('Aparece no jogo')}</Atalho> : null}
        <Atalho ligado={f.cat === 'legend'} onClick={() => alternar('cat', 'legend')}>{t('Lendários')}</Atalho>
        {hack ? <Atalho ligado={f.cat === 'mega'} onClick={() => alternar('cat', 'mega')}>{t('Megas')}</Atalho> : null}
        <Atalho ligado={f.evo === 'yes'} onClick={() => alternar('evo', 'yes')}>{t('Ainda evolui')}</Atalho>
      </div>
      <div class="dex-gaveta" id="filtros" hidden={!gaveta}>
        <GradeTipos tipos={tipos} valores={[f.tipo, f.tipo2]} tocar={k => mudar({ ...tocarTipo(f, k), um: '' })} rotulo={t('Tipo, até dois')} />
        <div class="pdx-quick"><Atalho ligado={f.um} onClick={() => mudar({ um: f.um ? '' : '1', tipo2: '' })}>{t('Só um tipo')}</Atalho></div>
        <div class="dex-campos">
          <label>{t('Aprende o golpe')}<input type="search" placeholder="Surf, Ice Beam" autocomplete="off" value={f.golpe} onInput={e => mudar({ golpe: e.currentTarget.value })} /></label>
          <label>{t('Resiste a')}<Menu valor={f.resist} mudar={resist => mudar({ resist })} opcoes={[['', t('Qualquer tipo')], ...opcoesTipo]} /></label>
          {T.quetzal ? <label>{t('Onde conseguir')}<Menu valor={f.where} mudar={where => mudar({ where })} opcoes={[['', t('Tanto faz')], ['evo', t('Aparece ou evolui de quem aparece')], ['wild', t('Aparece na natureza ou em encontro único')], ['none', t('Não aparece nos encontros do jogo')]]} /></label> : null}
          {pd.caught ? <label>{t('Capturados')}<Menu valor={f.caught} mudar={caught => mudar({ caught })} opcoes={[['', t('Todos')], ['yes', t('Só capturados')], ['no', t('Só não capturados')]]} /></label> : null}
          <label>{t('Evolução')}<Menu valor={f.evo} mudar={evo => mudar({ evo })} opcoes={[['', t('Todos')], ['yes', t('Ainda evolui')], ['no', t('Não evolui mais')]]} /></label>
          <label>{t('Categoria')}<Menu valor={f.cat} mudar={cat => mudar({ cat })} opcoes={[['', t('Todas')], ['legend', t('Só lendários e míticos')], ['nolegend', t('Sem lendários e míticos')], ['base', t('Só formas padrão')], ...(hack ? [['mega', t('Só megaevoluções')], ['regional', t('Só formas regionais')]] : [])]} /></label>
          <div class="dex-min"><label>Stat<Menu valor={f.stat} mudar={stat => mudar({ stat })} opcoes={[['bst', t('Total')], ...stats]} /></label>
            <label>{t('Mínimo')}<input type="number" inputmode="numeric" min="0" max="999" placeholder="0" value={f.min} onInput={e => mudar({ min: e.currentTarget.value })} /></label></div>
        </div>
      </div>
    </div>
    {filtrando ? <Contagem n={lista.length} limpar={() => setF({ ...VAZIO, sort: f.sort })}>{info}</Contagem>
      : <p class="pdx-count hint"><span role="status">{t('{n} Pokémon e formas', { n: lista.length })}</span> {info}</p>}
    {(golpe || f.evo) && erroDex ? <p class="error" role="alert">{t('Não consegui carregar os golpes.')}</p> : golpe && !dex ? <p class="hint" role="status">{t('Carregando os golpes…')}</p> : null}
    {f.where && erroEncontros ? <p class="error" role="alert">{t('Não consegui carregar os encontros.')}</p> : f.where && !encontros ? <p class="hint" role="status">{t('Carregando os encontros…')}</p> : null}
    <ul class="results" id="pdx-results">
      {lista.slice(0, n).map((e, i) => {
        const sp = e.species, antes = i ? lista[i - 1] : null;
        // Na ordem da Pokédex, a forma logo depois da espécie entra recuada embaixo dela
        const sub = !!(f.sort === 'dex' && sp.form && antes && antes.nat != null && antes.nat === e.nat);
        return (
          <li key={`${e.id}|${sp.form || ''}`}><LinhaPokemon abre={{ onClick: ev => tocar(e, i, ev.currentTarget) }} src={spriteSrc(sp)} nome={sp.name} forma={nomeDaForma(sp)} num={e.nat} sub={sub}
            tipos={sp.types} bst={bst(sp)} atual={e === aberta}
            marca={pd.caught && e.nat != null && pd.caught.has(e.nat) ? <> <span class="pdx-got" title={t('Capturado (Pokédex do save)')}><Sinal id="check" /><span class="sr"> {t('capturado')}</span></span></> : null} /></li>
        );
      })}
    </ul>
    {!lista.length ? <p class="hint">{t('Nenhum Pokémon com esses filtros.')}</p> : null}
    <MostrarMais n={n} total={lista.length} mais={mais} />
    {par ? <div class="pdx-cmp" role="status"><span>{t('Comparar com {name}: toque em outra espécie da lista.', { name: par.species.name + (par.species.form ? ` (${nomeDaForma(par.species)})` : '') })}</span>
      <button class="btn btn-ghost btn-small" type="button" onClick={() => escolherPar(null)}>{t('Cancelar')}</button></div> : null}
  </>);
}
