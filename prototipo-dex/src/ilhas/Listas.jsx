// Listas de golpes, habilidades e itens.

import { useMemo } from 'preact/hooks';
import { COM_HABILIDADE } from '../geracoes.js';
import { useGeracao, useLista } from './estado.js';
import { EscolhaGeracao, Tipo, Categoria, GradeTipos, Atalho, Falha, IconeItem, useAosPoucos, useFiltros, semAcento, link, CATEGORIA } from './pecas.jsx';

/** O que as três têm em comum: geração, busca, contagem e lista aos poucos. */
function Lista({ tipo, titulo, unidade, busca, inicio, total, vazio, passa, ordenar, filtros, linha, aviso }) {
  const { g } = useGeracao();
  const { dados, erro, repetir } = useLista(`g${g}-${tipo}`);
  const [f, mudar] = useFiltros(vazio);
  const base = dados || (inicio.g === g ? inicio.linhas : null);
  const linhas = useMemo(() => {
    const q = semAcento(f.q).trim();
    const out = (base || []).filter(l => passa(l, f, q));
    return ordenar ? ordenar(out, f) : out;
  }, [base, f]);
  const [n, mais] = useAosPoucos(linhas.length, `${g}|${JSON.stringify(f)}`);
  const filtrando = Object.keys(vazio).some(k => k !== 'ordem' && f[k]);
  const nada = aviso && aviso(g);
  return (
    <section class="win" aria-labelledby="lista-h">
      <div class="win-title"><h1 id="lista-h">{titulo}</h1><small>{dados ? linhas.length : total} {unidade}</small></div>
      <EscolhaGeracao g={g} />
      {nada ? <p class="hint">{nada}</p> : <>
        <div class="search-form">
          <label class="sr" for="busca">{busca}</label>
          <input id="busca" type="search" placeholder={busca} autocomplete="off" enterkeyhint="search" value={f.q} onInput={e => mudar({ q: e.currentTarget.value })} />
          {filtros(f, mudar, g)}
        </div>
        {filtrando ? <p class="pdx-count hint" role="status">{linhas.length} {linhas.length === 1 ? 'resultado' : 'resultados'} <button type="button" class="pdx-fchip pdx-fclear" onClick={() => mudar(vazio)}>Limpar</button></p> : null}
        {erro ? <Falha repetir={repetir} /> : null}
        {!base && !erro ? <p class="hint" role="status">Carregando a lista…</p> : null}
        <ul class="results">{linhas.slice(0, n).map(l => <li key={l[0]}>{linha(l, g)}</li>)}</ul>
        {dados && !linhas.length ? <p class="hint">Nada com esses filtros.</p> : null}
        {mais ? <button type="button" class="btn btn-ghost dex-mais" onClick={mais}>Mostrar mais ({linhas.length - n})</button> : null}
      </>}
    </section>
  );
}

const alterna = (f, mudar, k, v) => mudar({ [k]: f[k] === v ? '' : v });
const num = v => (v > 1 ? v : '—');
const Fora = ({ sim, g }) => (sim ? <span class="dex-m">Fora da ger. {g}</span> : null);
const NOME_K = { z: 'Z-Move', max: 'Max Move', gmax: 'G-Max' };

export const ListaGolpes = p => (
  <Lista {...p} tipo="golpes" titulo="Golpes" unidade="golpes" busca="Nome do golpe" vazio={{ q: '', tipo: '', cat: '', k: '', ordem: 'nome' }}
    passa={([, nome, tipo, cat, , , , , k], f, q) => (!q || semAcento(nome).includes(q)) && (!f.tipo || tipo === f.tipo) && (!f.cat || String(cat) === f.cat) && (!f.k || (f.k === 'z' ? k === 'z' : k === 'max' || k === 'gmax'))}
    ordenar={(l, f) => (f.ordem === 'nome' ? l : [...l].sort((a, b) => b[+f.ordem] - a[+f.ordem]))}
    filtros={(f, mudar, g) => <>
      <div class="pdx-quick">
        {CATEGORIA.map((c, i) => <Atalho key={c} ligado={f.cat === String(i)} onClick={() => alterna(f, mudar, 'cat', String(i))}>{c}</Atalho>)}
        {g >= 7 ? <Atalho ligado={f.k === 'z'} onClick={() => alterna(f, mudar, 'k', 'z')}>Z-Moves</Atalho> : null}
        {g >= 8 ? <Atalho ligado={f.k === 'max'} onClick={() => alterna(f, mudar, 'k', 'max')}>Dynamax</Atalho> : null}
      </div>
      <details class="dex-filtros"><summary>Tipo e ordem{f.tipo || f.ordem !== 'nome' ? ' (em uso)' : ''}</summary>
        <GradeTipos valores={[f.tipo]} tocar={t => alterna(f, mudar, 'tipo', t)} g={g} />
        <label class="sr" for="ordem">Ordem</label>
        <select id="ordem" value={f.ordem} onChange={e => mudar({ ordem: e.currentTarget.value })}>
          <option value="nome">Nome</option><option value="4">Poder</option><option value="5">Precisão</option><option value="6">PP</option><option value="7">Mais Pokémon aprendem</option>
        </select>
      </details>
    </>}
    linha={([url, nome, tipo, cat, poder, precisao, pp, , k, fora], g) => (
      <a class={`result mv-row t-${tipo}`} href={link('golpes', url)}>
        <span class="r-main"><span class="dx-name"><b>{nome}</b></span>
          <span class="r-sub mv-sub"><Tipo t={tipo} />{k ? null : <Categoria c={cat} />}{k ? <span class="dex-m">{NOME_K[k]}</span> : <Fora sim={fora} g={g} />}</span></span>
        <span class="mv-nums"><span>{num(poder)}<small>Poder</small></span><span>{num(k ? 0 : precisao)}<small>Prec.</small></span><span>{num(pp)}<small>PP</small></span></span>
      </a>)} />
);

export const ListaHabilidades = p => (
  <Lista {...p} tipo="habilidades" titulo="Habilidades" unidade="habilidades" busca="Nome ou efeito" vazio={{ q: '', so: '' }}
    aviso={g => (g < COM_HABILIDADE ? 'Habilidades só existem a partir da geração 3 (Ruby e Sapphire).' : null)}
    passa={([, nome, , texto, mudou], f, q) => (!q || semAcento(nome).includes(q) || semAcento(texto).includes(q)) && (!f.so || mudou)}
    filtros={(f, mudar) => <div class="pdx-quick"><Atalho ligado={f.so === 'mudou'} onClick={() => alterna(f, mudar, 'so', 'mudou')}>Mudaram de efeito</Atalho></div>}
    linha={([url, nome, n, texto]) => (
      <a class="result dex-hab" href={link('habilidades', url)}>
        <span class="r-main"><span class="dx-name"><b>{nome}</b></span><span class="r-sub">{texto || 'Ainda sem descrição.'}</span></span>
        <span class="pdx-bst">{n}<small>Pokémon</small></span>
      </a>)} />
);

export const ListaItens = ({ grupos, ...p }) => (
  <Lista {...p} tipo="itens" titulo="Itens" unidade="itens" busca="Nome ou efeito" vazio={{ q: '', grupo: '' }}
    passa={([, nome, grupo, texto], f, q) => (!q || semAcento(nome).includes(q) || semAcento(texto).includes(q)) && (!f.grupo || String(grupo) === f.grupo)}
    filtros={(f, mudar) => (
      <div class="pdx-quick">
        {grupos.map((n, i) => <Atalho key={n} ligado={f.grupo === String(i)} onClick={() => alterna(f, mudar, 'grupo', String(i))}>{n}</Atalho>)}
      </div>)}
    linha={([url, nome, , texto, sprite, fora], g) => (
      <a class="result dex-item" href={link('itens', url)}>
        <IconeItem id={sprite} />
        <span class="r-main"><span class="dx-name"><b>{nome}</b><Fora sim={fora} g={g} /></span><span class="r-sub">{texto || 'Ainda sem descrição.'}</span></span>
      </a>)} />
);
