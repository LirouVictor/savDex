// Listas de golpes, habilidades e itens.

import { useMemo } from 'preact/hooks';
import { chave } from '../chave.js';
import { useJogo, useLista, useSave } from './estado.js';
import { EscolhaJogo, Tipo, Categoria, GradeTipos, Atalho, Falha, useAosPoucos, useFiltros, semAcento, link, CATEGORIA } from './pecas.jsx';

/** O que as três têm em comum: jogo, busca, contagem e lista aos poucos. */
function Lista({ tipo, titulo, unidade, busca, inicio, total, vazio, passa, ordenar, filtros, linha, meus }) {
  const { jogo } = useJogo();
  const { dados, erro, repetir } = useLista(tipo, jogo);
  const [f, mudar] = useFiltros(vazio);
  const s = useSave();
  const meu = useMemo(() => {
    if (s.situacao !== 'aberto' || s.jogo !== jogo) return null;
    const conta = new Map();
    for (const m of s.mons) for (const k of new Set(meus(m).filter(Boolean).map(chave))) conta.set(k, (conta.get(k) || 0) + 1);
    return conta;
  }, [s, jogo]);
  const base = dados || (inicio.jogo === jogo ? inicio.linhas : null);
  const linhas = useMemo(() => {
    const q = semAcento(f.q).trim();
    const out = (base || []).filter(l => passa(l, f, q) && (f.so !== 'meus' || !meu || meu.has(chave(l[1]))));
    return ordenar ? ordenar(out, f) : out;
  }, [base, f, meu]);
  const [n, mais] = useAosPoucos(linhas.length, `${jogo}|${JSON.stringify(f)}`);
  const filtrando = Object.keys(vazio).some(k => k !== 'ordem' && f[k]);
  return (
    <section class="win" aria-labelledby="lista-h">
      <div class="win-title"><h1 id="lista-h">{titulo}</h1><small>{dados ? linhas.length : total} {unidade}</small></div>
      <EscolhaJogo jogo={jogo} />
      <div class="search-form">
        <label class="sr" for="busca">{busca}</label>
        <input id="busca" type="search" placeholder={busca} autocomplete="off" enterkeyhint="search" value={f.q} onInput={e => mudar({ q: e.currentTarget.value })} />
        {filtros(f, mudar, meu, jogo)}
      </div>
      {filtrando ? <p class="pdx-count hint" role="status">{linhas.length} {linhas.length === 1 ? 'resultado' : 'resultados'} <button type="button" class="pdx-fchip pdx-fclear" onClick={() => mudar(vazio)}>Limpar</button></p> : null}
      {erro ? <Falha repetir={repetir} /> : null}
      {!base && !erro ? <p class="hint" role="status">Carregando a lista…</p> : null}
      <ul class="results">{linhas.slice(0, n).map(l => <li key={l[0]}>{linha(l, meu ? meu.get(chave(l[1])) || 0 : 0)}</li>)}</ul>
      {dados && !linhas.length ? <p class="hint">Nada com esses filtros.</p> : null}
      {mais ? <button type="button" class="btn btn-ghost dex-mais" onClick={mais}>Mostrar mais ({linhas.length - n})</button> : null}
    </section>
  );
}

const Tenho = ({ n, titulo }) => (n ? <span class="own-pill on" title={titulo}>✓ {n}<span class="sr"> {titulo}</span></span> : null);
const MeusAtalho = ({ f, mudar, meu, children }) => (meu ? <Atalho ligado={f.so === 'meus'} onClick={() => mudar({ so: f.so === 'meus' ? '' : 'meus' })}>{children}</Atalho> : null);
const alterna = (f, mudar, k, v) => mudar({ [k]: f[k] === v ? '' : v });
const num = v => v || '—';

export const ListaGolpes = p => (
  <Lista {...p} tipo="golpes" titulo="Golpes" unidade="golpes" busca="Nome do golpe" vazio={{ q: '', tipo: '', cat: '', so: '', ordem: 'nome' }}
    meus={m => m.golpes}
    passa={([, nome, tipo, cat], f, q) => (!q || semAcento(nome).includes(q)) && (!f.tipo || tipo === f.tipo) && (!f.cat || String(cat) === f.cat)}
    ordenar={(l, f) => (f.ordem === 'nome' ? l : [...l].sort((a, b) => b[+f.ordem] - a[+f.ordem]))}
    filtros={(f, mudar, meu, jogo) => <>
      <div class="pdx-quick">
        <MeusAtalho f={f} mudar={mudar} meu={meu}>No meu save</MeusAtalho>
        {CATEGORIA.map((c, i) => <Atalho key={c} ligado={f.cat === String(i)} onClick={() => alterna(f, mudar, 'cat', String(i))}>{c}</Atalho>)}
      </div>
      <details class="dex-filtros"><summary>Tipo e ordem{f.tipo || f.ordem !== 'nome' ? ' (em uso)' : ''}</summary>
        <GradeTipos valores={[f.tipo]} tocar={t => alterna(f, mudar, 'tipo', t)} semFairy={/^gen/.test(jogo)} />
        <label class="sr" for="ordem">Ordem</label>
        <select id="ordem" value={f.ordem} onChange={e => mudar({ ordem: e.currentTarget.value })}>
          <option value="nome">Nome</option><option value="4">Poder</option><option value="5">Precisão</option><option value="6">PP</option><option value="7">Mais espécies aprendem</option>
        </select>
      </details>
    </>}
    linha={([url, nome, tipo, cat, poder, precisao, pp], tenho) => (
      <a class={`result mv-row t-${tipo}`} href={link('golpes', url)}>
        <span class="r-main"><span class="dx-name"><b>{nome}</b><Tenho n={tenho} titulo="Pokémon do save que sabem" /></span>
          <span class="r-sub mv-sub">{tipo ? <Tipo t={tipo} /> : null}<Categoria c={cat} /></span></span>
        <span class="mv-nums"><span>{num(poder)}<small>Poder</small></span><span>{num(precisao)}<small>Prec.</small></span><span>{num(pp)}<small>PP</small></span></span>
      </a>)} />
);

export const ListaHabilidades = p => (
  <Lista {...p} tipo="habilidades" titulo="Habilidades" unidade="habilidades" busca="Nome ou efeito" vazio={{ q: '', so: '' }}
    meus={m => [m.habilidade]}
    passa={([, nome, , texto], f, q) => !q || semAcento(nome).includes(q) || semAcento(texto).includes(q)}
    filtros={(f, mudar, meu) => (meu ? <div class="pdx-quick"><MeusAtalho f={f} mudar={mudar} meu={meu}>No meu save</MeusAtalho></div> : null)}
    linha={([url, nome, n, texto], tenho) => (
      <a class="result dex-hab" href={link('habilidades', url)}>
        <span class="r-main"><span class="dx-name"><b>{nome}</b><Tenho n={tenho} titulo="Pokémon do save que têm" /></span><span class="r-sub">{texto || 'Sem descrição.'}</span></span>
        <span class="pdx-bst">{n}<small>{n === 1 ? 'espécie' : 'espécies'}</small></span>
      </a>)} />
);

export const ListaItens = ({ grupos, ...p }) => (
  <Lista {...p} tipo="itens" titulo="Itens" unidade="itens" busca="Nome do item" vazio={{ q: '', grupo: '', so: '' }}
    meus={m => [m.item]}
    passa={([, nome, grupo, evolui], f, q) => (!q || semAcento(nome).includes(q)) && (!f.grupo || (f.grupo === '3' ? evolui > 0 : String(grupo) === f.grupo))}
    filtros={(f, mudar, meu) => (
      <div class="pdx-quick">
        <MeusAtalho f={f} mudar={mudar} meu={meu}>Segurados no meu save</MeusAtalho>
        {grupos.map((g, i) => <Atalho key={g} ligado={f.grupo === String(i)} onClick={() => alterna(f, mudar, 'grupo', String(i))}>{g}</Atalho>)}
      </div>)}
    linha={([url, nome, , evolui], tenho) => (
      <a class="result dex-item" href={link('itens', url)}>
        <span class="r-main"><span class="dx-name"><b>{nome}</b><Tenho n={tenho} titulo="Pokémon do save que seguram" /></span></span>
        {evolui ? <span class="r-sub">{evolui === 1 ? '1 evolução' : `${evolui} evoluções`}</span> : null}
      </a>)} />
);
