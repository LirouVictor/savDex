// Dois Pokémon lado a lado: o Versus da Dex geral e o "VS" da Dex do save.

import { t } from '../i18n.js';
import { muLabel } from '../ui/multiplicador.js';
import { Abre, Sprite, Tipo } from './base.jsx';

const Cabeca = ({ x }) => {
  const cartao = (
    <Abre {...x.abre} class="cmp-head"><Sprite src={x.src} class={x.icone ? 'ico' : undefined} /><b>{x.nome}</b>{x.forma ? <small>{x.forma}</small> : null}
      <span class="cmp-types">{x.tipos.map(k => <Tipo key={k} t={k} />)}</span></Abre>
  );
  return x.acao ? <div class="dex-vs-cab">{cartao}{x.acao}</div> : cartao;
};
const Num = ({ x, y }) => <td class={`num${x > y ? ' cmp-hi' : ''}`}>{x}{x > y ? <span class="sr"> ({t('maior')})</span> : null}</td>;
const Barra = ({ x, lado }) => <td class={`cmp-bar ${lado}`}><div class="bar"><i style={`width:${Math.round(Math.min(1, x / 255) * 100)}%;--h:${Math.round(Math.min(1, x / 150) * 120)}`} /></div></td>;
const Vezes = ({ x }) => (x == null ? <span class="cmp-n">1×</span> : <span class={`mu-x ${x > 1 ? 'weak' : x > 0 ? 'resist' : 'immune'}`}>{muLabel(x)}</span>);
const porTipo = dano => new Map(dano.flatMap(([x, l]) => l.map(k => [k, x])));

function Dano({ a, b, tipos, titulo: H }) {
  const ma = porTipo(a), mb = porTipo(b);
  const todos = tipos.filter(k => ma.has(k) || mb.has(k));
  // O que muda entre os dois primeiro; o que é igual fica recolhido
  const muda = todos.filter(k => ma.get(k) !== mb.get(k)), igual = todos.filter(k => ma.get(k) === mb.get(k));
  const Tabela = ({ l }) => <table class="cmp-mu"><tbody>{l.map(k => <tr key={k}><td><Vezes x={ma.get(k)} /></td><th scope="row"><Tipo t={k} /></th><td><Vezes x={mb.get(k)} /></td></tr>)}</tbody></table>;
  return (
    <section class="dsec"><H>{t('Dano recebido')}</H>
      {muda.length ? <Tabela l={muda} /> : <p class="hint">{t('Recebem o mesmo dano de todos os tipos.')}</p>}
      {igual.length ? <details class="cmp-same"><summary>{t('Iguais nos dois ({n})', { n: igual.length })}</summary><Tabela l={igual} /></details> : null}
      <p class="hint">{t('Só pelos tipos; não conta habilidade nem item.')}</p></section>
  );
}

/**
 * @param {{ a: object, b: object, stats: Array<[string, number, number]>, tipos: string[], titulo?: string }} p
 *   cada lado: { abre, src, icone, nome, forma, tipos, total, dano: [[multiplicador, tipos]], habilidades: elemento ou null, acao };
 *   `stats`: [nome, valor de a, valor de b]; `tipos`: os que existem no jogo ou na geração, em ordem
 */
export const Comparacao = ({ a, b, stats, tipos, titulo: H = 'h2' }) => (
  <div class="cmp">
    <div class="cmp-heads"><Cabeca x={a} /><span class="cmp-x" aria-hidden="true">VS</span><Cabeca x={b} /></div>
    <section class="dsec"><H>{t('Stats base')}</H>
      <table class="stats cmp-stats"><tbody>
        {stats.map(([n, x, y]) => <tr key={n}><Barra x={x} lado="l" /><Num x={x} y={y} /><th scope="row">{n}</th><Num x={y} y={x} /><Barra x={y} lado="r" /></tr>)}
        <tr class="pdx-total"><td /><Num x={a.total} y={b.total} /><th scope="row">{t('Total')}</th><Num x={b.total} y={a.total} /><td /></tr>
      </tbody></table></section>
    {a.habilidades || b.habilidades ? <section class="dsec"><H>{t('Habilidades')}</H><div class="cmp-abs"><p>{a.habilidades || '—'}</p><p>{b.habilidades || '—'}</p></div></section> : null}
    <Dano a={a.dano} b={b.dano} tipos={tipos} titulo={H} />
  </div>
);
