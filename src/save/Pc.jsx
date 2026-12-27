// PC com a busca: uma caixa por vez e, em cima, a busca e a fileira de filtros da Dex. Com algo digitado, um filtro ou
// outra ordem, a lista da equipe e de todas as caixas fica no lugar da caixa; limpar volta para ela.

import { useMemo, useRef, useState } from 'preact/hooks';
import { t } from '../i18n.js';
import { searchMons } from '../search.js';
import { Atalho, Busca, Contagem, Menu, MenuDaFila, MostrarMais, Sprite, maiuscula, useAosPoucos } from '../pecas/base.jsx';
import { tiposDoJogo } from '../pecas/tipos.js';
import { iconSrc, spriteUrl } from '../ui/sprites.js';
import { LinhaDoSave } from './pecas.jsx';

const VAZIO = { q: '', type: '', flag: '', sort: 'pos' };
const PASSO = 30;

export function Caixa({ caixa, abrir }) {
  const porLugar = new Map(caixa.slots.map(s => [s.slot, s]));
  return (
    <div class="box-grid" id="box-grid" role="grid" aria-label={t('Pokémon na caixa')}>
      {Array.from({ length: 30 }, (_, i) => i + 1).map(i => {
        const m = porLugar.get(i);
        if (!m) return <div key={i} class="slot empty" role="gridcell" aria-label={t('Posição {n}, vazia', { n: i })} />;
        const sp = m.species;
        return (
          <button key={`${caixa.index}-${i}`} class="slot" type="button" role="gridcell" onClick={e => abrir(m, e.currentTarget, caixa.slots)}
            aria-label={`${m.hasNickname ? `${m.nickname} (${sp.name})` : sp.name}${m.shiny ? ', shiny' : ''}, ${t('posição {n}', { n: i })}`}>
            <Sprite src={iconSrc(sp)} class={sp.spriteId && sp.hasIcon ? 'ico' : undefined} data-next={sp.spriteId && sp.hasIcon ? spriteUrl(sp.spriteId) : ''} loading={undefined} />
            {sp.spriteId ? null : <span class="lbl">{m.nickname}</span>}
            {sp.confidence !== 'confirmado' ? <span class="q" aria-hidden="true" /> : null}
            {m.shiny ? <span class="star" aria-hidden="true">★</span> : null}
          </button>
        );
      })}
    </div>
  );
}

const Simbolo = ({ id }) => <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" shape-rendering="crispEdges"><use href={`#${id}`} /></svg>;

/** @param {{ caixas: Array, todos: Array, T: object, abrir: (m, botao, vizinhos: Array) => void, inicio?: object }} p `inicio` = filtros já ligados (testes) */
export function Pc({ caixas, todos, T, abrir, inicio = {} }) {
  const primeira = caixas.findIndex(b => b.slots.length);
  const [i, setI] = useState(Math.max(0, primeira));
  const [f, setF] = useState({ ...VAZIO, ...inicio });
  const el = useRef(null);
  const mudar = m => setF({ ...f, ...m });
  const filtrando = !!(f.q.trim() || f.type || f.flag), emLista = filtrando || f.sort !== 'pos';
  const lista = useMemo(() => (emLista ? searchMons(todos, f) : []), [f]);
  const [n, mais] = useAosPoucos(lista.length, JSON.stringify(f), PASSO);
  const limpar = () => {
    setF(VAZIO);
    if (el.current.getBoundingClientRect().top < 0) el.current.scrollIntoView({ block: 'start' });
  };
  const marca = (k, children) => <Atalho ligado={f.flag === k} onClick={() => mudar({ flag: f.flag === k ? '' : k })}>{children}</Atalho>;
  // A legenda do quadradinho só aparece se algum Pokémon do PC tem a marca (nos saves com a ROM, nenhum)
  const provavel = caixas.some(b => b.slots.some(s => s.species.confidence !== 'confirmado'));
  const passar = d => setI((i + d + caixas.length) % caixas.length);
  return (
    <section class="win" id="pc-win" aria-labelledby="pc-h" ref={el}>
      <div class="win-title"><h2 id="pc-h">PC</h2>{caixas.length ? <small>{t('{n} Pokémon no total', { n: caixas.reduce((a, b) => a + b.slots.length, 0) })}</small> : null}</div>
      <div class="search-form pc-search">
        <Busca id="q" rotulo={t('Pokémon, golpe, habilidade ou item')} valor={f.q} mudar={q => mudar({ q })} />
        <div class="pdx-quick dex-fila">
          <MenuDaFila aria-label={t('Tipo')} valor={f.type} mudar={type => mudar({ type })} opcoes={[['', t('Tipos')], ...tiposDoJogo(T).map(k => [k, maiuscula(k)])]} />
          <MenuDaFila aria-label={t('Ordem')} neutro="pos" valor={f.sort} mudar={sort => mudar({ sort })}
            opcoes={[['pos', t('Ordem: posição')], ['level', t('Ordem: nível')], ['name', t('Ordem: nome')], ['dex', t('Ordem: nº')]]} />
          {marca('shiny', '★ Shiny')}{marca('hidden', t('Hab. oculta'))}
          {marca('female', <><Simbolo id="female" /> {t('Fêmeas')}</>)}{marca('male', <><Simbolo id="male" /> {t('Machos')}</>)}
          {marca('iv31', t('6 IVs 31'))}
        </div>
      </div>
      {emLista ? <div id="pc-list">
        <Contagem n={lista.length} limpar={limpar} />
        <ul class="results">{lista.slice(0, n).map(m => <LinhaDoSave key={`${m.where}${m.slot}`} m={m} abrir={(x, b) => abrir(x, b, lista)} />)}</ul>
        <MostrarMais n={n} total={lista.length} mais={mais} passo={PASSO} />
      </div> : !caixas.length ? <p class="hint">{t('O PC não pôde ser lido.')}</p> : <div id="pc-box">
        <div class="box-nav">
          <button class="btn btn-ghost btn-icon" type="button" aria-label={t('Caixa anterior')} onClick={() => passar(-1)}>◀</button>
          <label class="sr" for="box-select">{t('Caixa')}</label>
          <Menu id="box-select" valor={i} mudar={v => setI(+v)} opcoes={caixas.map((b, k) => [k, `${b.name} · ${b.slots.length ? `${b.slots.length}/30` : t('vazia')}${b.partial ? ` (${t('parcial')})` : ''}`])} />
          <button class="btn btn-ghost btn-icon" type="button" aria-label={t('Próxima caixa')} onClick={() => passar(1)}>▶</button>
        </div>
        <Caixa caixa={caixas[i]} abrir={abrir} />
        <p class="box-meta">{t('Toque num Pokémon para ver os detalhes.')}{provavel ? <> <span class="legend-q" aria-hidden="true" /> = {t('espécie com identificação provável.')}</> : null}</p>
      </div>}
    </section>
  );
}
