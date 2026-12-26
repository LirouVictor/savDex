// Peças que as páginas da Dex dividem. O visual vem das classes do app (src/styles/main.css).

import { useEffect, useState } from 'preact/hooks';
import { iconUrl, spriteUrl, SILHOUETTE } from '../../../src/ui/sprites.js';
import { LISTA, nomeDoJogo, ID } from '../jogos.js';
import { useSave, useLista, escolherJogo } from './estado.js';

export const RAIZ = import.meta.env.BASE_URL.replace(/\/?$/, '/');
export const link = (tipo, url) => `${RAIZ}${tipo}/${url}/`;
export const TIPOS = ['normal', 'fire', 'water', 'electric', 'grass', 'ice', 'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'];
export const CATEGORIA = ['Físico', 'Especial', 'Status'];
export const semAcento = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export const nomeForma = f => (f === '?' ? 'forma ?' : f);

export const Tipo = ({ t }) => <span class={`type t-${t}`}>{t}</span>;
export const Categoria = ({ c }) => (c == null ? null : <span class={`cat-chip cat-${c}`}><i aria-hidden="true" />{CATEGORIA[c]}</span>);
export const Icone = ({ sprite, icone, ajustar }) => (
  <img data-sprite="1" {...(ajustar ? { 'data-fit': '' } : {})} src={!sprite ? SILHOUETTE : icone ? iconUrl(sprite) : spriteUrl(sprite)} class={icone ? 'ico' : undefined}
    alt="" decoding="async" loading="lazy" crossorigin="anonymous" />
);

/** Escolha do jogo, igual em todas as páginas. `jogos` = os que têm dados nela. */
export function EscolhaJogo({ jogo, pedido, jogos = LISTA.map(j => j.id), oque = 'Isto' }) {
  return (
    <div class="dex-jogo search-form">
      <label for="dex-jogo">Jogo</label>
      <select id="dex-jogo" value={jogo} onChange={e => escolherJogo(e.currentTarget.value)}>
        {LISTA.filter(j => jogos.includes(j.id)).map(j => <option key={j.id} value={j.id}>{j.nome}</option>)}
      </select>
      {pedido ? <p class="hint">{oque} não existe nos dados de {nomeDoJogo(pedido)}. Mostrando {nomeDoJogo(jogo)}.</p> : null}
    </div>
  );
}

/** Lista desenhada aos poucos: só o que coube na tela mais o que a pessoa pediu. */
export function useAosPoucos(total, chave, passo = 60) {
  const [n, setN] = useState(passo);
  useEffect(() => setN(passo), [chave]);
  return [Math.min(n, total), n < total ? () => setN(n + passo * 2) : null];
}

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

/** Botões dos tipos; `tocar(tipo)` decide o que ligar. */
export function GradeTipos({ valores, tocar, semFairy, rotulo = 'Tipo' }) {
  return (
    <div class="pdx-tgrid" role="group" aria-label={rotulo}>
      {TIPOS.filter(t => !(semFairy && t === 'fairy')).map(t => (
        <button key={t} type="button" class={`type t-${t}`} aria-pressed={String(valores.includes(t))} onClick={() => tocar(t)}>{t}</button>
      ))}
    </div>
  );
}

export const Falha = ({ repetir }) => <p class="error" role="alert">Não consegui baixar a lista deste jogo. <button type="button" class="btn btn-ghost btn-small" onClick={repetir}>Tentar de novo</button></p>;

/** Os Pokémon do save que passam no teste; nada enquanto não há save do jogo mostrado. */
export function useMeus(jogo, teste) {
  const s = useSave();
  if (s.situacao !== 'aberto' || s.jogo !== jogo) return null;
  return s.mons.filter(teste);
}

const MAX_MEUS = 12;
export function NoSeuSave({ meus, vazio }) {
  if (!meus) return null;
  const ordem = [...meus].sort((a, b) => (b.nivel || 0) - (a.nivel || 0));
  return (
    <section class="dsec dex-meus">
      <h3>No seu save <span class="learn-count">{meus.length}</span></h3>
      {meus.length ? (
        <ul class="results own-list">
          {ordem.slice(0, MAX_MEUS).map((m, i) => (
            <li key={i}><div class="result own-row">
              <Icone sprite={m.sprite} icone={m.icone} />
              <span class="r-main"><b>{m.apelido || m.nome}</b>{m.brilhante ? <span class="shiny"> ★</span> : null}<span class="r-sub">{m.onde}{m.natureza ? ` · ${m.natureza}` : ''}</span></span>
              <span class="r-lv">Nv. {m.nivel ?? '?'}</span>
            </div></li>
          ))}
        </ul>
      ) : <p class="hint">{vazio}</p>}
      {meus.length > MAX_MEUS ? <p class="hint">Mostrando {MAX_MEUS} de {meus.length}, do nível mais alto para o mais baixo.</p> : null}
    </section>
  );
}

const Especie = ({ e, nivel, tenho }) => {
  const [url, nome, forma, sprite, icone] = e;
  return (
    <li><a class={`sp-chip${tenho ? ' own' : ''}`} href={link('pokemon', url)}>
      <Icone sprite={sprite} icone={icone} />
      <span><b>{nome}{tenho ? <span class="sp-own" title="Você tem"> ✓<span class="sr"> Você tem</span></span> : null}</b>
        {forma || nivel != null ? <small>{forma ? nomeForma(forma) : ''}{forma && nivel != null ? ' · ' : ''}{nivel != null ? <span class="sp-lv">{nivel === 0 ? 'Evo.' : `Nv. ${nivel}`}</span> : null}</small> : null}
      </span>
    </a></li>
  );
};

/**
 * Espécies em grupos (por nível, tutor…). A página já traz as primeiras de cada grupo do primeiro jogo; as outras vêm da
 * lista do jogo, só quando a pessoa pede ou troca de jogo.
 * @param {{ jogo: string, grupos: Array<[string, Array<number|[number, number]>]>, amostra: { jogo: string, especies: object } }} p
 */
export function GruposDeEspecies({ jogo, grupos, amostra, vazio }) {
  const [abertos, setAbertos] = useState({});
  useEffect(() => setAbertos({}), [jogo]);
  const s = useSave();
  const temSave = s.situacao === 'aberto' && s.jogo === jogo;
  const { dados, erro, repetir } = useLista('pokemon', jogo, jogo !== amostra.jogo || temSave || Object.keys(abertos).length > 0);
  const LIMITE = 24;
  const de = i => (dados ? dados.linhas[i] : amostra.jogo === jogo ? amostra.especies[i] : null);
  const ids = temSave ? new Set(s.mons.map(m => m.id)) : null;
  const cheios = grupos.filter(([, l]) => l.length);
  if (!cheios.length) return <p class="hint">{vazio}</p>;
  if (erro) return <Falha repetir={repetir} />;
  if (!dados && jogo !== amostra.jogo) return <p class="hint" role="status">Carregando as espécies…</p>;
  return cheios.map(([titulo, lista]) => {
    const todos = abertos[titulo] && dados;
    return (
      <div key={titulo}>
        <h4>{titulo} <span class="learn-count">{lista.length}</span></h4>
        <ul class="sp-chips">
          {(todos ? lista : lista.slice(0, LIMITE)).map(x => {
            const [i, nivel] = Array.isArray(x) ? x : [x, null];
            const e = de(i);
            return e && <Especie key={i} e={e} nivel={nivel} tenho={!!(ids && dados && ids.has(dados.linhas[i][ID]))} />;
          })}
        </ul>
        {lista.length > LIMITE && !todos ? <button type="button" class="btn btn-ghost btn-small sp-more" onClick={() => setAbertos({ ...abertos, [titulo]: true })}>Mostrar todas ({lista.length})</button> : null}
      </div>
    );
  });
}

export function Abas({ abas, atual, mudar }) {
  return (
    <div class="bt-tabs pdx-tabs" role="tablist" aria-label="Partes da página">
      {abas.map(([k, nome, n]) => (
        <button key={k} type="button" role="tab" class="pdx-tab" id={`aba-${k}`} aria-controls={`parte-${k}`} aria-selected={String(k === atual)} onClick={() => mudar(k)}>
          {nome}{n != null ? <span class="tab-n"> {n}</span> : null}
        </button>
      ))}
    </div>
  );
}
export const Parte = ({ k, atual, children }) => <div class="pdx-pane" role="tabpanel" id={`parte-${k}`} aria-labelledby={`aba-${k}`} hidden={k !== atual}>{children}</div>;
