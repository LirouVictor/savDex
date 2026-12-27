// Peças que só as páginas da Dex geral dividem: links, gerações e listas baixadas. As que o save também usa vêm de
// src/pecas/ e são repassadas daqui.

import { useEffect, useMemo, useState } from 'preact/hooks';
import { iconUrl, spriteUrl, SPRITE_BASE, SILHOUETTE } from '../../../src/ui/sprites.js';
import { setLang } from '../../../src/i18n.js';
import { TIPOS, GradeTipos as Grade, Menu, MenuDaFila, Sprite, Tipo } from '../../../src/pecas/base.jsx';
import { MiniPokemon } from '../../../src/pecas/Linhas.jsx';
import { GERACOES } from '../geracoes.js';
import { useLista, useVizinhos, escolherGeracao, escolherGeracaoDaLista } from './estado.js';

export { Abas, Atalho, BotaoFiltros, Busca, Categoria, Contagem, Menu, MenuDaFila, MostrarMais, Parte, Tipo, maiuscula, semAcento, tocarTipo, useAosPoucos } from '../../../src/pecas/base.jsx';

// A Dex geral só existe em português: sem isto, um navegador em inglês trocaria a vírgula dos números
setLang('pt');

export const RAIZ = import.meta.env.BASE_URL.replace(/\/?$/, '/');
export const link = (tipo, url) => `${RAIZ}${tipo}/${url}/`;
export const CATEGORIA = ['Físico', 'Especial', 'Status'];

export const srcDe = (sprite, icone) => (!sprite ? SILHOUETTE : icone ? iconUrl(sprite) : spriteUrl(sprite));
export const Icone = ({ sprite, icone }) => <Sprite src={srcDe(sprite, icone)} class={icone ? 'ico' : undefined} />;
const ITENS_BASE = SPRITE_BASE.replace(/\/pokemon$/, '/items');
/** Imagem do item. A que não existir no PokeAPI some (Dex.astro). */
export const IconeItem = ({ id }) => (id ? <img class="dex-ii" data-item="1" src={`${ITENS_BASE}/${id.replace(/--held$/, '')}.png`} width="30" height="30" alt="" decoding="async" loading="lazy" /> : <span class="dex-ii" />);
/** [endereço, nome] vira link; sem endereço, só o nome. */
export const Ref = ({ r, tipo }) => (r[0] ? <a href={link(tipo, r[0])}><b>{r[1]}</b></a> : <b>{r[1]}</b>);

// Na geração 1, Sp. Atk e Sp. Def são um stat só: conta uma vez
export const soma = (v, g) => v.reduce((a, b, i) => (g === 1 && i === 4 ? a : a + b), 0);


/** Abre o versus; `de` = o endereço de quem já entra nele. */
export const BotaoVersus = ({ de }) => <a class="btn btn-ghost dex-vs-bt" href={`${RAIZ}versus/${de ? `?a=${de}` : ''}`} aria-label={de ? 'Comparar com outro Pokémon' : 'Comparar dois Pokémon'} title="Comparar">VS</a>;

const GERACOES_DO_MENU = [...GERACOES].reverse().map(x => [x.g, `Geração ${x.g}`]);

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
export const FiltroGeracao = ({ so }) => <MenuDaFila id="geracao" aria-label="Geração" valor={so ?? ''} mudar={v => escolherGeracaoDaLista(Number(v) || null)} opcoes={[['', 'Gerações'], ...GERACOES_DO_MENU]} />;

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

/** Os tipos que existem na geração; `tocar(tipo)` decide o que ligar. */
export const GradeTipos = ({ g, ...resto }) => <Grade tipos={TIPOS.filter(k => (k === 'fairy' ? g >= 6 : k === 'dark' || k === 'steel' ? g >= 2 : true))} {...resto} />;

export const Falha = ({ repetir }) => <p class="error" role="alert">Não consegui baixar a lista. <button type="button" class="btn btn-ghost btn-small" onClick={repetir}>Tentar de novo</button></p>;

export const Mon = ({ e, nivel, children }) => {
  const [url, nome, forma, sprite, icone] = e;
  return <MiniPokemon abre={{ href: link('pokemon', url) }} src={srcDe(sprite, icone)} icone={icone} nome={nome} forma={forma} nivel={nivel}>{children}</MiniPokemon>;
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
