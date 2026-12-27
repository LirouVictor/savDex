// Versus: dois Pokémon lado a lado, com os valores da geração escolhida.

import { useEffect, useMemo, useState } from 'preact/hooks';
import { danoRecebido, tiposEm } from '../dados/dano.js';
import { endereco } from '../chave.js';
import { ATUAL, GERACOES, na } from '../geracoes.js';
import { useGeracao, useLista } from './estado.js';
import { Comparacao } from '../../../src/pecas/Comparacao.jsx';
import { t } from '../../../src/i18n.js';
import { EscolhaGeracao, Falha, Frase, Icone, link, semAcento, soma, srcDe } from './pecas.jsx';

const STATS = ['HP', 'Atk', 'Def', 'SpA', 'SpD', 'Spe'];
const RESULTADOS = 30;
const nomeDe = x => (x.forma ? `${x.nome} (${x.forma})` : x.nome);
const ler = ([k, nome, forma, sprite, icone, gs, v]) => ({ k, nome, forma, sprite, icone, gs, v });

function Escolher({ todos, fora, pegar, rotulo }) {
  const [q, setQ] = useState('');
  const achados = useMemo(() => {
    const partes = semAcento(q).split(/\s+/).filter(Boolean);
    return partes.length ? todos.filter(x => x.k !== fora && partes.every(y => semAcento(`${x.nome} ${x.forma || ''}`).includes(y))) : [];
  }, [q, todos, fora]);
  return (
    <div class="search-form dex-vs-busca">
      <label for="vs-busca">{rotulo}</label>
      <input id="vs-busca" type="search" placeholder={t('Nome do Pokémon')} autocomplete="off" enterkeyhint="search" value={q} onInput={e => setQ(e.currentTarget.value)} />
      {q.trim() && !achados.length ? <p class="hint" role="status">{t('Nenhum Pokémon com esse nome.')}</p> : null}
      <ul class="sp-chips">{achados.slice(0, RESULTADOS).map(x => (
        <li key={x.k}><button type="button" class="sp-chip" onClick={() => { setQ(''); pegar(x.k); }}><Icone sprite={x.sprite} icone={x.icone} /><span><b>{x.nome}</b>{x.forma ? <small>{x.forma}</small> : null}</span></button></li>
      ))}</ul>
      {achados.length > RESULTADOS ? <p class="hint">{t('Mostrando {n} de {total}. Escreva mais para achar o seu.', { n: RESULTADOS, total: achados.length })}</p> : null}
    </div>
  );
}

function Lado({ a, b, g, trocar }) {
  const lado = (x, k) => {
    // Sem geração em comum, cada um mostra os valores da última em que existe
    const [tipos, stats, habs] = na(x.v, x.gs.includes(g) ? g : Math.max(...x.gs));
    return {
      abre: { href: link('pokemon', x.k.replace('.', '-')) }, src: srcDe(x.sprite, x.icone), icone: x.icone, nome: x.nome, forma: x.forma, tipos, stats,
      total: soma(stats, g), dano: danoRecebido(tipos, null, g)[''],
      habilidades: g >= 3 && habs?.length ? habs.map((n, i) => <span key={n}>{i ? <br /> : null}<a href={link('habilidades', endereco(n))}>{n}</a></span>) : null,
      acao: <button type="button" class="btn btn-ghost btn-small" aria-label={t('Trocar {nome}', { nome: nomeDe(x) })} onClick={() => trocar(k)}>{t('Trocar')}</button>,
    };
  };
  const la = lado(a, 'a'), lb = lado(b, 'b');
  const stats = STATS.map((n, i) => [g === 1 && i === 3 ? 'Special' : n, la.stats[i], lb.stats[i]]).filter((_, i) => !(g === 1 && i === 4));
  return <Comparacao a={la} b={lb} stats={stats} tipos={tiposEm(g)} />;
}

export default function Versus() {
  const { dados, erro, repetir } = useLista('versus');
  const todos = useMemo(() => (dados || []).map(ler), [dados]);
  const [par, setPar] = useState({ a: '', b: '' });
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
  return (
    <section class="win dex-vs" aria-labelledby="vs-h">
      <div class="win-title"><h1 id="vs-h">Versus</h1></div>
      {a && b && !comuns.length ? <p class="hint">{t('Os dois nunca existiram na mesma geração. Cada um aparece com os valores da última em que existiu.')}</p>
        : <EscolhaGeracao g={g} pedida={dados ? pedida : null} gs={comuns.length ? comuns : [ATUAL]} oque={a && b ? t('Este par') : t('Este Pokémon')} />}
      {erro ? <Falha repetir={repetir} /> : !dados ? <p class="hint" role="status">{t('Carregando os Pokémon…')}</p> : null}
      {dados && a && b ? <Lado a={a} b={b} g={g} trocar={k => mudar({ [k]: '' })} /> : null}
      {dados && !(a && b) ? <>
        {a || b ? <p class="dx-text"><Frase texto={t('{nome} contra quem?')} nome={<b>{nomeDe(a || b)}</b>} /></p> : null}
        <Escolher todos={todos} fora={(a || b)?.k} rotulo={a || b ? t('O outro Pokémon') : t('O primeiro Pokémon')} pegar={k => mudar(a ? { b: k } : { a: k })} />
      </> : null}
    </section>
  );
}
