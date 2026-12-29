// Versus: dois Pokémon lado a lado, com os valores da geração escolhida.

import { useEffect, useMemo, useState } from 'preact/hooks';
import { danoRecebido, tiposEm } from '../dados/dano.js';
import { endereco } from '../chave.js';
import { ATUAL, GERACOES, na } from '../geracoes.js';
import { useGeracao, useLista } from './estado.js';
import { Comparacao, TopoDoVersus } from '../../../src/pecas/Comparacao.jsx';
import { nome, nomeForma, nomesDaBusca, t } from '../../../src/i18n.js';
import { spriteUrl } from '../../../src/ui/sprites.js';
import { EscolhaGeracao, Falha, Icone, MostrarMais, link, semAcento, soma, useAosPoucos } from './pecas.jsx';

const STATS = ['HP', 'Atk', 'Def', 'SpA', 'SpD', 'Spe'];
const RESULTADOS = 30;
const nomeDe = x => (x.forma ? `${nome(x.nome)} (${nomeForma(x.forma)})` : nome(x.nome));
const ler = ([k, nome, forma, sprite, icone, gs, v]) => ({ k, nome, forma, sprite, icone, gs, v });

function Escolher({ todos, fora, formas, pegar, rotulo, desistir }) {
  const [q, setQ] = useState('');
  const partes = semAcento(q).split(/\s+/).filter(Boolean);
  const achados = useMemo(() => todos.filter(x => x.k !== fora && partes.every(y => semAcento(`${nomesDaBusca(x.nome)} ${x.forma || ''} ${nomeForma(x.forma) || ''}`).includes(y))), [q, todos, fora]);
  const [n, mais] = useAosPoucos(achados.length, q, RESULTADOS);
  const Lista = ({ l }) => <ul class="sp-chips">{l.map(x => (
    <li key={x.k}><button type="button" class="sp-chip" onClick={() => { setQ(''); pegar(x.k); }}><Icone sprite={x.sprite} icone={x.icone} /><span><b>{x.nome}</b>{x.forma ? <small>{nomeForma(x.forma)}</small> : null}</span></button></li>
  ))}</ul>;
  return (
    <section class="dsec dex-vs-busca">
      <div class="vs-titulo"><h2><label for="vs-busca">{rotulo}</label></h2>{desistir ? <button type="button" class="btn btn-ghost btn-small" onClick={desistir}>{t('Cancelar')}</button> : null}</div>
      <div class="search-form"><input id="vs-busca" type="search" placeholder={t('Nome do Pokémon')} autocomplete="off" enterkeyhint="search" value={q} onInput={e => setQ(e.currentTarget.value)} /></div>
      {!partes.length && formas.length ? <><h3>{t('Outras formas de {nome}', { nome: formas[0].nome })}</h3><Lista l={formas} /></> : null}
      {!partes.length ? <h3>{t('Todos')}</h3> : null}
      {achados.length ? <Lista l={achados.slice(0, n)} /> : <p class="hint" role="status">{t('Nenhum Pokémon com esse nome.')}</p>}
      <MostrarMais n={n} total={achados.length} mais={mais} passo={RESULTADOS} />
    </section>
  );
}

/** O que a peça comum mostra de um Pokémon, na geração `g`. */
export function ladoDe(x, g, trocar) {
  if (!x) return null;
  // Sem geração em comum, cada um mostra os valores da última em que existe
  const [tipos, stats, habs] = na(x.v, x.gs.includes(g) ? g : Math.max(...x.gs));
  return {
    abre: { href: link('pokemon', x.k.replace('.', '-')) }, src: spriteUrl(x.sprite), nome: x.nome, forma: x.forma, tipos, stats,
    total: soma(stats, g), dano: danoRecebido(tipos, g >= 3 ? habs : null, g),
    habilidades: g >= 3 && habs?.length ? habs.map(n => <a key={n} href={link('habilidades', endereco(n))}>{n}<i class="seta" aria-hidden="true" /></a>) : null,
    acao: <button type="button" class="btn btn-ghost btn-small vs-trocar" aria-label={t('Trocar {nome}', { nome: nomeDe(x) })} onClick={trocar}>{t('Trocar')}</button>,
  };
}

export default function Versus() {
  const { dados, erro, repetir } = useLista('versus');
  const todos = useMemo(() => (dados || []).map(ler), [dados]);
  const [par, setPar] = useState({ a: '', b: '' }), [trocando, setTrocando] = useState(null);
  useEffect(() => { const q = new URLSearchParams(location.search); setPar({ a: q.get('a') || '', b: q.get('b') || '' }); }, []);
  const mudar = m => {
    const novo = { ...par, ...m };
    setPar(novo);
    const q = new URLSearchParams(Object.entries(novo).filter(([, v]) => v));
    history.replaceState(history.state, '', q.size ? `?${q}` : location.pathname);
  };
  const a = todos.find(x => x.k === par.a), b = todos.find(x => x.k === par.b);
  const todas = GERACOES.map(x => x.g);
  const comuns = todas.filter(g => [a, b].every(x => !x || x.gs.includes(g)));
  const { g, pedida } = useGeracao(comuns.length ? comuns : [ATUAL]);
  // O lado que a pessoa está escolhendo: o que falta, ou o que ela tocou em "Trocar"
  const falta = !a ? 'a' : !b ? 'b' : null, escolhendo = falta || trocando;
  const la = ladoDe(a, g, () => setTrocando('a')), lb = ladoDe(b, g, () => setTrocando('b'));
  const outro = escolhendo === 'a' ? b : a;
  const escolher = dados && escolhendo ? (
    <Escolher key={escolhendo} todos={todos} fora={outro?.k} formas={outro ? todos.filter(x => x.nome === outro.nome && x.k !== outro.k) : []}
      rotulo={outro ? t('O outro Pokémon') : t('O primeiro Pokémon')} pegar={k => { mudar({ [escolhendo]: k }); setTrocando(null); scrollTo(0, 0); }} desistir={falta ? null : () => setTrocando(null)} />
  ) : null;
  const stats = a && b ? STATS.map((n, i) => [g === 1 && i === 3 ? 'Special' : n, la.stats[i], lb.stats[i]]).filter((_, i) => !(g === 1 && i === 4)) : [];
  return (
    <section class="dex-vs" aria-labelledby="vs-h">
      <div class="vs-titulo"><h1 id="vs-h">Versus</h1>
        {a && b && !comuns.length ? null : <EscolhaGeracao g={g} pedida={dados ? pedida : null} gs={comuns.length ? comuns : [ATUAL]} oque={a && b ? t('Este par') : t('Este Pokémon')} />}</div>
      {a && b && !comuns.length ? <p class="hint">{t('Os dois nunca existiram na mesma geração. Cada um aparece com os valores da última em que existiu.')}</p> : null}
      {erro ? <Falha repetir={repetir} /> : !dados ? <p class="hint" role="status">{t('Carregando os Pokémon…')}</p>
        : a && b ? <Comparacao a={la} b={lb} stats={stats} tipos={tiposEm(g)} aceso={escolhendo}>{escolher}</Comparacao>
          : <div class="vs"><TopoDoVersus a={la} b={lb} vazio={t('Escolha')} aceso={escolhendo} />{escolher}</div>}
    </section>
  );
}
