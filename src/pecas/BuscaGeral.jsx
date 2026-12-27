// Busca geral da Dex: a lupa no topo de toda página da Dex geral e o campo da tela inicial. As contas ficam em src/busca.js.

import { useMemo, useRef, useState } from 'preact/hooks';
import { t, getLang } from '../i18n.js';
import { achar, enderecoDe } from '../busca.js';
import { raiz } from '../ui/raiz.js';
import { spriteUrl } from '../ui/sprites.js';
import { MostrarMais, Sprite, Tipo, useAosPoucos } from './base.jsx';

const ICONE = { tipos: 'tipos', golpes: 'bolt', habilidades: 'spark', itens: 'bolsa', naturezas: 'folha', times: 'trofeu' };
const POUCOS = 3, PASSO = 24;
const titulo = tipo => ({ pokemon: 'Pokémon', tipos: t('Tipos'), golpes: t('Golpes'), habilidades: t('Habilidades'), itens: t('Itens'), naturezas: t('Naturezas'), times: t('Times') })[tipo];

export const Simbolo = ({ id, tamanho = 16 }) => <svg viewBox="0 0 16 16" width={tamanho} height={tamanho} aria-hidden="true" shape-rendering="crispEdges"><use href={`#${id}`} /></svg>;

const detalhe = x => (x.tipo === 'times' ? (x.url.includes('de=smogon') ? t('Smogon (individual)') : t('Mundial (duplas)')) : x.tipo === 'tipos' && getLang() !== 'pt' ? null : x.forma);
const Linha = ({ href, icone, nome, sub }) => <li><a href={href}>{icone}<span><b>{nome}</b>{sub ? <> <small>{sub}</small></> : null}</span><i class="seta" aria-hidden="true" /></a></li>;
const iconeDe = x => (x.tipo === 'pokemon' ? <Sprite src={spriteUrl(x.sprite)} loading={undefined} /> : <Simbolo id={ICONE[x.tipo]} />);

function Grupo({ tipo, lista }) {
  const [aberto, setAberto] = useState(false);
  const [n, mais] = useAosPoucos(lista.length, tipo, PASSO);
  const mostra = lista.slice(0, aberto ? n : POUCOS);
  return (
    <section class="busca-g" aria-label={titulo(tipo)}>
      <div class="busca-h"><h3>{titulo(tipo)}</h3>{!aberto && lista.length > POUCOS ? <button type="button" onClick={() => setAberto(true)} aria-label={t('Ver os {n} de {nome}', { n: lista.length, nome: titulo(tipo) })}>{t('Ver os {n}', { n: lista.length })}</button> : null}</div>
      <ul class="home-achados">
        {mostra.map(x => <Linha key={x.url + x.nome} href={enderecoDe(x)} icone={iconeDe(x)} nome={tipo === 'tipos' ? <Tipo t={x.url} /> : x.nome} sub={detalhe(x)} />)}
        {/* Um tipo só: a pessoa pode querer quem é dele, e não a tabela */}
        {tipo === 'tipos' && lista.length === 1 ? <>
          <Linha href={`${raiz()}?tipo=${lista[0].url}`} icone={<Simbolo id="dex-ico" />} nome={t('Pokémon do tipo {tipo}', { tipo: lista[0].nome })} />
          <Linha href={`${raiz()}golpes/?tipo=${lista[0].url}`} icone={<Simbolo id="bolt" />} nome={t('Golpes do tipo {tipo}', { tipo: lista[0].nome })} />
        </> : null}
      </ul>
      {aberto ? <MostrarMais n={n} total={lista.length} mais={mais} passo={PASSO} /> : null}
    </section>
  );
}

// A lista de nomes é um arquivo do próprio site, baixado só quando alguém toca na busca
let pedido = null;
const baixar = () => (pedido ||= fetch('/dex/dados/busca.json').then(r => {
  if (!r.ok) throw new Error(`busca.json: ${r.status}`);
  return r.json();
}).catch(e => { pedido = null; throw e; }));

function useBusca() {
  const [q, setQ] = useState(''), [indice, setIndice] = useState(null), [erro, setErro] = useState(false);
  /** Devolve a lista de nomes, ou nada se não deu para baixar. */
  const pedir = async () => {
    setErro(false);
    try { const i = await baixar(); setIndice(i); return i; } catch (e) { console.error(e); setErro(true); return null; }
  };
  const grupos = useMemo(() => (indice ? achar(indice, q) : []), [indice, q]);
  /** O Enter abre o primeiro da lista, mesmo que ela ainda esteja baixando. */
  const ir = async e => {
    e.preventDefault();
    const i = q.trim() && (indice || await pedir()), x = i && achar(i, q)[0];
    if (x) location.href = enderecoDe(x.lista[0]);
  };
  return { q, setQ, pedir, ir, indice, erro, grupos };
}

/** O que a busca achou. `vazio` = o que mostrar antes de a pessoa escrever. */
const Achados = ({ busca: { q, indice, erro, grupos, pedir }, id, vazio }) => (
  <div id={id} class="busca-lista" aria-live="polite">{!q.trim() ? vazio
    : erro ? <p class="error" role="alert">{t('Não consegui baixar a busca.')} <button type="button" class="btn btn-ghost btn-small" onClick={pedir}>{t('Tentar de novo')}</button></p>
      : !indice ? <p class="hint">{t('Procurando…')}</p>
        : grupos.length ? grupos.map(g => <Grupo key={`${g.tipo} ${q}`} {...g} />) : <p class="hint">{t('Nada na Dex com esse nome.')}</p>}</div>
);

/** O campo da tela inicial. */
export function BuscaDoInicio() {
  const b = useBusca();
  const ir = e => { if (b.q.trim()) return b.ir(e); e.preventDefault(); location.href = raiz(); };
  return (<>
    <form class="home-busca" role="search" onSubmit={ir}>
      <input type="search" id="busca-q" aria-label={t('Buscar na Dex')} placeholder={t('Buscar na Dex')} autocomplete="off" enterkeyhint="go" value={b.q} onInput={e => b.setQ(e.currentTarget.value)} onFocus={b.pedir} />
      <button class="btn" type="submit">{t('Ir')}</button>
    </form>
    <Achados busca={b} id="busca-lista" vazio={null} />
  </>);
}

/** A lupa do topo: no celular abre a tela inteira; no computador tem cara de campo, e a lista abre embaixo dela. */
export default function BuscaGeral() {
  const b = useBusca(), janela = useRef(null);
  const abrir = () => { b.pedir(); janela.current.showModal(); };
  // No campo de busca, o primeiro Esc só apagaria o texto
  const tecla = e => { if (e.key === 'Escape') { e.preventDefault(); janela.current.close(); } };
  return (<>
    <button type="button" class="btn btn-small btn-ghost btn-icon busca-abre" aria-haspopup="dialog" aria-label={t('Buscar em toda a Dex')} title={t('Buscar em toda a Dex')} onClick={abrir}><Simbolo id="lupa" tamanho={24} /><span>{t('Buscar em toda a Dex')}</span></button>
    <dialog class="busca-tela" ref={janela} onKeyDown={tecla} aria-label={t('Buscar em toda a Dex')} onClick={e => { if (e.target === janela.current) janela.current.close(); }}>
      <form class="busca-topo" role="search" onSubmit={b.ir}>
        <label><Simbolo id="lupa" /><input type="search" aria-label={t('Buscar em toda a Dex')} placeholder={t('Buscar em toda a Dex')} autocomplete="off" enterkeyhint="go" autofocus value={b.q} onInput={e => b.setQ(e.currentTarget.value)} /></label>
        <button type="button" class="btn btn-small btn-ghost btn-icon" aria-label={t('Fechar')} onClick={() => janela.current.close()}>✕</button>
      </form>
      <Achados busca={b} vazio={<p class="hint">{t('Pokémon, tipos, golpes, habilidades, itens, naturezas e times, pelo nome.')}</p>} />
    </dialog>
  </>);
}
