// Equipes salvas, na parte Equipe da página do save. Pacote carregado só quando há equipe salva ou ao salvar uma.

import { t } from '../i18n.js';
import { analyzeTeam } from '../analysis.js';
import { quando } from '../history/Mudancas.jsx';
import { Tipo } from '../pecas/base.jsx';
import { montar } from '../pecas/montar.js';
import { BotaoCopiar, EquipeEmBlocos, Icone } from '../save/pecas.jsx';
import { TEAM_MAX } from './teams.js';

export * from './teams.js';

/** Onde o membro está agora, ou que não foi achado. */
function lugar({ saved, now: m }) {
  if (!m) return t('não está mais no save');
  const onde = m.location === 'party' ? t('Equipe · {n}', { n: m.slot }) : t('{box} · {n}', { box: m.where, n: m.slot });
  return m.speciesId !== saved.speciesId ? `${t('evoluiu de {name}', { name: saved.species.name })} · ${onde}` : onde;
}

const Tipos = ({ rotulo, tipos }) => <p class="k-line">{rotulo} {tipos.length ? <span class="types">{tipos.map(k => <Tipo key={k} t={k} />)}</span> : t('nenhum')}</p>;

function Contas({ equipe, T }) {
  const a = analyzeTeam(equipe, { types: T.types, chart: T.typechart });
  return (<>
    <Tipos rotulo={t('Tipos que acertam 3 ou mais em cheio:')} tipos={a.defense.filter(r => r.weak.length >= 3).map(r => r.type)} />
    <Tipos rotulo={t('Nenhum golpe super efetivo contra:')} tipos={a.gaps} />
  </>);
}

/**
 * @param {{ equipes: object[], membros: Array<Array<{ saved: object, now: object|null }>>, T: object, aberta: number|null }} p
 *   `equipes` = da mais nova para a mais antiga; `membros` = o resultado de locateTeam para cada uma
 */
export const EquipesSalvas = ({ equipes, membros, T, aberta, aoAbrir, abrir, copiar, verImagem, renomear, apagar }) => (
  <section class="win" id="teams-win" aria-labelledby="teams-h">
    <div class="win-title"><h2 id="teams-h">{t('Equipes salvas')}</h2><small>{t('{n} de {max}', { n: equipes.length, max: TEAM_MAX })}</small></div>
    <p class="hint">{t('Ficam só neste aparelho. Ao abrir uma versão mais nova do save, o app mostra onde cada membro está agora.')}</p>
    <ul class="teams">{equipes.map((eq, k) => {
      const xs = membros[k], noSave = xs.filter(x => x.now).map(x => x.now), fora = xs.length - noSave.length;
      const origem = eq.source === 'ai' ? t('montada pela IA') : eq.source === 'app' ? t('montada pelo app') : t('equipe do save');
      return (
        <li key={eq.id}><details class="fold team" open={eq.id === aberta} onToggle={e => aoAbrir(eq.id, e.currentTarget.open)}>
          <summary><span class="team-head"><b translate="no">{eq.name}</b><small>{quando(eq.createdAt)} · {origem}{fora ? ` · ${t(fora === 1 ? '1 fora do save' : '{n} fora do save', { n: fora })}` : ''}</small></span>
            <span class="team-icons" aria-hidden="true">{xs.map((x, i) => <Icone key={i} sp={(x.now || x.saved).species} class={[(x.now || x.saved).species.hasIcon ? 'ico' : '', x.now ? '' : 'gone'].filter(Boolean).join(' ') || undefined} />)}</span></summary>
          <EquipeEmBlocos membros={xs.map(x => ({ m: x.now || x.saved, diz: lugar(x), fora: !x.now, parado: !x.now }))} abrir={(i, b) => abrir(xs[i].now, b, noSave)} />
          {noSave.length ? <Contas equipe={noSave} T={T} /> : null}
          <div class={`export-btns team-actions${noSave.length ? ' com-imagem' : ''}`}>
            <BotaoCopiar copiar={() => copiar(xs)} />
            {noSave.length ? <button class="btn btn-ghost btn-small" type="button" onClick={e => verImagem(e.currentTarget, noSave, eq.name)}>{t('Imagem da equipe')}</button> : null}
            <button class="btn btn-ghost btn-small" type="button" onClick={() => renomear(eq)}>{t('Renomear')}</button>
            <button class="btn btn-ghost btn-small btn-danger" type="button" onClick={() => apagar(eq)}>{t('Apagar')}</button>
          </div>
        </details></li>
      );
    })}</ul>
  </section>
);

export const desenharEquipes = (el, p) => montar(el, <EquipesSalvas {...p} />);
