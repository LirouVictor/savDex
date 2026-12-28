// O detalhe de um Pokémon do save, com o topo, as barras e o dano recebido da Dex. O que só ele tem: natureza, item, bola,
// IVs, EVs e os golpes que ele sabe.

import { useState } from 'preact/hooks';
import { t } from '../i18n.js';
import { danoPorHabilidade } from '../analysis.js';
import { SHOWDOWN_ORDER, STAT_LABEL } from '../export.js';
import { BASE_ORDER } from '../parser/stats.js';
import { STAT_NOME } from '../ui/stats-barra.js';
import { Desenho, Sinal, Tipo } from '../pecas/base.jsx';
import { useCarregar } from '../pecas/carregar.js';
import { DanoRecebido } from '../pecas/DanoRecebido.jsx';
import { DicaHabilidade } from '../pecas/Dica.jsx';
import { NumerosDoGolpe, TextoDoGolpe } from '../pecas/Linhas.jsx';
import { montar } from '../pecas/montar.js';
import { Palco } from '../pecas/Palco.jsx';
import { BarraDoDetalhe, Estrela, Genero, Selo, especieDe, nomeDe, spriteDe } from './pecas.jsx';

/** Natureza, item, habilidade, bola e Hidden Power. */
function Ficha({ m }) {
  const { nature: n, ability: ab, item, ball } = m, naoLida = t('não lida');
  return (
    <section class="dsec"><h3>{t('Ficha')}</h3><dl class="facts-grid">
      <div title={m.pidNature ? t('Natureza tirada dos stats salvos (o PID indica {name}).', { name: m.pidNature.name }) : undefined}><dt>{t('Natureza')}</dt>
        <dd>{n ? <><b>{n.name}</b> <span class="k">{n.plus ? `+${STAT_LABEL[n.plus]} −${STAT_LABEL[n.minus]}` : t('neutra')}</span></> : naoLida}</dd></div>
      <div><dt>{t('Item')}</dt><dd>{item ? <><b>{item.name}</b><Selo conf={item.confidence} /></> : t('nenhum')}</dd></div>
      <div class={ab ? undefined : 'unread'}><dt>{ab && ab.hidden ? t('Habilidade oculta') : t('Habilidade')}</dt><dd>{ab ? <><DicaHabilidade nome={ab.name}><b>{ab.name}</b></DicaHabilidade><Selo conf={ab.confidence} /></> : naoLida}</dd></div>
      <div class={ball ? undefined : 'unread'}><dt>{t('Bola')}</dt><dd>{ball ? <><b>{ball.name}</b><Selo conf={ball.confidence} /></> : naoLida}</dd></div>
      {m.hiddenPower ? <div><dt>Hidden Power</dt><dd><Tipo t={m.hiddenPower} /></dd></div> : null}
    </dl></section>
  );
}

/** Tocar num golpe mostra a descrição embaixo dele (app.js preenche `.move-desc` na primeira vez). `marca` = ao lado do nome (montador). */
export const Golpes = ({ golpes, titulo = t('Golpes'), children }) => (
  <section class="dsec"><h3>{titulo}</h3>
    {golpes.length ? <ul class="results mon-golpes">{golpes.map(g => (
      <li key={g.id}><details class="move"><summary class={`result mv-row${g.type ? ` t-${g.type}` : ''}`}><TextoDoGolpe nome={g.name} tipo={g.type} cat={g.category} marca={g.marca} /><NumerosDoGolpe poder={g.power} precisao={g.accuracy} pp={g.pp} /></summary>
        <div class="move-info"><div class="move-desc" data-move={g.id} /></div></details></li>
    ))}</ul> : <p class="hint">{t('Sem golpes.')}</p>}{children}
  </section>
);

/** Os stats em barras, como os stats base da Dex, com IV e EV ao lado. Sem os stats base da espécie, a barra é o IV. */
function Stats({ m }) {
  const { stats, nature: n, ivs, evs } = m, maior = stats ? Math.max(...SHOWDOWN_ORDER.map(k => stats[k]), 1) : 31;
  return (
    <section class="dsec"><h3>{stats ? 'Stats' : 'IVs'}</h3>
      <p class="sb-cab sb-ivev" aria-hidden="true"><span>IV</span><span>EV</span></p>
      <ul class={`sb${m.species.types[0] ? ` t-${m.species.types[0]}` : ''}`}>{BASE_ORDER.map((k, i) => {
        const v = stats ? stats[k] : ivs[k], ferido = stats && k === 'hp' && m.hp != null && m.hp < stats.hp;
        const natureza = n && n.plus !== n.minus ? (n.plus === k ? '+' : n.minus === k ? '−' : '') : '';
        return (
          <li key={k}><span class="sb-t"><span class="sb-b" style={`width:${Math.round(40 + 60 * Math.min(1, v / maior))}%`}>
            <span>{STAT_NOME[i]}{natureza ? <b class="sb-nat" title={natureza === '+' ? t('A natureza aumenta') : t('A natureza diminui')}> {natureza}</b> : null}</span>
            <b title={ferido ? t('HP atual / máximo') : undefined}>{ferido ? `${m.hp}/${v}` : v}</b></span></span>
          <span class="sb-p sb-ivev"><span class={ivs[k] === 31 ? 'max' : undefined}><span class="sr">IV </span>{ivs[k]}</span><span><span class="sr">EV </span>{evs[k]}</span></span></li>
        );
      })}</ul>
      <p class="hint">{stats ? t('Barras relativas ao maior stat deste Pokémon.') : t('Barras = IV (0–31). Stats não calculados (espécie sem stats base conhecidos).')}</p>
    </section>
  );
}

/** Copia no formato Showdown; o ícone vira o ✓ ou o aviso */
function Copiar({ copiar }) {
  const [ok, setOk] = useState(null);
  const diz = ok == null ? t('Copiar (Showdown)') : ok ? t('Copiado!') : t('Não foi possível copiar');
  return <button class="btn btn-ghost btn-icon" type="button" aria-label={diz} title={diz} onClick={async () => setOk(await copiar())}>{ok == null ? <Desenho id="copy" /> : <Sinal id={ok ? 'check' : 'aviso'} />}</button>;
}

/**
 * @param {{ m: object, T: object, nav: { i: number, n: number }|null, lados: Array, ir: (d: number) => void, copiar: () => Promise<boolean>, editar?: ((botao: HTMLElement) => void)|null, fechar: () => void, baixarDex: () => Promise }} p
 *   `lados` = o anterior e o próximo da equipe, da caixa ou da busca; `baixarDex` traz a evolução e os golpes que ele pode aprender; sem `editar`, não há lápis
 */
export function DetalheDoSave({ m, T, nav = null, lados = [], ir, copiar, editar, fechar, baixarDex }) {
  const sp = m.species, onde = `${m.location === 'party' ? t('Equipe') : m.where}, ${t('posição {n}', { n: m.slot })}`;
  const lado = (x, d) => x && { abre: { onClick: () => ir(d) }, ...spriteDe(x), nome: nomeDe(x), rotulo: `${t('Nv.')} ${x.level ?? '?'}` };
  const dex = useCarregar(baixarDex);
  const dano = T ? danoPorHabilidade(sp.types, m.ability ? [m.ability.name] : [], T) : null;
  return (<>
    <BarraDoDetalhe nome={m.hasNickname ? m.nickname : especieDe(sp)} sp={sp} tipo={sp.types[0]} nav={nav} ir={ir} fechar={fechar}><Copiar copiar={copiar} />
      {editar ? <button class="btn btn-ghost btn-icon" type="button" aria-label={t('Editar')} title={t('Editar')} onClick={e => editar(e.currentTarget)}><Desenho id="lapis" /></button> : null}</BarraDoDetalhe>
    <div class="mon pdx-detail">
      <Palco tipos={sp.types} foto={spriteDe(m).src} reserva={spriteDe(m)['data-next']} alt={sp.name} num={m.dexNo ?? m.speciesId} nome={m.hasNickname ? m.nickname : sp.name}
        marca={<><Genero g={m.gender} /><Estrela m={m} />{m.hasNickname ? null : <Selo conf={sp.confidence} />}</>}
        forma={m.hasNickname ? <>{especieDe(sp)}<Selo conf={sp.confidence} /></> : sp.form ? especieDe(sp).slice(sp.name.length + 2, -1) : null}
        titulo={['h2', 'detail-title']} anterior={lado(lados[0], -1)} proximo={lado(lados[1], 1)}>
        <ul class="dex-fatos">{m.level ? <li title={m.levelFromExp ? t('Calculado pela experiência') : undefined}><b>{t('Nv.')} {m.level}</b></li> : null}<li>{onde}</li></ul>
      </Palco>
      <div class="pdx-sum">
        <div class="pdx-l"><Ficha m={m} /><Golpes golpes={m.moves} /></div>
        <div class="pdx-r"><Stats m={m} />{dano ? <DanoRecebido dano={dano} inicial={m.ability ? m.ability.name : ''} titulo="h3" /> : null}</div>
      </div>
      <div class="dex-slot">{dex.dados ? <><dex.dados.Evolucao m={m} dex={dex.dados.dex} T={T} /><dex.dados.GolpesQueAprende m={m} dex={dex.dados.dex} T={T} /></>
        : dex.demora ? <p class="hint" role="status">{t('Carregando evolução e golpes…')}</p> : null}</div>
      <details class="fold adv"><summary>{t('Avançado')}</summary>
        {sp.evidence ? <p class="evidence"><span class="k">{t('Como a espécie foi identificada')}</span> {t(sp.evidence)}</p> : null}
        <p class="raw"><span class="k">{t('Bytes do registro')}</span> {m.raw}</p>
      </details>
    </div>
  </>);
}

export const desenharDetalhe = (dlg, p) => montar(dlg, <DetalheDoSave {...p} />);
