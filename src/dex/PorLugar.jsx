import { useState } from 'preact/hooks';
import { t, num } from '../i18n.js';
import { Sprite } from '../pecas/base.jsx';
import { AbasDasRegioes, Mapa, comoAparece } from '../pokedex/Lugares.jsx';
import { REGIONS } from '../pokedex/wild.js';
import { DaParaEvoluir } from './Falta.jsx';
import { huntPlaces, monLook } from './hunt.js';

export { huntPlaces };

// Fechado por padrão, e só se desenha o aberto: com a Pokédex no começo são mais de mil espécies por região
export function Lugar({ p, inicio = false, aoAbrir, evolui, look, abrir }) {
  const [aberto, setAberto] = useState(inicio);
  return (
    <li><details class="hunt-place" open={aberto} onToggle={e => { const on = e.currentTarget.open; if (on !== aberto) { setAberto(on); aoAbrir(on); } }}>
      <summary class="wild-place"><b>{p.name}</b><span class="wild-how">{t('{n} que faltam', { n: num(p.count) })}</span></summary>
      {aberto ? <ul class="hunt-mons">{p.mons.map(m => {
        const { name, src, icone } = look(m.id, m.nat);
        return (
          <li key={m.id}><button class="hunt-mon" type="button" onClick={e => abrir(m, e.currentTarget)}><Sprite src={src} class={icone ? 'ico' : 'spr'} width="68" height="56" />
            <span class="hunt-txt"><b>{name}</b>{m.via != null ? <span class="hunt-via">{t('Capture {name} e evolua', { name: look(m.via).name })}</span> : null}
              {m.rows.map((r, i) => <span key={i} class="wild-how">{comoAparece(r)}</span>)}<DaParaEvoluir de={evolui.get(m.nat)} /></span></button></li>
        );
      })}</ul> : null}
    </details></li>
  );
}

/**
 * Onde capturar o que falta: as regiões, o mapa e os lugares, o que tem mais espécies que faltam primeiro.
 * @param {{ hunt: object, info: object, Q: object, nome: (n: number) => string, casa?: string|null, abrir: (m, el) => void }} p
 *   `hunt` = huntPlaces; `casa` = a região do jogador, onde abre se tiver lugares
 */
export function PorLugar({ hunt, info, Q, nome, casa = null, abrir }) {
  const regioes = REGIONS.filter(r => hunt.regions.has(r));
  const [regiao, setRegiao] = useState(regioes.includes(casa) ? casa : regioes[0]), [ligado, setLigado] = useState(-1);
  if (!regioes.length) return <p class="hint">{t('Nada do que falta aparece na natureza do jogo.')}</p>;
  const lugares = hunt.regions.get(regiao);
  return (<>
    <AbasDasRegioes regioes={regioes} atual={regiao} mudar={r => { setRegiao(r); setLigado(-1); }} quantos={r => new Set(hunt.regions.get(r).flatMap(p => p.mons.map(m => m.nat))).size} />
    <div class={`wild-region hunt-region${ligado >= 0 ? ' focus' : ''}`}>
      <Mapa regiao={regiao} lugares={lugares.map(p => p.place)} ligado={ligado} />
      <ul class="hunt-list">{lugares.map((p, i) => <Lugar key={p.place} p={p} aoAbrir={on => setLigado(on ? i : -1)} evolui={info.evolve} look={(id, nat) => monLook(id, Q, nome, nat)} abrir={abrir} />)}</ul>
    </div>
    {hunt.none.length ? <p class="hint">{t('{n} espécies que faltam não aparecem na natureza do jogo (nem pela pré-evolução): podem vir de evento, presente, ovo ou troca, ou não existir no Quetzal.', { n: num(hunt.none.length) })}</p> : null}
    <p class="hint">{t('Lido da ROM do Quetzal (grama, cavernas, água, Rock Smash, varas e encontros únicos), com as chances pelas regras do motor. Toque num lugar para ver no mapa e o que falta nele, e numa espécie para ver os dados e os requisitos dela.')}</p>
  </>);
}
