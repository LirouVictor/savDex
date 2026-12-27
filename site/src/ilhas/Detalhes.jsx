// Páginas de um golpe, de uma habilidade e de um item.

import { GERACOES, na } from '../geracoes.js';
import { useDados, useGeracao } from './estado.js';
import { TopoGolpe } from '../../../src/pecas/TopoGolpe.jsx';
import { t } from '../../../src/i18n.js';
import { EscolhaGeracao, Frase, GruposDePokemon, Mon, Mudancas, Ref, Texto, IconeItem, Vizinhos, link } from './pecas.jsx';

const desde = (de, gs) => GERACOES.map(x => x.g).filter(x => (gs ? gs.includes(x) : x >= de));
const Novo = () => <p class="hint"><span class="badge">{t('provável')}</span> {t('Novidade recente, ainda não conferida em jogo.')}</p>;
/** Um grupo de Pokémon por posição na lista; a contagem é de Pokémon diferentes. */
const total = grupos => new Set(grupos.flatMap(s => (s ? s.split(' ') : [])).map(x => x.split('.')[0])).size;
const TIPO_GOLPE = { z: 'Z-Move', max: 'Max Move', gmax: 'G-Max Move' };

function ComoZ({ d }) {
  if (!d.z && !d.zSigla.length) return null;
  return (
    <section class="dsec"><h2>{t('Como Z-Move')}</h2>
      {d.z ? <p class="dx-text">{d.z.poder ? <Frase texto={t('Com {item}, vira {golpe} com {poder} de poder.')} item={<Ref r={d.z.item} tipo="itens" />} golpe={<Ref r={d.z.golpe} tipo="golpes" />} poder={<b>{d.z.poder}</b>} /> : t('Além do efeito normal, {efeito}.', { efeito: d.z.texto })}</p> : null}
      {d.zSigla.map(([golpe, item]) => <p class="dx-text" key={golpe[0]}><Frase texto={t('Com {item}, vira {golpe}. Só para o Pokémon certo.')} item={<Ref r={item} tipo="itens" />} golpe={<Ref r={golpe} tipo="golpes" />} /></p>)}
    </section>
  );
}

export function Golpe({ json }) {
  const d = useDados(json);
  const gs = d.so ? [7] : d.k === 'z' ? [7] : d.k ? [8] : desde(d.g);
  const { g, pedida } = useGeracao(gs);
  const [tipo, cat, poder, prec, pp, prio] = na(d.v, g), texto = na(d.t, g), quem = d.quem[g] || ['', '', '', '', ''], tm = d.tm[g];
  return (<>
    <Vizinhos tipo="golpes" url={d.url} viz={d.viz} onde="estreito" />
    <article class="win mon mv-detail">
      <TopoGolpe nome={d.nome} tipo={tipo} cat={d.k && d.k !== 'z' ? null : cat} poder={poder} precisao={prec} pp={d.k ? null : pp} semNumeros={d.k && d.k !== 'z'}
        etiquetas={<>{d.k ? <li class="pdx-chip">{TIPO_GOLPE[d.k]}</li> : null}{tm ? <li><a class="pdx-chip" href={link('itens', tm[0])}>{tm[1]}</a></li> : null}
          {prio ? <li class="pdx-chip">{t('Prioridade {n}', { n: prio > 0 ? `+${prio}` : prio })}</li> : null}{d.so ? <li class="pdx-chip">{t('Só em {jogo}', { jogo: d.so })}</li> : null}</>}>
        <Texto texto={texto} falta={t('Ainda sem descrição.')} />
        {g <= 3 && cat !== 2 && !d.k ? <p class="hint">{t(cat ? 'Até a geração 3, a categoria vinha do tipo: todo golpe {tipo} era especial.' : 'Até a geração 3, a categoria vinha do tipo: todo golpe {tipo} era físico.', { tipo })}</p> : null}
        {d.fora.includes(g) ? <p class="hint">{t('Não dá para usar na geração {g}.', { g })}</p> : null}
        {d.novo ? <Novo /> : null}
      </TopoGolpe>
      <EscolhaGeracao g={g} pedida={pedida} gs={gs} oque={t('Este golpe')}><Vizinhos tipo="golpes" url={d.url} viz={d.viz} onde="largo" /></EscolhaGeracao>
      {d.cristal ? <section class="dsec"><h2>{t('Como usar')}</h2><p class="dx-text"><Frase texto={d.cristal.base ? t('Segurando {item}, a partir de {golpe}.') : t('Segurando {item}, a partir de qualquer golpe de dano do tipo {tipo}. O poder está na página de cada golpe.')} item={<Ref r={d.cristal.item} tipo="itens" />} golpe={d.cristal.base ? <Ref r={d.cristal.base} tipo="golpes" /> : null} tipo={tipo} /></p></section> : null}
      {d.k === 'max' ? <section class="dsec"><h2>{t('Como usar')}</h2><p class="dx-text">{d.nome === 'Max Guard' ? t('Em Dynamax, todo golpe de status vira Max Guard.') : t('Em Dynamax, todo golpe de dano do tipo {tipo} vira {nome}. O poder está na página de cada golpe.', { tipo, nome: d.nome })}</p></section> : null}
      {d.dono?.length ? <section class="dsec"><h2>{t('Quem usa')}</h2><ul class="sp-chips">{d.dono.map(e => <li key={e[0]}><Mon e={e} /></li>)}</ul></section> : null}
      {g === 7 ? <ComoZ d={d} /> : null}
      {g === 8 && d.max ? <section class="dsec"><h2>{t('Em Dynamax')}</h2><p class="dx-text"><Frase texto={t('Vira {golpe} com {poder} de poder.')} golpe={<Ref r={d.max.golpe} tipo="golpes" />} poder={<b>{d.max.poder}</b>} /></p></section> : null}
      {d.k ? null : <Mudancas mudou={d.mudou} g={g} vazio={t('Os mesmos valores e o mesmo efeito desde que surgiu.')} />}
      {d.k ? null : <section class="dsec dex-quem"><h2>{t('Quem aprende')} <span class="learn-count">{total(quem)}</span></h2>
        <GruposDePokemon chave={g} amostra={d.amostra} vazio={t('Nenhum Pokémon aprende este golpe na geração {g}, pelos dados que temos.', { g })}
          grupos={[[t('Por nível'), quem[0]], [tm ? t('Por {tm}', { tm: tm[1] }) : t('Por TM'), quem[1]], [t('Por tutor'), quem[2]], [t('De ovo'), quem[3]], [t('Já sabia antes de evoluir'), quem[4]]]} /></section>}
    </article></>
  );
}

export function Habilidade({ json }) {
  const d = useDados(json);
  const gs = desde(d.g);
  const { g, pedida } = useGeracao(gs);
  const quem = d.quem[g] || ['', '', '', ''];
  return (<>
    <Vizinhos tipo="habilidades" url={d.url} viz={d.viz} onde="estreito" />
    <article class="win mon mv-detail">
      <div class="mon-hero"><h1>{d.nome}</h1><Texto texto={na(d.t, g)} falta={t('Ainda sem descrição.')} />{d.novo ? <Novo /> : null}</div>
      <EscolhaGeracao g={g} pedida={pedida} gs={gs} oque={t('Esta habilidade')}><Vizinhos tipo="habilidades" url={d.url} viz={d.viz} onde="largo" /></EscolhaGeracao>
      <Mudancas mudou={d.mudou} g={g} vazio={t('O mesmo efeito desde que surgiu.')} />
      <section class="dsec dex-quem"><h2>{t('Quem tem')} <span class="learn-count">{total(quem)}</span></h2>
        <GruposDePokemon chave={g} amostra={d.amostra} vazio={t('Nenhum Pokémon tem esta habilidade na geração {g}.', { g })}
          grupos={[[t('Habilidade comum'), quem[0]], [t('Habilidade oculta'), quem[1]], [t('Especial'), quem[2]], [t('Na Mega Evolução'), quem[3]]]} /></section>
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
    <Vizinhos tipo="itens" url={d.url} viz={d.viz} onde="estreito" />
    <article class="win mon mv-detail">
      <div class="mon-hero"><div class="dex-it">{d.sprite ? <IconeItem id={d.sprite} /> : null}<h1>{d.nome}</h1></div>
        <ul class="pdx-chips"><li class="pdx-chip">{d.grupo}</li></ul>
        {tm ? <p class="dx-text"><Frase texto={t('Ensina {golpe} na geração {g}.')} golpe={<a href={link('golpes', tm[1])}><b>{tm[2]}</b></a>} g={tm[0]} /></p> : <Texto texto={na(d.t, g)} falta={t('Ainda sem descrição.')} />}
        {d.gs.includes(g) ? null : <p class="hint">{t('Não aparece na geração {g}.', { g })}</p>}{d.novo ? <Novo /> : null}</div>
      <EscolhaGeracao g={g} pedida={pedida} gs={gs} oque={t('Este item')}><Vizinhos tipo="itens" url={d.url} viz={d.viz} onde="largo" /></EscolhaGeracao>
      {d.tm.length > 1 ? <section class="dsec"><h2>{t('Em cada geração')}</h2><ul class="dex-tms">{d.tm.map(([de, url, nome]) => <li key={de} class={de === g ? 'aqui' : undefined}><span>{t('Geração {n}', { n: de })}</span><a href={link('golpes', url)}><b>{nome}</b></a></li>)}</ul></section> : null}
      {d.z ? <section class="dsec"><h2>Z-Move</h2><p class="dx-text"><Frase texto={d.z.base ? t('{golpe}, a partir de {base}.') : '{golpe}.'} golpe={<Ref r={d.z.golpe} tipo="golpes" />} base={d.z.base ? <Ref r={d.z.base} tipo="golpes" /> : null} /></p></section> : null}
      {d.mega.length ? <section class="dsec"><h2>{t('Quem usa')}</h2><ul class="sp-chips">{d.mega.map(e => <li key={e[0]}><Mon e={e} /></li>)}</ul></section> : null}
      {evolui.length ? <section class="dsec"><h2>{t('Evoluções com este item')} <span class="learn-count">{evolui.length}</span></h2>
        <ul class="dex-evos">{evolui.map(([a, b, como], i) => <li key={i}><Mon e={a} /><span class="evo-arrow" aria-hidden="true" /><Mon e={b} />{como === d.nome ? null : <small>{como}</small>}</li>)}</ul></section> : null}
      {d.mudou.length ? <Mudancas mudou={d.mudou} g={g} /> : null}
    </article></>
  );
}
