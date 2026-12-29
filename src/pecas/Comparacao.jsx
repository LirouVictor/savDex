// Dois Pokémon lado a lado: o Versus da Dex geral e o "VS" da Dex do save.

import { useState } from 'preact/hooks';
import { nome, nomeForma, t } from '../i18n.js';
import { muLabel } from '../ui/multiplicador.js';
import { larguraDaBarra } from '../ui/stats-barra.js';
import { Abre, Menu, Sinal, Sprite, Tipo } from './base.jsx';

const cor = x => (x?.tipos[0] ? ` t-${x.tipos[0]}` : '');

/** Metade do topo. Sem Pokémon (`x` nulo), o lugar de quem falta. */
const Metade = ({ x, vazio, aceso }) => (x ? (
  <div class={`vs-lado${cor(x)}`} data-aceso={aceso ? '' : undefined}>
    <Abre {...x.abre} class="vs-abre">
      <span class="vs-foto"><Sprite key={x.src} src={x.src} data-centro="" loading={undefined} width="112" height="112" /></span>
      <span class="vs-quem"><b>{x.nome}</b>{x.forma ? <small>{nomeForma(x.forma)}</small> : null}<span class="vs-tipos">{x.tipos.map(k => <Tipo key={k} t={k} />)}</span></span>
    </Abre>
    {x.acao}
  </div>
) : <div class="vs-lado vs-vago" data-aceso={aceso ? '' : undefined}><span class="vs-foto" aria-hidden="true">?</span><span class="vs-quem"><b>{vazio}</b></span></div>);

/** Os dois na cor do tipo, com o VS no meio. `aceso`: 'a' ou 'b', o lado que está sendo escolhido. */
export const TopoDoVersus = ({ a, b, vazio, aceso }) => (
  <div class="vs-topo"><Metade x={a} vazio={vazio} aceso={aceso === 'a'} /><span class="vs-x" aria-hidden="true">VS</span><Metade x={b} vazio={vazio} aceso={aceso === 'b'} /></div>
);

/** O nome mais curto que separa um do outro: duas formas do mesmo Pokémon ficam com o nome da forma. */
const curto = (x, outro) => (x.nome === outro.nome && x.forma ? nomeForma(x.forma) : nome(x.nome));

const Vezes = ({ x }) => <span class={`mu-x ${x > 1 ? 'weak' : x === 1 ? 'igual' : x > 0 ? 'resist' : 'immune'}`}>{muLabel(x)}</span>;
const porTipo = dano => { const m = new Map(dano.flatMap(([x, l]) => l.map(k => [k, x]))); return k => m.get(k) ?? 1; };

/** Quem ataca primeiro, e quanto o golpe do próprio tipo de cada um tira do outro. */
function FrenteAFrente({ a, b, da, db, spe, titulo: H }) {
  const [x, y] = spe, na = curto(a, b), nb = curto(b, a);
  // Aqui o 2× é bom para quem ataca: as cores do dano recebido diriam o contrário
  const Ataca = ({ de, nome, em }) => (
    <div class={`vs-ataca${cor(de)}`}><p>{t('{nome} ataca', { nome })}</p>
      <ul>{de.tipos.map(k => <li key={k}><Tipo t={k} /><span class={`mu-x ${em(k) > 1 ? 'resist' : em(k) === 1 ? 'igual' : 'immune'}`}>{muLabel(em(k))}</span></li>)}</ul></div>
  );
  return (
    <section class="dsec vs-frente"><H>{t('Frente a frente')}</H>
      <p class="vs-rapido">{x === y ? t('Empate em Speed: {n}', { n: x }) : <><b>{x > y ? na : nb}</b> {t('é mais rápido: {a} × {b} de Speed', { a: Math.max(x, y), b: Math.min(x, y) })}</>}</p>
      <div class="vs-dupla"><Ataca de={a} nome={na} em={db} /><Ataca de={b} nome={nb} em={da} /></div>
      <p class="hint">{t('Dano dos golpes do próprio tipo no outro, sem contar itens.')}</p>
    </section>
  );
}

/** Barras que crescem do meio para fora. No meio, o stat e quanto o maior tem a mais, com a seta para o lado dele. */
function Stats({ a, b, stats, titulo: H }) {
  const Barra = ({ x, y, de, lado }) => (
    <span class={`vs-t ${lado}${cor(de)}${x < y ? ' menor' : ''}`}><span class="vs-b" style={`width:${larguraDaBarra(x)}%`}><b>{x}</b>{x > y ? <span class="sr"> ({t('maior')})</span> : null}</span></span>
  );
  const Meio = ({ n, x, y }) => (
    <span class="vs-n"><span>{n}</span>{x === y ? <small>=</small> : <small aria-hidden="true">{x > y ? <Sinal id="esq-p" /> : null}+{Math.abs(x - y)}{y > x ? <Sinal id="dir-p" /> : null}</small>}</span>
  );
  return (
    <section class="dsec"><H>{t('Stats base')}</H>
      <ul class="vs-stats">
        {stats.map(([n, x, y]) => <li key={n}><Barra x={x} y={y} de={a} lado="l" /><Meio n={n} x={x} y={y} /><Barra x={y} y={x} de={b} lado="r" /></li>)}
        <li class="vs-total"><b>{a.total}</b><Meio n={t('Total')} x={a.total} y={b.total} /><b>{b.total}</b></li>
      </ul>
    </section>
  );
}

function Dano({ a, b, da, db, habs, mudar, tipos, titulo: H }) {
  const todos = tipos.filter(k => da(k) !== 1 || db(k) !== 1);
  // O que muda entre os dois primeiro; o que é igual fica recolhido
  const muda = todos.filter(k => da(k) !== db(k)), igual = todos.filter(k => da(k) === db(k));
  const Tabela = ({ l }) => <table class="vs-mu"><tbody>{l.map(k => <tr key={k}><td><Vezes x={da(k)} /></td><th scope="row"><Tipo t={k} /></th><td><Vezes x={db(k)} /></td></tr>)}</tbody></table>;
  const Escolha = ({ x, k }) => {
    const l = Object.keys(x.dano);
    return l.length > 1 ? <Menu aria-label={t('Habilidade de {nome}', { nome: x.nome })} valor={habs[k]} mudar={h => mudar({ ...habs, [k]: h })} opcoes={l.map(o => [o, o || t('Só os tipos')])} /> : <span />;
  };
  return (
    <section class="dsec vs-dano"><H>{t('Dano recebido')}</H>
      {[a, b].some(x => Object.keys(x.dano).length > 1) ? <div class="vs-dupla search-form"><Escolha x={a} k="a" /><Escolha x={b} k="b" /></div> : null}
      {muda.length ? <><div class="vs-cab" aria-hidden="true"><span>{curto(a, b)}</span><i /><span>{curto(b, a)}</span></div><Tabela l={muda} /></> : <p class="hint">{t('Recebem o mesmo dano de todos os tipos.')}</p>}
      {igual.length ? <details class="cmp-same"><summary>{t('Iguais nos dois ({n})', { n: igual.length })}</summary><Tabela l={igual} /></details> : null}
    </section>
  );
}

/**
 * @param {{ a: object, b: object, stats: Array<[string, number, number]>, tipos: string[], titulo?: string }} p
 *   cada lado: { abre, src, nome, forma, tipos, total, dano: { '': [[multiplicador, tipos]], habilidade: … }, habilidades: elemento ou null, acao };
 *   `stats`: [nome, valor de a, valor de b], com Speed no fim; `tipos`: os que existem no jogo ou na geração, em ordem
 */
export function Comparacao({ a, b, stats, tipos, titulo: H = 'h2', aceso, children }) {
  const [habs, mudar] = useState({ a: '', b: '' });
  // Trocou o Pokémon: a habilidade escolhida para o anterior deixa de valer
  const danoDe = (x, h) => porTipo(x.dano[h] || x.dano['']);
  const da = danoDe(a, habs.a), db = danoDe(b, habs.b), comum = { a, b, da, db, titulo: H };
  const validas = { a: habs.a in a.dano ? habs.a : '', b: habs.b in b.dano ? habs.b : '' };
  return (
    <div class="vs">
      <TopoDoVersus a={a} b={b} aceso={aceso} />
      {children || <div class="vs-corpo">
        <div><FrenteAFrente {...comum} spe={stats.at(-1).slice(1)} />
          <Stats {...comum} stats={stats} />
          {a.habilidades || b.habilidades ? <section class="dsec"><H>{t('Habilidades')}</H><div class="vs-dupla vs-habs">{[[a, b], [b, a]].map(([x, outro], i) => <div key={i}><h4>{curto(x, outro)}</h4>{x.habilidades || '—'}</div>)}</div></section> : null}</div>
        <Dano {...comum} habs={validas} mudar={mudar} tipos={tipos} />
      </div>}
    </div>
  );
}
