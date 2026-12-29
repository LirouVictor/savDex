// "O que falta" na Pokédex do save, uma tela da área Dex (`#dex-falta`) aberta pelo bloco da Pokédex no resumo. No topo, o
// progresso de cada geração, que também filtra; embaixo, quem sai de uma evolução (Evoluir) e o resto. No Quetzal, o resto
// tem lugar: Capturar, espécie por espécie, e Por lugar, no mapa. Nos outros jogos não há encontros lidos, e a lista é só a
// de espécies (Todos).

import { useEffect, useMemo, useState } from 'preact/hooks';
import { nomesDaBusca, num, porNome, t } from '../i18n.js';
import { spriteSrc } from '../ui/sprites.js';
import { Abas, Atalho, Busca, Desenho, MenuDaFila, MostrarMais, Parte, Sinal, Sprite, Tipo, maiuscula, semAcento, useAosPoucos } from '../pecas/base.jsx';
import { Info } from '../pecas/Dica.jsx';
import { numero } from '../pecas/Linhas.jsx';
import { montar } from '../pecas/montar.js';
import { nomeDaForma } from '../pokedex/Lista.jsx';
import { isLegendary, tiposDoJogo } from '../pokedex/view.js';
import { GRUPOS, condicao, evolucoes } from './evoluir.js';
import { genOf, iconFor, listNote, porGeracao } from './missing.js';

export { missingDex, dexNamer } from './missing.js';

/** O ícone pequeno de quem evolui, ao lado da frase. */
const Mini = ({ nat }) => { const { src, icone } = iconFor(nat); return <Sprite src={src} class={icone ? 'ico' : undefined} />; };
/** Uma frase do card com o ícone do Pokémon de que ela fala. */
export const ComMini = ({ nat, children }) => <span class="falta-como">{nat ? <Mini nat={nat} /> : null}<span>{children}</span></span>;
/** Texto com o nome em destaque no lugar de {name}. */
export const ComNome = ({ texto, nome }) => { const [a, b] = texto.split('{name}'); return <>{a}<strong>{nome}</strong>{b}</>; };

/** O card da lista da Dex com o que fazer para conseguir a espécie no lugar do total de stats. */
export const Cartao = ({ e, abrir, children }) => {
  const sp = e.species, forma = nomeDaForma(sp);
  return (
    <button type="button" class={`result pdx-row falta-card${sp.types[0] ? ` t-${sp.types[0]}` : ''}`} onClick={ev => abrir(e, ev.currentTarget)}>
      <Sprite src={spriteSrc(sp)} data-fit="" />
      <span class="r-main"><span class="falta-topo"><span class="pdx-no">{numero(e.nat)}</span><span class="pdx-sub">{sp.types.map(k => <Tipo key={k} t={k} />)}</span></span>
        <span><b>{sp.name}</b>{forma ? <span class="form"> ({forma})</span> : null}</span>{children}</span>
    </button>
  );
};

const NOMES = () => ({
  'nivel-ok': [t('Já têm o nível'), t('Evoluem ao subir mais um nível.')], nivel: [t('Faltam níveis')], item: [t('Com item'), t('O app não lê a mochila: não sabe se você já tem o item.')],
  outro: [t('De outro jeito')], depois: [t('Depois de outra evolução')],
});

/** Quem é, no save, e o que falta para evoluir. */
function ComoEvolui({ x, entrada }) {
  if (x.grupo === 'depois') { const e = entrada(x.natDe, x.de); return <ComMini nat={x.natDe}><ComNome texto={t('Depois de {name}')} nome={e.species.name} /><br />{x.como}</ComMini>; }
  const cond = condicao(x.como);
  return (
    <ComMini nat={x.natDe}><strong>{x.mon.species.name}</strong>{x.mon.level != null ? ` ${t('Nv.')} ${x.mon.level}` : ''}<br />
      {x.grupo === 'nivel-ok' ? t('Evolui a partir do {como}', { como: x.como })
        : x.grupo === 'nivel' ? `${t(x.falta === 1 ? 'Falta 1 nível' : 'Faltam {n} níveis', { n: x.falta })}${cond ? `, ${cond.replace(/^\((.*)\)$/, '$1')}` : ''}` : x.como}</ComMini>
  );
}

const peloNome = (a, b) => porNome(a.e.species.name, b.e.species.name);
const VAZIO = { gen: 0, tipo: '', q: '', regiao: '', direto: false, lend: false, visto: false, ordemEvo: '', ordem: '' };

/**
 * @param {{ data: object, info: object, T: object, official?: object|null, entradas: Array, nome: (n: number) => string, jogo: string,
 *   abrir: (e, el) => void, voltar: () => void, baixarLugares?: (() => Promise<object>)|null, casa?: string|null, inicio?: object }} p
 *   `info` = missingDex; `entradas` = pokedexEntries; `baixarLugares()` traz PorLugar.jsx (só no Quetzal); `casa` = a
 *   região do jogador; `inicio` = a aba e os filtros de saída
 */
export function OQueFalta({ data, info, T, official = null, entradas, nome, jogo, abrir, voltar, baixarLugares = null, casa = null, inicio = {} }) {
  const [f, setF] = useState({ ...VAZIO, ...inicio.filtros });
  const mudar = m => setF({ ...f, ...m });
  const [L, setL] = useState({ mod: inicio.lugares || null, erro: false });
  const baixar = () => { setL({ mod: null, erro: false }); baixarLugares().then(mod => setL({ mod, erro: false }), e => { console.error(e); setL({ mod: null, erro: true }); }); };
  useEffect(() => { if (baixarLugares && !L.mod) baixar(); }, []);

  // A espécie de um número: a forma exata, se o app a mostra na Pokédex; senão, a padrão
  const entrada = useMemo(() => {
    const porId = new Map(), porNat = new Map();
    for (const e of entradas) {
      if (e.id != null && !porId.has(e.id)) porId.set(e.id, e);
      if (e.nat != null && (!porNat.has(e.nat) || (porNat.get(e.nat).species.form && !e.species.form))) porNat.set(e.nat, e);
    }
    return (nat, id = null) => (id != null && porId.get(id)) || porNat.get(nat) || { id: null, form: null, nat, species: { name: nome(nat), types: [], abilities: [], spriteId: nat } };
  }, [entradas]);
  const evo = useMemo(() => evolucoes(data, info, T, official).map(x => ({ ...x, e: entrada(x.nat, x.id) })), [info]);
  const hunt = useMemo(() => L.mod && L.mod.huntPlaces(info, T.quetzal), [L.mod]);
  const [aba, setAba] = useState(inicio.aba || (evo.length || !baixarLugares ? 'evoluir' : 'capturar'));

  const termo = semAcento(f.q.trim());
  /** Os filtros que valem em todas as abas; a busca, só onde há campo. */
  const passa = (e, comBusca = true) => (!f.gen || genOf(e.nat) === f.gen) && (!f.tipo || e.species.types.includes(f.tipo)) && (!comBusca || !termo || semAcento(nomesDaBusca(e.species.name)).includes(termo));
  const lendario = e => !f.lend || isLegendary(e.species);

  const evoLista = evo.filter(x => passa(x.e, false));
  const naEvo = useMemo(() => new Set(evo.map(x => x.nat)), [evo]);
  const capturar = useMemo(() => {
    if (!hunt) return null;
    const onde = L.mod.melhorLugar(hunt, { casa, regiao: f.regiao });
    return info.missing.filter(n => onde.has(n) && !naEvo.has(n)).map(n => { const x = onde.get(n); return { nat: n, ...x, e: entrada(n, x.mon.id) }; });
  }, [hunt, f.regiao]);
  const capLista = capturar && capturar.filter(x => passa(x.e) && lendario(x.e) && (!f.direto || x.mon.via == null));
  if (capLista && f.ordem === 'nome') capLista.sort(peloNome);
  if (capLista && f.ordem === 'chance') capLista.sort((a, b) => (b.row[3] || 0) - (a.row[3] || 0) || a.nat - b.nat);
  const semLugar = hunt && !f.regiao && !f.direto ? hunt.none.filter(n => !naEvo.has(n)).map(n => entrada(n)).filter(e => passa(e) && lendario(e)) : [];
  const todos = baixarLugares ? null : info.missing.map(n => ({ nat: n, e: entrada(n) })).filter(x => passa(x.e) && lendario(x.e) && (!f.visto || info.seen.has(x.nat)));
  if (todos && f.ordem === 'nome') todos.sort(peloNome);

  const abas = [['evoluir', t('Evoluir'), num(evoLista.length)], ...(baixarLugares ? [['capturar', t('Capturar'), capLista ? num(capLista.length) : null], ['lugar', t('Por lugar')]] : [['todos', t('Todos'), num(todos.length)]])];
  const [nCap, maisCap] = useAosPoucos((capLista || todos || []).length, JSON.stringify([f, aba]));

  if (!info.missing.length) return <Topo voltar={voltar}><p class="falta-fim">{t('Pokédex completa!')}</p></Topo>;

  const tipos = <MenuDaFila aria-label={t('Tipo')} valor={f.tipo} mudar={tipo => mudar({ tipo })} opcoes={[['', t('Tipos')], ...tiposDoJogo(T).map(k => [k, maiuscula(k)])]} />;
  const lendarios = <Atalho ligado={f.lend} onClick={() => mudar({ lend: !f.lend })}>{t('Lendários')}</Atalho>;
  const direto = <Atalho ligado={f.direto} title={t('Esconde quem só vem de uma evolução')} onClick={() => mudar({ direto: !f.direto })}>{t('Sem evoluir antes')}</Atalho>;
  const espera = L.erro ? <div class="error" role="alert"><p>{t('Não consegui carregar os lugares. Confira a conexão e tente de novo.')}</p><button class="btn btn-ghost" type="button" onClick={baixar}>{t('Tentar de novo')}</button></div>
    : <p class="hint" role="status">{t('Carregando os lugares…')}</p>;
  const nada = <p class="hint" role="status">{t('Nenhum Pokémon com esses filtros.')}</p>;
  const nomes = NOMES(), nota = listNote(jogo);

  return (
    <Topo voltar={voltar}>
      <section class="falta-prog" aria-label={t('Progresso')}>
        <div class="falta-tot"><p><b>{num(info.owned)}</b>/{num(info.total)} {t('capturados')} {nota ? <Info titulo={t('Pokédex')} texto={nota} /> : null}</p><p>{t('faltam {n}', { n: num(info.missing.length) })}</p></div>
        <div class="sum-bar" aria-hidden="true"><span style={`width:${info.owned / info.total * 100}%`} /></div>
        <div class="falta-gens" role="group" aria-label={t('Geração')}>{porGeracao(info).map(([g, a, b]) => (
          <button key={g} type="button" aria-pressed={String(g === f.gen)} onClick={() => mudar({ gen: g === f.gen ? 0 : g })}><span>{t('Gen {n}', { n: g })}</span><small>{a}/{b}</small><i aria-hidden="true"><i style={`width:${a / b * 100}%`} /></i></button>))}</div>
      </section>
      <Abas abas={abas} atual={aba} mudar={setAba} />

      <Parte k="evoluir" atual={aba}>{aba === 'evoluir' ? <>
        <div class="search-form"><div class="pdx-quick dex-fila">{tipos}
          <MenuDaFila aria-label={t('Ordem')} valor={f.ordemEvo} mudar={ordemEvo => mudar({ ordemEvo })} opcoes={[['', t('Ordem: mais perto')], ['dex', t('Ordem: nº')], ['nome', t('Ordem: nome')]]} /></div></div>
        {GRUPOS.map(g => {
          const l = evoLista.filter(x => x.grupo === g);
          if (!l.length) return null;
          if (f.ordemEvo) l.sort(f.ordemEvo === 'nome' ? peloNome : (a, b) => a.nat - b.nat);
          return <Grupo key={g} titulo={nomes[g][0]} nota={nomes[g][1]} n={l.length}>{l.map(x => <li key={x.nat}><Cartao e={x.e} abrir={abrir}><ComoEvolui x={x} entrada={entrada} /></Cartao></li>)}</Grupo>;
        })}
        {evoLista.length ? (T.quetzal || T.unbound || T.expansion ? null : <p class="hint">{t('Os jeitos de evoluir são os dos jogos oficiais mais recentes; o jogo do save pode ser diferente.')}</p>)
          : evo.length ? nada : <p class="hint">{t('Nenhum Pokémon do save evolui para uma espécie que falta.')}</p>}
      </> : null}</Parte>

      {baixarLugares ? <>
        <Parte k="capturar" atual={aba}>{aba !== 'capturar' ? null : !hunt ? espera : <>
          <div class="search-form"><Busca id="falta-q" rotulo="Pokémon" valor={f.q} mudar={q => mudar({ q })} />
            <div class="pdx-quick dex-fila">{tipos}
              <MenuDaFila aria-label={t('Região')} valor={f.regiao} mudar={regiao => mudar({ regiao })} opcoes={[['', t('Regiões')], ...L.mod.REGIONS.filter(r => hunt.regions.has(r)).map(r => [r, L.mod.regionName(r)])]} />
              <MenuDaFila aria-label={t('Ordem')} valor={f.ordem} mudar={ordem => mudar({ ordem })} opcoes={[['', t('Ordem: nº')], ['nome', t('Ordem: nome')], ['chance', t('Ordem: chance')]]} />{direto}{lendarios}</div></div>
          <ul class="results">{capLista.slice(0, nCap).map(x => <li key={x.nat}><Cartao e={x.e} abrir={abrir}><L.mod.OndeFica x={x} entrada={entrada} natDe={id => L.mod.natDe(id, T.quetzal)} /></Cartao></li>)}</ul>
          <MostrarMais n={nCap} total={capLista.length} mais={maisCap} />
          {semLugar.length ? <Grupo titulo={t('Sem lugar conhecido')} nota={t('Estão nos dados do jogo, mas o app não achou nenhum encontro deles na ROM. Podem vir de evento, presente, ovo ou troca.')} n={semLugar.length}>
            {semLugar.map(e => <li key={e.nat}><Cartao e={e} abrir={abrir} /></li>)}</Grupo> : null}
          {!capLista.length && !semLugar.length ? nada : null}
          <L.mod.Fonte />
        </>}</Parte>
        <Parte k="lugar" atual={aba}>{aba !== 'lugar' ? null : !hunt ? espera : <>
          <div class="search-form"><Busca id="falta-ql" rotulo={t('Pokémon ou lugar')} valor={f.q} mudar={q => mudar({ q })} /><div class="pdx-quick dex-fila">{tipos}{direto}{lendarios}</div></div>
          <L.mod.PorLugar hunt={hunt} casa={casa} entrada={entrada} abrir={abrir} natDe={id => L.mod.natDe(id, T.quetzal)} termo={termo}
            passa={(e, comBusca) => passa(e, comBusca) && lendario(e)} direto={f.direto} />
          <L.mod.Fonte />
        </>}</Parte></>
        : <Parte k="todos" atual={aba}>{aba !== 'todos' ? null : <>
          <div class="search-form"><Busca id="falta-q" rotulo="Pokémon" valor={f.q} mudar={q => mudar({ q })} />
            <div class="pdx-quick dex-fila">{tipos}<MenuDaFila aria-label={t('Ordem')} valor={f.ordem} mudar={ordem => mudar({ ordem })} opcoes={[['', t('Ordem: nº')], ['nome', t('Ordem: nome')]]} />
              {info.seen ? <Atalho ligado={f.visto} onClick={() => mudar({ visto: !f.visto })}>{t('Já vistos')}</Atalho> : null}{lendarios}</div></div>
          <ul class="results">{todos.slice(0, nCap).map(x => { const de = info.evolve.get(x.nat); return (
            <li key={x.nat}><Cartao e={x.e} abrir={abrir}>{de ? <span class="falta-onde"><span><Sinal id="sobe" /> {t('Evoluindo {list}', { list: de.join(', ') })}</span></span> : null}
              {info.seen && info.seen.has(x.nat) ? <span class="falta-onde">{t('Já visto')}</span> : null}</Cartao></li>); })}</ul>
          <MostrarMais n={nCap} total={todos.length} mais={maisCap} />
          {!todos.length ? nada : null}
        </>}</Parte>}
    </Topo>
  );
}

const Topo = ({ voltar, children }) => (
  <div class="falta"><div class="falta-barra"><button type="button" class="btn btn-ghost btn-icon" aria-label={t('Voltar')} onClick={voltar}><Desenho id="esq" /></button><h2>{t('O que falta')}</h2></div>{children}</div>
);
const Grupo = ({ titulo, nota, n, children }) => (
  <section class="falta-grupo"><h3>{titulo} <span class="learn-count">{num(n)}</span></h3>{nota ? <p class="hint">{nota}</p> : null}<ul class="results">{children}</ul></section>
);

export const desenharFalta = (el, p) => montar(el, <OQueFalta {...p} />);
