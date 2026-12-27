// Páginas de um golpe, de uma habilidade e de um item.

import { GERACOES, na } from '../geracoes.js';
import { useDados, useGeracao } from './estado.js';
import { EscolhaGeracao, Tipo, Categoria, GruposDePokemon, Mon, Mudancas, Ref, Texto, IconeItem, Vizinhos, link } from './pecas.jsx';

const desde = (de, gs) => GERACOES.map(x => x.g).filter(x => (gs ? gs.includes(x) : x >= de));
const Novo = () => <p class="hint"><span class="badge">provável</span> Novidade recente, ainda não conferida em jogo.</p>;
/** Um grupo de Pokémon por posição na lista; a contagem é de Pokémon diferentes. */
const total = grupos => new Set(grupos.flatMap(s => (s ? s.split(' ') : [])).map(x => x.split('.')[0])).size;
const TIPO_GOLPE = { z: 'Z-Move', max: 'Max Move', gmax: 'G-Max Move' };

function ComoZ({ d }) {
  if (!d.z && !d.zSigla.length) return null;
  return (
    <section class="dsec"><h2>Como Z-Move</h2>
      {d.z ? <p class="dx-text">{d.z.poder ? <>Com <Ref r={d.z.item} tipo="itens" />, vira <Ref r={d.z.golpe} tipo="golpes" /> com <b>{d.z.poder}</b> de poder.</> : <>Além do efeito normal, {d.z.texto}.</>}</p> : null}
      {d.zSigla.map(([golpe, item]) => <p class="dx-text" key={golpe[0]}>Com <Ref r={item} tipo="itens" />, vira <Ref r={golpe} tipo="golpes" />. Só para o Pokémon certo.</p>)}
    </section>
  );
}

export function Golpe({ json }) {
  const d = useDados(json);
  const gs = d.so ? [7] : d.k === 'z' ? [7] : d.k ? [8] : desde(d.g);
  const { g, pedida } = useGeracao(gs);
  const [tipo, cat, poder, prec, pp, prio] = na(d.v, g), t = na(d.t, g), quem = d.quem[g] || ['', '', '', '', ''], tm = d.tm[g];
  return (<>
    <Vizinhos tipo="golpes" url={d.url} viz={d.viz} />
    <article class="win mon mv-detail">
      <div class={`mon-hero dx-hero t-${tipo}`}>
        <h1>{d.nome}</h1>
        <ul class="pdx-chips"><li><Tipo t={tipo} /></li>{d.k && d.k !== 'z' ? null : <li><Categoria c={cat} /></li>}{d.k ? <li class="pdx-chip">{TIPO_GOLPE[d.k]}</li> : null}{tm ? <li><a class="pdx-chip" href={link('itens', tm[0])}>{tm[1]}</a></li> : null}
          {prio ? <li class="pdx-chip">Prioridade {prio > 0 ? `+${prio}` : prio}</li> : null}{d.so ? <li class="pdx-chip">Só em {d.so}</li> : null}</ul>
        {d.k && d.k !== 'z' ? null : <dl class="dx-stats"><div><dt>Poder</dt><dd>{poder > 1 ? poder : '—'}</dd></div><div><dt>Precisão</dt><dd>{prec ? `${prec}%` : '—'}</dd></div><div><dt>PP</dt><dd>{d.k ? '—' : pp || '—'}</dd></div></dl>}
        <Texto t={t} falta="Ainda sem descrição." />
        {g <= 3 && cat !== 2 && !d.k ? <p class="hint">Até a geração 3, a categoria vinha do tipo: todo golpe {tipo} era {cat ? 'especial' : 'físico'}.</p> : null}
        {d.fora.includes(g) ? <p class="hint">Não dá para usar na geração {g}.</p> : null}
        {d.novo ? <Novo /> : null}
      </div>
      <EscolhaGeracao g={g} pedida={pedida} gs={gs} oque="Este golpe" />
      {d.cristal ? <section class="dsec"><h2>Como usar</h2><p class="dx-text">Segurando <Ref r={d.cristal.item} tipo="itens" />{d.cristal.base ? <>, a partir de <Ref r={d.cristal.base} tipo="golpes" />.</> : <>, a partir de qualquer golpe de dano do tipo {tipo}. O poder está na página de cada golpe.</>}</p></section> : null}
      {d.k === 'max' ? <section class="dsec"><h2>Como usar</h2><p class="dx-text">{d.nome === 'Max Guard' ? 'Em Dynamax, todo golpe de status vira Max Guard.' : `Em Dynamax, todo golpe de dano do tipo ${tipo} vira ${d.nome}. O poder está na página de cada golpe.`}</p></section> : null}
      {d.dono?.length ? <section class="dsec"><h2>Quem usa</h2><ul class="sp-chips">{d.dono.map(e => <li key={e[0]}><Mon e={e} /></li>)}</ul></section> : null}
      {g === 7 ? <ComoZ d={d} /> : null}
      {g === 8 && d.max ? <section class="dsec"><h2>Em Dynamax</h2><p class="dx-text">Vira <Ref r={d.max.golpe} tipo="golpes" /> com <b>{d.max.poder}</b> de poder.</p></section> : null}
      {d.k ? null : <Mudancas mudou={d.mudou} g={g} vazio="Os mesmos valores e o mesmo efeito desde que surgiu." />}
      {d.k ? null : <section class="dsec dex-quem"><h2>Quem aprende <span class="learn-count">{total(quem)}</span></h2>
        <GruposDePokemon chave={g} amostra={d.amostra} vazio={`Nenhum Pokémon aprende este golpe na geração ${g}, pelos dados que temos.`}
          grupos={[['Por nível', quem[0]], [tm ? `Por ${tm[1]}` : 'Por TM', quem[1]], ['Por tutor', quem[2]], ['De ovo', quem[3]], ['Já sabia antes de evoluir', quem[4]]]} /></section>}
    </article></>
  );
}

export function Habilidade({ json }) {
  const d = useDados(json);
  const gs = desde(d.g);
  const { g, pedida } = useGeracao(gs);
  const quem = d.quem[g] || ['', '', '', ''];
  return (<>
    <Vizinhos tipo="habilidades" url={d.url} viz={d.viz} />
    <article class="win mon mv-detail">
      <div class="mon-hero"><h1>{d.nome}</h1><Texto t={na(d.t, g)} falta="Ainda sem descrição." />{d.novo ? <Novo /> : null}</div>
      <EscolhaGeracao g={g} pedida={pedida} gs={gs} oque="Esta habilidade" />
      <Mudancas mudou={d.mudou} g={g} vazio="O mesmo efeito desde que surgiu." />
      <section class="dsec dex-quem"><h2>Quem tem <span class="learn-count">{total(quem)}</span></h2>
        <GruposDePokemon chave={g} amostra={d.amostra} vazio={`Nenhum Pokémon tem esta habilidade na geração ${g}.`}
          grupos={[['Habilidade comum', quem[0]], ['Habilidade oculta', quem[1]], ['Especial', quem[2]], ['Na Mega Evolução', quem[3]]]} /></section>
    </article></>
  );
}

export function Item({ json }) {
  const d = useDados(json);
  const gs = desde(d.g);
  const { g, pedida } = useGeracao(gs);
  const tm = d.tm.filter(x => x[0] <= g).at(-1);
  const evolui = d.evolui.filter(x => x[3] <= g);
  return (<>
    <Vizinhos tipo="itens" url={d.url} viz={d.viz} />
    <article class="win mon mv-detail">
      <div class="mon-hero"><div class="dex-it">{d.sprite ? <IconeItem id={d.sprite} /> : null}<h1>{d.nome}</h1></div>
        <ul class="pdx-chips"><li class="pdx-chip">{d.grupo}</li></ul>
        {tm ? <p class="dx-text">Ensina <a href={link('golpes', tm[1])}><b>{tm[2]}</b></a> na geração {tm[0]}.</p> : <Texto t={na(d.t, g)} falta="Ainda sem descrição." />}
        {d.gs.includes(g) ? null : <p class="hint">Não aparece na geração {g}.</p>}{d.novo ? <Novo /> : null}</div>
      <EscolhaGeracao g={g} pedida={pedida} gs={gs} oque="Este item" />
      {d.tm.length > 1 ? <section class="dsec"><h2>Em cada geração</h2><ul class="dex-tms">{d.tm.map(([de, url, nome]) => <li key={de} class={de === g ? 'aqui' : undefined}><span>Geração {de}</span><a href={link('golpes', url)}><b>{nome}</b></a></li>)}</ul></section> : null}
      {d.z ? <section class="dsec"><h2>Z-Move</h2><p class="dx-text"><Ref r={d.z.golpe} tipo="golpes" />{d.z.base ? <>, a partir de <Ref r={d.z.base} tipo="golpes" /></> : null}.</p></section> : null}
      {d.mega.length ? <section class="dsec"><h2>Quem usa</h2><ul class="sp-chips">{d.mega.map(e => <li key={e[0]}><Mon e={e} /></li>)}</ul></section> : null}
      {evolui.length ? <section class="dsec"><h2>Evoluções com este item <span class="learn-count">{evolui.length}</span></h2>
        <ul class="dex-evos">{evolui.map(([a, b, como], i) => <li key={i}><Mon e={a} /><span class="evo-arrow" aria-hidden="true" /><Mon e={b} />{como === d.nome ? null : <small>{como}</small>}</li>)}</ul></section> : null}
      {d.mudou.length ? <Mudancas mudou={d.mudou} g={g} /> : null}
    </article></>
  );
}
