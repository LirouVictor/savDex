// Peças que só as páginas da Dex geral dividem: links, gerações e listas baixadas. As que o save também usa vêm de
// src/pecas/ e são repassadas daqui.

import { Fragment } from 'preact';
import { useEffect, useMemo, useState } from 'preact/hooks';
import { iconUrl, spriteUrl, SPRITE_BASE, SILHOUETTE } from '../../../src/ui/sprites.js';
import { t } from '../../../src/i18n.js';
import { raiz } from '../../../src/ui/raiz.js';
import { TIPOS, GradeTipos as Grade, Menu, MenuDaFila, Sprite, Tipo } from '../../../src/pecas/base.jsx';
import { MiniPokemon } from '../../../src/pecas/Linhas.jsx';
import { GERACOES } from '../geracoes.js';
import { useLista, useVizinhos, escolherGeracao, escolherGeracaoDaLista } from './estado.js';

export { raiz };
export { Abas, Atalho, BotaoFiltros, Busca, Categoria, Contagem, Menu, MenuDaFila, MostrarMais, Parte, Tipo, maiuscula, semAcento, tocarTipo, useAosPoucos } from '../../../src/pecas/base.jsx';

/** Frase com pedaços da página no meio: <Frase texto="Vira {golpe}." golpe={<b>Surf</b>} />. */
export const Frase = ({ texto, ...partes }) => texto.split(/\{(\w+)\}/).map((x, i) => (i % 2 ? <Fragment key={i}>{partes[x]}</Fragment> : x));

export const link = (tipo, url) => `${raiz()}${tipo}/${url}/`;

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
export const BotaoVersus = ({ de }) => <a class="btn btn-ghost dex-vs-bt" href={`${raiz()}versus/${de ? `?a=${de}` : ''}`} aria-label={de ? t('Comparar com outro Pokémon') : t('Comparar dois Pokémon')} title={t('Comparar')}>VS</a>;

const geracao = n => t('Geração {n}', { n });

/** Geração dos valores numa página. `gs` = as que têm dados nela. */
export function EscolhaGeracao({ g, pedida, gs, oque, children }) {
  return (
    <div class="dex-jogo search-form">
      <label for="geracao">{t('Ver como na')}</label>
      <Menu id="geracao" valor={g} mudar={v => escolherGeracao(Number(v))} opcoes={gs.map(x => [x, geracao(x)])} />{children}
      {pedida ? <p class="hint">{t('{oque} não existe na geração {pedida}. Mostrando a {g}.', { oque, pedida, g })}</p> : null}
    </div>
  );
}
/** Filtro de geração das listas: só o que surgiu nela. */
export const FiltroGeracao = ({ so }) => <MenuDaFila id="geracao" aria-label={t('Geração')} valor={so ?? ''} mudar={v => escolherGeracaoDaLista(Number(v) || null)} opcoes={[['', t('Gerações')], ...[...GERACOES].reverse().map(x => [x.g, geracao(x.g)])]} />;

/** Anterior e próximo, na ordem da lista de onde a pessoa veio. `onde`: "estreito" = em cima da página, no celular; "largo" = na linha da geração, no computador. */
export function Vizinhos({ tipo, url, viz, onde }) {
  const [ant, prox, i, n] = useVizinhos(tipo, url, viz);
  const seta = (u, nome, s) => (u ? <a class="btn btn-ghost btn-icon" href={link(tipo, u)} aria-label={nome}>{s}</a> : <span class="btn btn-ghost btn-icon" aria-hidden="true" data-fim>{s}</span>);
  return <nav class={`dex-viz so-${onde}`} aria-label={t('Na lista')}>{seta(ant, t('Anterior'), '‹')}<span class="pdx-pos">{t('{i} de {n}', { i, n })}</span>{seta(prox, t('Próximo'), '›')}</nav>;
}

// O começo do efeito fica à vista; o que passa disso abre no "Ver mais", para não empurrar o resto da página
const A_VISTA = 300;
/** Corta em fim de frase: [o que aparece, o que fica recolhido]. A primeira frase aparece sempre inteira. */
export function dividir(s) {
  if (s.length <= A_VISTA) return [s, ''];
  let fim = 0;
  for (const m of s.matchAll(/(?<!Sp|At|Def)\.(?= [A-ZÀ-Ý0-9])/g)) { if (fim && m.index >= A_VISTA) break; fim = m.index + 1; }
  // Sobra curta não vale um toque a mais
  return !fim || s.length - fim < 60 ? [s, ''] : [s.slice(0, fim), s.slice(fim + 1)];
}
/** Texto de efeito [frase, 'en' se ainda está sem tradução]. */
export function Texto({ texto, falta }) {
  const [visivel, resto] = dividir(texto ? texto[0] : falta);
  return (<div class="dx-efeito">
    <p class="dx-text">{visivel}{texto && texto[1] ? <small class="tip-note">{t('Ainda sem tradução para o português.')}</small> : null}</p>
    {resto ? <details class="dx-mais" key={resto}><summary>{t('Ver mais')}</summary><p class="dx-text">{resto}</p></details> : null}
  </div>);
}

const Valor = ({ rot, v }) => (v == null ? <i>{t('nenhuma')}</i> : Array.isArray(v) ? v.map(k => <Tipo key={k} t={k} />) : rot === 'Tipo' ? <Tipo t={v} /> : <>{v}</>);
/** O que mudou de uma geração para outra. Os rótulos vêm em português dos dados (src/dados/dex.js). A geração escolhida fica marcada. */
export function Mudancas({ mudou, g, vazio }) {
  return (
    <section class="dsec dex-mudou"><h2>{t('O que mudou')}</h2>
      {mudou.length ? <ol>{mudou.map(([de, l]) => (
        <li key={de} class={de === g ? 'aqui' : undefined}><h3>{geracao(de)}</h3>
          <dl>{l.map(([rot, a, b]) => (
            <div key={rot} class={rot === 'Efeito' ? 'longo' : undefined}><dt>{t(rot)}</dt><dd><span class="antes"><span class="sr">{t('antes:')} </span><Valor rot={rot} v={a} /></span><span class="evo-arrow" aria-hidden="true" /><span><span class="sr">{t('depois:')} </span><Valor rot={rot} v={b} /></span></dd></div>
          ))}</dl></li>
      ))}</ol> : <p class="hint">{vazio}</p>}
    </section>
  );
}

/** Busca sem resultado numa geração: o que a pessoa quer pode ser de outra. */
export const Nada = ({ texto, so }) => <p class="hint">{texto} {so ? <button type="button" class="btn btn-ghost btn-small" onClick={() => escolherGeracaoDaLista(null)}>{t('Procurar em todas as gerações')}</button> : null}</p>;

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

export const Falha = ({ repetir }) => <p class="error" role="alert">{t('Não consegui baixar a lista.')} <button type="button" class="btn btn-ghost btn-small" onClick={repetir}>{t('Tentar de novo')}</button></p>;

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
      {faltam && !dados ? <p class="hint" role="status">{t('Carregando os nomes…')}</p> : null}
      {l.length > LIMITE && !abertos[titulo] ? <button type="button" class="btn btn-ghost btn-small sp-more" onClick={() => setAbertos({ ...abertos, [titulo]: true })}>{t('Mostrar todos ({n})', { n: l.length })}</button> : null}
    </div>
  ));
}
