// Peças que as páginas da Dex dividem. O visual vem das classes do app (src/styles/main.css).

import { useEffect, useMemo, useState } from 'preact/hooks';
import { iconUrl, spriteUrl, SPRITE_BASE, SILHOUETTE } from '../../../src/ui/sprites.js';
import { larguraDaBarra } from '../../../src/ui/stats-barra.js';
import { GERACOES } from '../geracoes.js';
import { useLista, useVizinhos, escolherGeracao, escolherGeracaoDaLista } from './estado.js';

export const RAIZ = import.meta.env.BASE_URL.replace(/\/?$/, '/');
export const link = (tipo, url) => `${RAIZ}${tipo}/${url}/`;
export const TIPOS = ['normal', 'fire', 'water', 'electric', 'grass', 'ice', 'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'];
export const CATEGORIA = ['Físico', 'Especial', 'Status'];
export const semAcento = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export const Tipo = ({ t }) => <span class={`type t-${t}`}>{t}</span>;
export const Categoria = ({ c }) => (c == null ? null : <span class={`cat-chip cat-${c}`}><i aria-hidden="true" />{CATEGORIA[c]}</span>);
export const Icone = ({ sprite, icone, ajustar }) => (
  <img data-sprite="1" {...(ajustar ? { 'data-fit': '' } : {})} src={!sprite ? SILHOUETTE : icone ? iconUrl(sprite) : spriteUrl(sprite)} class={icone ? 'ico' : undefined}
    alt="" decoding="async" loading="lazy" crossorigin="anonymous" />
);
const ITENS_BASE = SPRITE_BASE.replace(/\/pokemon$/, '/items');
/** Imagem do item. A que não existir no PokeAPI some (Dex.astro). */
export const IconeItem = ({ id }) => (id ? <img class="dex-ii" data-item="1" src={`${ITENS_BASE}/${id.replace(/--held$/, '')}.png`} width="30" height="30" alt="" decoding="async" loading="lazy" /> : <span class="dex-ii" />);
/** [endereço, nome] vira link; sem endereço, só o nome. */
export const Ref = ({ r, tipo }) => (r[0] ? <a href={link(tipo, r[0])}><b>{r[1]}</b></a> : <b>{r[1]}</b>);

// Na geração 1, Sp. Atk e Sp. Def são um stat só: conta uma vez
export const soma = (v, g) => v.reduce((a, b, i) => (g === 1 && i === 4 ? a : a + b), 0);

export const vezes = x => ({ 0.5: '½×', 0.25: '¼×', 0.125: '⅛×' })[x] || `${String(x).replace('.', ',')}×`;

/** Abre o versus; `de` = o endereço de quem já entra nele. */
export const BotaoVersus = ({ de }) => <a class="btn btn-ghost dex-vs-bt" href={`${RAIZ}versus/${de ? `?a=${de}` : ''}`} aria-label={de ? 'Comparar com outro Pokémon' : 'Comparar dois Pokémon'} title="Comparar">VS</a>;

/** O menu da Dex geral. `opcoes` = [[valor, nome], …]; o desenho vem do molde de `select` em src/styles/main.css. */
export const Menu = ({ opcoes, valor, mudar, ...resto }) => (
  <select {...resto} value={String(valor)} onChange={e => mudar(e.currentTarget.value)}>
    {opcoes.map(([v, nome]) => <option key={v} value={String(v)}>{nome}</option>)}
  </select>
);
export const GERACOES_DO_MENU = [...GERACOES].reverse().map(x => [x.g, `Geração ${x.g}`]);

/** Geração dos valores numa página. `gs` = as que têm dados nela. */
export function EscolhaGeracao({ g, pedida, gs, oque, children }) {
  return (
    <div class="dex-jogo search-form">
      <label for="geracao">Ver como na</label>
      <Menu id="geracao" valor={g} mudar={v => escolherGeracao(Number(v))} opcoes={gs.map(x => [x, `Geração ${x}`])} />{children}
      {pedida ? <p class="hint">{oque} não existe na geração {pedida}. Mostrando a {g}.</p> : null}
    </div>
  );
}
/** Filtro de geração das listas: só o que surgiu nela. */
export function FiltroGeracao({ so, children }) {
  return (
    <div class="dex-jogo search-form">
      <label for="geracao">Mostrar</label>
      <Menu id="geracao" valor={so ?? ''} mudar={v => escolherGeracaoDaLista(Number(v) || null)} opcoes={[['', 'Todas as gerações'], ...GERACOES_DO_MENU]} />{children}
    </div>
  );
}

/** Anterior e próximo, na ordem da lista de onde a pessoa veio. */
export function Vizinhos({ tipo, url, viz }) {
  const [ant, prox, i, n] = useVizinhos(tipo, url, viz);
  const seta = (u, nome, s) => (u ? <a class="btn btn-ghost btn-icon" href={link(tipo, u)} aria-label={nome}>{s}</a> : <span class="btn btn-ghost btn-icon" aria-hidden="true" data-fim>{s}</span>);
  return <nav class="dex-viz" aria-label="Na lista">{seta(ant, 'Anterior', '‹')}<span class="pdx-pos">{i} de {n}</span>{seta(prox, 'Próximo', '›')}</nav>;
}

/** Texto de efeito [frase, origem]: 'q' = tradução do Quetzal, 'en' = ainda sem tradução. */
export const Texto = ({ t, falta }) => (
  <p class="dx-text">{t ? t[0] : falta}{t && t[1] ? <small class="tip-note">{t[1] === 'q' ? 'Texto da tradução do Pokémon Quetzal.' : 'Ainda sem tradução para o português.'}</small> : null}</p>
);

const Valor = ({ rot, v }) => (v == null ? <i>nenhuma</i> : Array.isArray(v) ? v.map(t => <Tipo key={t} t={t} />) : rot === 'Tipo' ? <Tipo t={v} /> : <>{v}</>);
/** O que mudou de uma geração para outra. A geração escolhida fica marcada. */
export function Mudancas({ mudou, g, vazio }) {
  return (
    <section class="dsec dex-mudou"><h2>O que mudou</h2>
      {mudou.length ? <ol>{mudou.map(([de, l]) => (
        <li key={de} class={de === g ? 'aqui' : undefined}><h3>Geração {de}</h3>
          <dl>{l.map(([rot, a, b]) => (
            <div key={rot} class={rot === 'Efeito' ? 'longo' : undefined}><dt>{rot}</dt><dd><span class="antes"><span class="sr">antes: </span><Valor rot={rot} v={a} /></span><span class="evo-arrow" aria-hidden="true" /><span><span class="sr">depois: </span><Valor rot={rot} v={b} /></span></dd></div>
          ))}</dl></li>
      ))}</ol> : <p class="hint">{vazio}</p>}
    </section>
  );
}

/** Lista desenhada aos poucos: só o que coube na tela mais o que a pessoa pediu. */
export function useAosPoucos(total, chave, passo = 60) {
  const [n, setN] = useState(passo);
  useEffect(() => setN(passo), [chave]);
  return [Math.min(n, total), () => setN(n + passo)];
}
/** O botão diz quantos entram no toque, e não quantos faltam. */
export const MostrarMais = ({ n, total, mais, passo = 60 }) => (n < total ? (
  <div class="dex-mais"><p class="hint" role="status">Mostrando {n} de {total}</p>
    <button type="button" class="btn btn-ghost" onClick={mais}>Mostrar mais {Math.min(passo, total - n)}</button></div>) : null);
/** Busca sem resultado numa geração: o que a pessoa quer pode ser de outra. */
export const Nada = ({ texto, so }) => <p class="hint">{texto} {so ? <button type="button" class="btn btn-ghost btn-small" onClick={() => escolherGeracaoDaLista(null)}>Procurar em todas as gerações</button> : null}</p>;

/** Filtros guardados no endereço: voltar da página de um Pokémon devolve a lista como estava. */
export function useFiltros(vazio) {
  const [f, setF] = useState(vazio);
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const lido = Object.fromEntries(Object.keys(vazio).filter(k => q.has(k)).map(k => [k, q.get(k)]));
    if (Object.keys(lido).length) setF({ ...vazio, ...lido });
  }, []);
  const mudar = m => {
    const novo = { ...f, ...m };
    setF(novo);
    const q = new URLSearchParams(Object.entries(novo).filter(([k, v]) => v !== vazio[k]));
    history.replaceState(history.state, '', q.size ? `?${q}` : location.pathname);
  };
  return [f, mudar];
}

export const Atalho = ({ ligado, onClick, children }) => <button type="button" class="pdx-qchip" aria-pressed={String(!!ligado)} onClick={onClick}>{children}</button>;

/** Botões dos tipos que existem na geração; `tocar(tipo)` decide o que ligar. */
export function GradeTipos({ valores, tocar, g, rotulo = 'Tipo' }) {
  const existe = t => (t === 'fairy' ? g >= 6 : t === 'dark' || t === 'steel' ? g >= 2 : true);
  return (
    <div class="pdx-tgrid" role="group" aria-label={rotulo}>
      {TIPOS.filter(existe).map(t => (
        <button key={t} type="button" class={`type t-${t}`} aria-pressed={String(valores.includes(t))} onClick={() => tocar(t)}>{t}</button>
      ))}
    </div>
  );
}

export const Falha = ({ repetir }) => <p class="error" role="alert">Não consegui baixar a lista. <button type="button" class="btn btn-ghost btn-small" onClick={repetir}>Tentar de novo</button></p>;

export const Mon = ({ e, nivel, children }) => {
  const [url, nome, forma, sprite, icone] = e;
  const sub = [forma, nivel != null ? (nivel === 0 ? 'Evo.' : `Nv. ${nivel}`) : null].filter(Boolean).join(' · ');
  return <a class="sp-chip" href={link('pokemon', url)}><Icone sprite={sprite} icone={icone} /><span><b>{nome}</b>{sub ? <small>{sub}</small> : null}{children}</span></a>;
};

const LIMITE = 24;
/**
 * Pokémon em grupos (por nível, tutor…). A página já traz os nomes dos primeiros da geração atual; os outros vêm da lista
 * de nomes, só quando a pessoa pede ou troca de geração.
 * @param {{ grupos: Array<[string, string]>, amostra: object, chave: any }} p cada grupo é "posição.nível posição.nível…", em base 36
 */
export function GruposDePokemon({ grupos, amostra, vazio, chave }) {
  const [abertos, setAbertos] = useState({});
  useEffect(() => setAbertos({}), [chave]);
  const cheios = useMemo(() => grupos.filter(([, s]) => s).map(([titulo, s]) => [titulo, s.split(' ').map(x => x.split('.').map(n => parseInt(n, 36)))]), [JSON.stringify(grupos)]);
  const faltam = cheios.some(([titulo, l]) => (abertos[titulo] ? l : l.slice(0, LIMITE)).some(([i]) => !amostra[i]));
  const { dados, erro, repetir } = useLista('nomes', faltam);
  if (!cheios.length) return <p class="hint">{vazio}</p>;
  if (erro) return <Falha repetir={repetir} />;
  return cheios.map(([titulo, l]) => (
    <div key={titulo}>
      <h3>{titulo} <span class="learn-count">{l.length}</span></h3>
      <ul class="sp-chips">
        {(abertos[titulo] ? l : l.slice(0, LIMITE)).map(([i, nivel]) => { const e = dados ? dados[i] : amostra[i]; return e ? <li key={i}><Mon e={e} nivel={nivel} /></li> : null; })}
      </ul>
      {faltam && !dados ? <p class="hint" role="status">Carregando os nomes…</p> : null}
      {l.length > LIMITE && !abertos[titulo] ? <button type="button" class="btn btn-ghost btn-small sp-more" onClick={() => setAbertos({ ...abertos, [titulo]: true })}>Mostrar todos ({l.length})</button> : null}
    </div>
  ));
}

export function Abas({ abas, atual, mudar }) {
  return (
    <div class="bt-tabs pdx-tabs" role="tablist" aria-label="Partes da página">
      {abas.map(([k, nome]) => (
        <button key={k} type="button" role="tab" class="pdx-tab" id={`aba-${k}`} aria-controls={`parte-${k}`} aria-selected={String(k === atual)} onClick={() => mudar(k)}>
          {nome}
        </button>
      ))}
    </div>
  );
}
export const Parte = ({ k, atual, children }) => <div class="pdx-pane" role="tabpanel" id={`parte-${k}`} aria-labelledby={`aba-${k}`} hidden={k !== atual}>{children}</div>;

/**
 * Barras dos stats base (o mesmo desenho da Dex do save, .sb em main.css). `linhas`: [nome, stat base, texto, o que vai
 * ao lado]; `lado`: o título dessa coluna.
 */
export const Barras = ({ tipo, linhas, lado, nivel, total }) => (<>
  <p class="sb-cab" aria-hidden="true">{lado}</p>
  <ul class={`sb t-${tipo}`}>{linhas.map(([nome, v, texto, extra]) => (
    <li key={nome}><span class="sb-t"><span class="sb-b" style={`width:${larguraDaBarra(v, nivel)}%`}><span>{nome}</span><b>{texto}</b></span></span><span class="sb-p"><span class="sr">{lado} </span>{extra}</span></li>
  ))}</ul>
  <p class="sb-tot"><span>Total</span> <b>{total}</b></p>
</>);
