// "Onde encontrar" (Quetzal): as abas das regiões, o mapa e os lugares. O mapa também serve a "Onde capturar"
// (src/dex/PorLugar.jsx).

import { useRef, useState } from 'preact/hooks';
import { t, num } from '../i18n.js';
import { Sprite } from '../pecas/base.jsx';
import { Info } from '../pecas/Dica.jsx';
import { iconSrc } from '../ui/sprites.js';
import { METHOD, REGIONS, STATIC, lv, mapaDe, regionName, requisitos, wildAncestor, wildPlaces } from './wild.js';

export { obtainable } from './wild.js';

/** O mapa da região com um retângulo em cada lugar; `ligado` = a posição do que está em destaque; `soLigado` = só marca esse. */
export function Mapa({ regiao, lugares, ligado, soLigado = false, ...resto }) {
  const { src, w, h, pinos } = mapaDe(regiao, lugares);
  return (
    <div class="wild-map" style={`aspect-ratio:${w}/${h}`} {...resto}>
      <img src={src} width={w} height={h} alt={t('Mapa de {r}', { r: regionName(regiao) })} decoding="async" loading="lazy" />
      {pinos.map((p, i) => (p && (!soLigado || i === ligado) ? <span key={i} class={`wild-pin${i === ligado ? ' on' : ''}`} style={p} /> : null))}
      {ligado >= 0 && !pinos[ligado] ? <p class="wild-fora" role="status">{t('O jogo não mostra este lugar no mapa.')}</p> : null}
    </div>
  );
}

/** `quantos(região)` = o número ao lado do nome. */
export const AbasDasRegioes = ({ regioes, atual, mudar, quantos }) => (
  <div class="wild-tabs" role="group" aria-label={t('Região')}>{regioes.map(r => (
    <button key={r} type="button" class="btn btn-ghost" aria-pressed={String(r === atual)} onClick={() => mudar(r)}>{regionName(r)} <span class="wild-n">{num(quantos(r))}</span></button>))}</div>
);

/** Grama · Nv. 5–8 · 20% */
export const comoAparece = ([jeito, min, max, chance]) => [METHOD()[jeito], lv(min, max), chance && jeito !== STATIC ? `${chance}%` : ''].filter(Boolean).join(' · ');

function Regiao({ regiao, lugares, pede }) {
  const [ligado, setLigado] = useState(-1), mapa = useRef(null);
  const tocar = i => {
    setLigado(i === ligado ? -1 : i);
    if (i !== ligado) mapa.current.querySelector('.wild-map').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  return (
    <div class={`wild-region${ligado >= 0 ? ' focus' : ''}`} ref={mapa}>
      <Mapa regiao={regiao} lugares={lugares.map(p => p.place)} ligado={ligado} />
      <ul class="wild-list">{lugares.map((p, i) => (
        <li key={p.place}><button type="button" class="wild-place" aria-pressed={String(i === ligado)} onClick={() => tocar(i)}>
          <b>{p.name}</b>{p.rows.map((r, k) => <span key={k} class="wild-how">{comoAparece(r)}</span>)}</button></li>))}</ul>
      {pede ? <div class="wild-req"><h4>{t('Como fazer aparecer')}</h4>{pede.linhas.length ? <ul>{pede.linhas.map((x, i) => <li key={i}>{x}</li>)}</ul> : null}<p class="hint">{pede.nota}</p></div> : null}
    </div>
  );
}

/**
 * @param {{ id: number, Q: object, regiao?: string|null, especieDe?: (id: number) => object, pegou?: boolean|null }} p número da
 *   espécie no Quetzal, quetzal.json, a região onde o jogador está (abre nela), a espécie de um número (para a pré-evolução)
 *   e se a Pokédex do save a marca como capturada
 */
export function OndeEncontrar({ id, Q, regiao = null, especieDe = null, pegou = null }) {
  const [escolhida, setEscolhida] = useState(regiao);
  const direto = wildPlaces(id), antes = direto.length ? null : wildAncestor(id, Q);
  if (!direto.length && antes == null) {
    return <section class="dsec wild"><h3>{t('Onde encontrar')}</h3><p class="hint">{t('Não aparece na natureza do jogo (grama, cavernas, água, Rock Smash e encontros únicos). Pode vir de evento, presente, ovo ou troca.')}</p></section>;
  }
  const lugares = antes == null ? direto : wildPlaces(antes), sp = antes != null && especieDe ? especieDe(antes) : null;
  const regioes = REGIONS.filter(r => lugares.some(p => p.region === r)), atual = regioes.includes(escolhida) ? escolhida : regioes[0];
  const aqui = lugares.filter(p => p.region === atual);
  const [a, b] = t('Não aparece na natureza. Capture {name} e evolua:').split('{name}');
  return (
    <section class="dsec wild">
      <h3>{t('Onde encontrar')} <span class="learn-count">{lugares.length}</span> <Info titulo={t('Onde encontrar')}
        texto={t('Lido da ROM do Quetzal. Chances pelas regras do motor (pokeemerald); a mesma espécie em vários andares de um lugar mostra a maior chance. Toque num lugar para ver no mapa.')} /></h3>
      {antes != null ? <p class="wild-anc">{sp ? <Sprite src={iconSrc(sp)} class={sp.hasIcon ? 'ico' : undefined} /> : null}<span>{a}<b>{sp ? sp.name : `#${antes}`}</b>{b}</span></p> : null}
      {antes == null && pegou != null && lugares.some(p => p.rows.some(r => r[0] === STATIC))
        ? <p class="hint">{pegou ? t('A Pokédex do save já marca esta espécie como capturada.') : t('A Pokédex do save ainda não marca esta espécie como capturada.')}</p> : null}
      {regioes.length > 1 ? <AbasDasRegioes regioes={regioes} atual={atual} mudar={setEscolhida} quantos={r => lugares.filter(p => p.region === r).length} /> : null}
      <Regiao key={atual} regiao={atual} lugares={aqui} pede={antes == null ? requisitos(id, atual, Q) : null} />
    </section>
  );
}
