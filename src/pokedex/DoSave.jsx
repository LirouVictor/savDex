// O que só a Dex do save tem, dividido pelos detalhes de Pokémon, golpe e habilidade: a barra da janela e os Pokémon
// do save.

import { useState } from 'preact/hooks';
import { t } from '../i18n.js';
import { iconSrc } from '../ui/sprites.js';
import { Abre, Sprite } from '../pecas/base.jsx';
import { MiniPokemon } from '../pecas/Linhas.jsx';

const Icone = ({ sp }) => <Sprite src={iconSrc(sp)} class={sp.hasIcon ? 'ico' : undefined} />;
const ondeEsta = m => (m.location === 'party' ? `${t('Equipe')} ${m.slot}` : `${m.where} · ${m.slot}`);

/** A barra de cima da janela: o nome (quando o topo sai da tela), ‹ posição na lista › e fechar. `nav` = { i, n } ou null. */
export function BarraDoDetalhe({ nome, sp, tipo, nav, ir, fechar }) {
  const seta = (d, s, rotulo, fim) => <button class="btn btn-ghost btn-icon pdx-arrow" type="button" aria-label={rotulo} disabled={fim} onClick={() => ir(d)}>{s}</button>;
  return (
    <div class={`sheet-bar pdx-sheet-bar${tipo ? ` t-${tipo}` : ''}`}>
      <b class="sheet-bar-name" aria-hidden="true">{sp ? <Sprite src={iconSrc(sp)} class={sp.hasIcon ? 'ico' : undefined} data-fit="" loading={undefined} /> : null}<span>{nome}</span></b>
      {nav && nav.n > 1 ? <>
        {seta(-1, '‹', t('Anterior'), nav.i <= 0)}
        <span class="pdx-pos" title={t('{i} de {n} na lista', { i: nav.i + 1, n: nav.n })}>{nav.i + 1}/{nav.n}</span>
        {seta(1, '›', t('Próximo'), nav.i >= nav.n - 1)}
      </> : null}
      <button class="btn btn-ghost btn-icon close" type="button" aria-label={t('Fechar')} onClick={fechar}>✕</button>
    </div>
  );
}

/** Quantos do save já têm (✓ N) ou podem ter (+N), nas listas de golpes e de habilidades. */
export function TemNoSave({ tem, pode, dizTem, dizPode }) {
  if (tem) return <span class="own-pill on" title={dizTem}>✓ {tem}<span class="sr"> {dizTem}</span></span>;
  return pode ? <span class="own-pill" title={dizPode}>+{pode}<span class="sr"> {dizPode}</span></span> : null;
}

/** Um Pokémon do save. `etiquetas` = [[curta, explicação], …]. */
export const LinhaDoSave = ({ m, abrir, etiquetas = [] }) => (
  <li><Abre class="result own-row" onClick={() => abrir(m)}>
    <Icone sp={m.species} />
    <span class="r-main"><b>{m.hasNickname ? m.nickname : m.species.name}</b>{m.shiny ? <> <span class="shiny">★</span></> : null}
      <span class="r-sub own-sub"><span>{ondeEsta(m)}</span>{etiquetas.map(([curta, diz]) => <span key={curta} class="how-tag" title={diz}>{curta}<span class="sr"> ({diz})</span></span>)}</span></span>
    <span class="r-lv">{t('Nv.')} {m.level ?? '?'}</span>
  </Abre></li>
);

/** Grupos [{ titulo, nota?, linhas: [{ m, etiquetas }] }], até `max` no total. */
export function GruposDoSave({ grupos, abrir, vazio, max = 30 }) {
  const cheios = grupos.filter(g => g.linhas.length), total = cheios.reduce((n, g) => n + g.linhas.length, 0);
  if (!total) return <p class="hint">{vazio}</p>;
  let resta = max;
  return <>
    {cheios.map(g => {
      const l = g.linhas.slice(0, resta);
      resta -= l.length;
      return l.length ? <section key={g.titulo} class="dsec"><h3>{g.titulo} <span class="learn-count">{g.linhas.length}</span></h3>
        {g.nota ? <p class="hint own-note">{g.nota}</p> : null}
        <ul class="results own-list">{l.map(x => <LinhaDoSave key={`${x.m.where}${x.m.slot}`} {...x} abrir={abrir} />)}</ul></section> : null;
    })}
    {total > max ? <p class="hint">{t('Mostrando {s} de {n}.', { s: max, n: total })}</p> : null}
  </>;
}

const LIMITE = 48;
/** Espécies em grupos [[título, [[entrada, nível], …]], …], as que há no save primeiro. */
export function GruposDeEspecies({ grupos, minhas, abrir }) {
  const [abertos, setAbertos] = useState({});
  return grupos.filter(([, l]) => l.length).map(([titulo, l]) => {
    const ordem = [...l].sort((a, b) => minhas.has(b[0]) - minhas.has(a[0]));
    return (
      <section key={titulo} class="dsec"><h3>{titulo} <span class="learn-count">{l.length}</span></h3>
        <ul class="sp-chips">{(abertos[titulo] ? ordem : ordem.slice(0, LIMITE)).map(([e, nivel], i) => (
          <li key={i}><MiniPokemon abre={{ onClick: () => abrir(e) }} src={iconSrc(e.species)} icone={e.species.hasIcon} nome={e.species.name} forma={e.species.form} nivel={nivel} meu={minhas.has(e)} /></li>
        ))}</ul>
        {l.length > LIMITE && !abertos[titulo] ? <button type="button" class="btn btn-ghost btn-small sp-more" onClick={() => setAbertos({ ...abertos, [titulo]: true })}>{t('Mostrar todos ({n})', { n: l.length })}</button> : null}
      </section>
    );
  });
}
