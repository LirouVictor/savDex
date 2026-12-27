// O que só a Dex do save tem, dividido pelas listas e detalhes de Pokémon, golpe e habilidade: quem do save tem ou aprende.

import { useState } from 'preact/hooks';
import { t } from '../i18n.js';
import { iconSrc } from '../ui/sprites.js';
import { MiniPokemon } from '../pecas/Linhas.jsx';
import { Sinal } from '../pecas/base.jsx';
import { LinhaDoSave } from '../save/pecas.jsx';

/** Quantos do save já têm (✓ N) ou podem ter (+N), nas listas de golpes e de habilidades. */
export function TemNoSave({ tem, pode, dizTem, dizPode }) {
  if (tem) return <span class="own-pill on" title={dizTem}><Sinal id="check" /> {tem}<span class="sr"> {dizTem}</span></span>;
  return pode ? <span class="own-pill" title={dizPode}>+{pode}<span class="sr"> {dizPode}</span></span> : null;
}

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
