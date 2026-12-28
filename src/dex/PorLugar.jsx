// O que falta, com os encontros lidos da ROM (Quetzal): onde fica cada espécie (aba Capturar) e os lugares no mapa, os que
// têm mais espécies que faltam primeiro (aba Por lugar). Pacote à parte, pelas tabelas de encontros e pelos mapas.

import { useState } from 'preact/hooks';
import { t, num } from '../i18n.js';
import { semAcento } from '../pecas/base.jsx';
import { AbasDasRegioes, Mapa, comoAparece } from '../pokedex/Lugares.jsx';
import { REGIONS } from '../pokedex/wild.js';
import { Cartao, ComMini, ComNome } from './Falta.jsx';

export { huntPlaces, melhorLugar, natDe } from './hunt.js';
export { REGIONS, regionName } from '../pokedex/wild.js';

const Capture = ({ via, entrada, natDe }) => <ComMini nat={natDe(via)}><ComNome texto={t('Capture {name} e evolua')} nome={entrada(natDe(via), via).species.name} /></ComMini>;

/** O melhor lugar de uma espécie (melhorLugar) e em quantos outros ela aparece. */
export const OndeFica = ({ x, entrada, natDe }) => (<>
  {x.mon.via != null ? <Capture via={x.mon.via} entrada={entrada} natDe={natDe} /> : null}
  <span class="falta-onde"><span><strong>{x.place.name}</strong>{x.lugares > 1 ? <> <span title={t(x.lugares === 2 ? 'e mais 1 lugar' : 'e mais {n} lugares', { n: x.lugares - 1 })}>+{x.lugares - 1}</span></> : null}</span><span>{comoAparece(x.row)}</span></span>
</>);

export const Fonte = () => <p class="hint">{t('Lugares, níveis e chances lidos da ROM do Quetzal, com as chances pelas regras do motor. Toque num Pokémon para ver todos os lugares e os requisitos dele.')}</p>;

/**
 * @param {{ hunt: object, casa?: string|null, entrada: (nat: number, id?: number) => object, natDe: (id: number) => number,
 *   passa: (e: object, comBusca: boolean) => boolean, termo?: string, direto?: boolean, abrir: (e, el) => void, inicio?: number }} p
 *   `casa` = a região do jogador, onde abre se tiver lugares; `termo` também acha o lugar pelo nome; `inicio` = o lugar aberto
 */
export function PorLugar({ hunt, casa = null, entrada, natDe, passa, termo = '', direto = false, abrir, inicio = -1 }) {
  const regioes = REGIONS.filter(r => hunt.regions.has(r));
  const [escolhida, setEscolhida] = useState(casa), [aberto, setAberto] = useState(inicio);
  if (!regioes.length) return <p class="hint">{t('Nada do que falta aparece na natureza do jogo.')}</p>;
  const regiao = regioes.includes(escolhida) ? escolhida : regioes[0];
  const daRegiao = r => hunt.regions.get(r).map(p => {
    const achou = !!termo && semAcento(p.name).includes(termo);
    const mons = p.mons.map(m => ({ ...m, e: entrada(m.nat, m.id) })).filter(m => passa(m.e, !achou) && (!direto || m.via == null));
    return { ...p, mons, count: new Set(mons.map(m => m.nat)).size };
  }).filter(p => p.count).sort((a, b) => b.count - a.count || a.place - b.place);
  const por = new Map(regioes.map(r => [r, daRegiao(r)])), lugares = por.get(regiao);
  const quantos = r => new Set(por.get(r).flatMap(p => p.mons.map(m => m.nat))).size;
  const i = lugares.findIndex(p => p.place === aberto);
  return (<>
    <AbasDasRegioes regioes={regioes} atual={regiao} mudar={r => { setEscolhida(r); setAberto(-1); }} quantos={quantos} />
    {lugares.length ? <div class="falta-lugar wild-region">
      {/* Quase todo lugar da região está na lista: marcar todos cobriria o mapa e esconderia o aberto */}
      <Mapa regiao={regiao} lugares={lugares.map(p => p.place)} ligado={i} soLigado />
      {/* Só se desenha o aberto: no começo do jogo são centenas de espécies por região */}
      <ul class="falta-lugares">{lugares.map(p => (
        <li key={p.place}><button type="button" class="falta-lug" aria-expanded={String(p.place === aberto)} onClick={() => setAberto(p.place === aberto ? -1 : p.place)}>
          <b>{p.name}</b><span>{num(p.count)}<span class="sr"> {t('que faltam')}</span></span></button>
          {p.place === aberto ? <ul class="results">{p.mons.map(m => (
            <li key={m.id}><Cartao e={m.e} abrir={abrir}>{m.via != null ? <Capture via={m.via} entrada={entrada} natDe={natDe} /> : null}
              <span class="falta-onde">{m.rows.map((r, k) => <span key={k}>{comoAparece(r)}</span>)}</span></Cartao></li>))}</ul> : null}</li>))}</ul>
    </div> : <p class="hint" role="status">{t('Nenhum Pokémon com esses filtros.')}</p>}
  </>);
}
