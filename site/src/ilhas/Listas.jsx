// Listas de golpes, habilidades e itens.

import { useMemo } from 'preact/hooks';
import { COM_HABILIDADE } from '../geracoes.js';
import { tiposEm } from '../dados/dano.js';
import { guardarOrdem, useGeracaoDaLista, useLista } from './estado.js';
import { nomeDaCategoria } from '../../../src/pecas/base.jsx';
import { LinhaGolpe, LinhaHabilidade } from '../../../src/pecas/Linhas.jsx';
import { emOrdem, nomesDaBusca, t } from '../../../src/i18n.js';
import { FiltroGeracao, MenuDaFila, maiuscula, Atalho, Busca, Contagem, Falha, MostrarMais, Nada, IconeItem, useAosPoucos, useFiltros, semAcento, link } from './pecas.jsx';

/** O que as três têm em comum: geração, busca, contagem e lista aos poucos. */
/** `nasceu(linha)` = a geração em que surgiu */
function Lista({ tipo, titulo, unidade, busca, inicio, total, vazio, passa, nasceu, ordenar, filtros, linha, aviso }) {
  const { g, so } = useGeracaoDaLista();
  const { dados, erro, repetir } = useLista(`g${g}-${tipo}`);
  const [f, mudar] = useFiltros(vazio);
  const base = dados || (so == null ? inicio.linhas : null);
  const linhas = useMemo(() => {
    const q = semAcento(f.q).trim();
    const out = (base || []).filter(l => (!so || nasceu(l) === so) && passa(l, f, q));
    return ordenar ? ordenar(out, f) : out;
  }, [base, f, so]);
  const [n, mais] = useAosPoucos(linhas.length, `${so}|${JSON.stringify(f)}`);
  const filtrando = Object.keys(vazio).some(k => k !== 'ordem' && f[k]);
  const nada = aviso && aviso(g);
  return (
    <section class="win" aria-labelledby="lista-h">
      <div class="win-title"><h1 id="lista-h">{titulo}</h1><small>{dados ? linhas.length : total} {unidade}</small></div>
      {nada ? <><div class="pdx-quick dex-fila"><FiltroGeracao so={so} /></div><p class="hint">{nada}</p></> : <>
        <div class="search-form">
          <Busca rotulo={busca} valor={f.q} mudar={q => mudar({ q })} />
          <div class="pdx-quick dex-fila"><FiltroGeracao so={so} />{filtros(f, mudar, so)}</div>
        </div>
        {filtrando ? <Contagem n={linhas.length} limpar={() => mudar(vazio)} /> : null}
        {erro ? <Falha repetir={repetir} /> : null}
        {!base && !erro ? <p class="hint" role="status">{t('Carregando a lista…')}</p> : null}
        <ul class="results" onClick={() => guardarOrdem(tipo, linhas.map(l => l[0]))}>{linhas.slice(0, n).map(l => <li key={l[0]}>{linha(l, g)}</li>)}</ul>
        {dados && !linhas.length ? <Nada texto={t('Nada com esses filtros.')} so={so} /> : null}
        <MostrarMais n={n} total={linhas.length} mais={mais} />
      </>}
    </section>
  );
}

const alfabetica = l => emOrdem(l, x => x[1]);
const alterna = (f, mudar, k, v) => mudar({ [k]: f[k] === v ? '' : v });
const Fora = ({ sim, g }) => (sim ? <span class="dex-m">{t('Fora da ger. {g}', { g })}</span> : null);
const NOME_K = { z: 'Z-Move', max: 'Max Move', gmax: 'G-Max' };

export const ListaGolpes = p => (
  <Lista {...p} tipo="golpes" titulo={t('Golpes')} unidade={t('golpes')} busca={t('Nome do golpe')} vazio={{ q: '', tipo: '', cat: '', k: '', min: '', ordem: 'nome' }} nasceu={l => l[10]}
    passa={([, nome, tipo, cat, poder, , , , k], f, q) => (!q || semAcento(nomesDaBusca(nome)).includes(q)) && (!f.tipo || tipo === f.tipo) && (!f.cat || String(cat) === f.cat) && (!(+f.min) || (!k && poder >= +f.min)) && (!f.k || (f.k === 'z' ? k === 'z' : k === 'max' || k === 'gmax'))}
    ordenar={(l, f) => (f.ordem === 'nome' ? alfabetica(l) : [...l].sort((a, b) => b[+f.ordem] - a[+f.ordem]))}
    filtros={(f, mudar, so) => <>
      <MenuDaFila aria-label={t('Tipo')} valor={f.tipo} mudar={tipo => mudar({ tipo })} opcoes={[['', t('Tipos')], ...tiposEm(so ?? 9).map(k => [k, maiuscula(k)])]} />
      <MenuDaFila id="ordem" aria-label={t('Ordem')} neutro="nome" valor={f.ordem} mudar={ordem => mudar({ ordem })}
        opcoes={[['nome', t('Ordem: nome')], ['4', t('Ordem: poder')], ['5', t('Ordem: precisão')], ['6', t('Ordem: PP')], ['7', t('Ordem: quantos aprendem')]]} />
      {[0, 1, 2].map((c, i) => <Atalho key={c} ligado={f.cat === String(i)} onClick={() => alterna(f, mudar, 'cat', String(i))}>{nomeDaCategoria(c)}</Atalho>)}
      <MenuDaFila aria-label={t('Poder mínimo')} valor={f.min} mudar={min => mudar({ min })} opcoes={[['', t('Poder')], ...['60', '80', '100', '120'].map(p => [p, t('Poder {p} ou mais', { p })])]} />
      {!so || so === 7 ? <Atalho ligado={f.k === 'z'} onClick={() => alterna(f, mudar, 'k', 'z')}>Z-Moves</Atalho> : null}
      {!so || so === 8 ? <Atalho ligado={f.k === 'max'} onClick={() => alterna(f, mudar, 'k', 'max')}>Dynamax</Atalho> : null}
    </>}
    linha={([url, nome, tipo, cat, poder, precisao, pp, , k, fora], g) => (
      <LinhaGolpe abre={{ href: link('golpes', url) }} nome={nome} tipo={tipo} cat={k ? null : cat} poder={poder} precisao={k ? 0 : precisao} pp={pp}
        etiqueta={k ? <span class="dex-m">{NOME_K[k]}</span> : <Fora sim={fora} g={g} />} />)} />
);

export const ListaHabilidades = p => (
  <Lista {...p} tipo="habilidades" titulo={t('Habilidades')} unidade={t('habilidades')} busca={t('Nome ou efeito')} vazio={{ q: '', so: '', tipo: '', ordem: 'nome' }} nasceu={l => l[5]}
    aviso={g => (g < COM_HABILIDADE ? t('Habilidades só existem a partir da geração 3.') : null)}
    passa={([, nome, , texto, mudou, , oculta], f, q) => (!q || semAcento(nomesDaBusca(nome)).includes(q) || semAcento(texto).includes(q)) && (!f.so || mudou) && (!f.tipo || (f.tipo === 'oculta') === !!oculta)}
    ordenar={(l, f) => (f.ordem === 'nome' ? alfabetica(l) : [...l].sort((a, b) => b[2] - a[2]))}
    filtros={(f, mudar) => <>
        <MenuDaFila id="ordem" aria-label={t('Ordem')} neutro="nome" valor={f.ordem} mudar={ordem => mudar({ ordem })} opcoes={[['nome', t('Ordem: nome')], ['n', t('Ordem: quantos têm')]]} />
        <Atalho ligado={f.so === 'mudou'} onClick={() => alterna(f, mudar, 'so', 'mudou')}>{t('Mudaram de efeito')}</Atalho>
        <Atalho ligado={f.tipo === 'comum'} onClick={() => alterna(f, mudar, 'tipo', 'comum')}>{t('Comum')}</Atalho>
        <Atalho ligado={f.tipo === 'oculta'} onClick={() => alterna(f, mudar, 'tipo', 'oculta')}>{t('Só oculta')}</Atalho>
    </>}
    linha={([url, nome, n, texto]) => (
      <LinhaHabilidade abre={{ href: link('habilidades', url) }} nome={nome} texto={texto} quantos={n} />)} />
);

export const ListaItens = ({ grupos, ...p }) => (
  <Lista {...p} tipo="itens" titulo={t('Itens')} unidade={t('itens')} busca={t('Nome ou efeito')} vazio={{ q: '', grupo: '' }} nasceu={l => l[6]}
    ordenar={alfabetica}
    passa={([, nome, grupo, texto], f, q) => (!q || semAcento(nomesDaBusca(nome)).includes(q) || semAcento(texto).includes(q)) && (!f.grupo || String(grupo) === f.grupo)}
    filtros={(f, mudar) => grupos.map((n, i) => <Atalho key={n} ligado={f.grupo === String(i)} onClick={() => alterna(f, mudar, 'grupo', String(i))}>{n}</Atalho>)}
    linha={([url, nome, , texto, sprite, fora], g) => (
      <a class="result dex-item" href={link('itens', url)}>
        <IconeItem id={sprite} />
        <span class="r-main"><span class="dx-name"><b>{nome}</b><Fora sim={fora} g={g} /></span><span class="r-sub">{texto || t('Ainda sem descrição.')}</span></span>
      </a>)} />
);
