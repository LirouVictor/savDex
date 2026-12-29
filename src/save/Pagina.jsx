// A página do save: resumo do treinador, equipe, análise, PC e exportar, e a área da Dex. "O que mudou" e
// "Equipes salvas" chegam depois (dependem do que está guardado no aparelho): app.js desenha nos elementos vazios daqui.

import { useState } from 'preact/hooks';
import { nome, num, t } from '../i18n.js';
import { analyzeTeam } from '../analysis.js';
import { Desenho, Tipo } from '../pecas/base.jsx';
import { montar } from '../pecas/montar.js';
import { MontarEquipe } from '../builder/Janela.jsx';
import { badgeUrl } from '../ui/sprites.js';
import { QuadroDasConquistas } from '../conquistas/Conquistas.jsx';
import { Pc } from './Pc.jsx';
import { CartaoDaEquipe, Icone, Selo, nomeDe } from './pecas.jsx';

const cinco = n => String(n).padStart(5, '0');

/** `v` = o texto do valor, para a letra diminuir quando ele é comprido. */
const Bloco = ({ cls, ico, rotulo, v, conf, children, extra, lapis }) => (
  <div class={`sum-tile ${cls}`}><dt><Desenho id={ico} px={20} class="sum-ico" /><span>{rotulo}</span>{lapis}</dt>
    <dd><b class="sum-v" style={`--n:${v.length}`}>{children}</b><Selo conf={conf} />{extra}</dd></div>
);

/** Só os campos lidos neste jogo: tempo, dinheiro, insígnias e Pokédex. */
export function Resumo({ s, verFalta, editarDinheiro }) {
  if (!s || !Object.keys(s).length) return null;
  const { playTime: tempo, money, badges: b, dex } = s;
  const min = tempo && String(tempo.m).padStart(2, '0'), pct = dex && Math.round(Math.min(1, dex.owned / dex.total) * 100);
  const tem = i => (b.got ? b.got[i] : i < b.count);
  return (<>
    <dl class="sum">
      {tempo ? <Bloco cls="st-time" ico="clock" rotulo={t('Tempo de jogo')} v={`${tempo.h}h ${min}m`} conf={tempo.confidence}>{tempo.h}<small>h</small> {min}<small>m</small></Bloco> : null}
      {money ? <Bloco cls="st-money" ico="coin" rotulo={t('Dinheiro')} v={`₽ ${num(money.value)}`} conf={money.confidence}
        lapis={editarDinheiro ? <button class="sum-lapis" type="button" aria-label={t('Editar dinheiro')} title={t('Editar dinheiro')} onClick={e => editarDinheiro(e.currentTarget)}><Desenho id="lapis" /></button> : null}><small>₽</small> {num(money.value)}</Bloco> : null}
      {b ? <Bloco cls="st-badges" ico="medal" rotulo={t('Insígnias')} v={`${b.count}/${b.total}`} conf={b.confidence}
        // Com a região conhecida, as próprias insígnias (as que faltam, apagadas); senão, pinos
        extra={b.icons ? <span class="bdgs" aria-hidden="true">{b.icons.map((id, i) => <img key={id} class={`bdg${tem(i) ? '' : ' off'}`} src={badgeUrl(id)} width="24" height="24" alt="" loading="lazy" decoding="async" crossorigin="anonymous" />)}</span>
          : <span class="pips" aria-hidden="true">{Array.from({ length: b.total }, (_, i) => <i key={i} class={tem(i) ? 'on' : undefined} />)}</span>}>{b.count}<small>/{b.total}</small></Bloco> : null}
      {dex ? <Bloco cls="st-dex" ico="dex-ico" rotulo={t('Pokédex (capturados)')} v={`${num(dex.owned)}/${num(dex.total)}`} conf={dex.confidence}
        extra={<><span class="sum-bar" aria-hidden="true"><span style={`width:${pct}%`} /></span><small class="sum-pct">{pct}%</small></>}>{num(dex.owned)}<small>/{num(dex.total)}</small></Bloco> : null}
    </dl>
    {dex && dex.caught && dex.owned < dex.total ? <button class="btn btn-ghost btn-small sum-falta" type="button" onClick={verFalta}><Desenho id="dex-ico" /><span>{t('Ver o que falta na Pokédex')}</span></button> : null}
  </>);
}

export const Treinador = ({ d, arquivo, verFalta, editarDinheiro }) => {
  const tr = d.trainer;
  return (
    <section class="win trainer" aria-labelledby="trainer-h">
      <h2 class="sr" id="trainer-h">{t('Treinador')}</h2>
      <div class="tr-head">
        <div><p class="trainer-name pixel">{tr.name || '—'}</p>
          {d.game && d.game.name ? <p class="game-chip"><span class="sr">{t('Jogo')}: </span><b>{d.game.name}</b></p> : null}
          <small class="file" title={arquivo}>{arquivo}</small></div>
        <dl class="kv"><div><dt>ID</dt><dd>{cinco(tr.tid)}</dd></div><div><dt>SID</dt><dd>{cinco(tr.sid)}</dd></div>
          {tr.saveIndex != null ? <div><dt>{t('Save nº')}</dt><dd>{tr.saveIndex}</dd></div> : null}</dl>
      </div>
      <Resumo s={d.summary} verFalta={verFalta} editarDinheiro={editarDinheiro} />
    </section>
  );
};

export const Avisos = ({ avisos }) => (avisos.length ? (
  <section class="win warnings" aria-labelledby="warn-h"><div class="win-title"><h2 id="warn-h">{t('Avisos')}</h2></div>
    <ul>{avisos.map((a, i) => <li key={i}>{a}</li>)}</ul></section>) : null);

/** `salvar` só existe no save da pessoa: no de exemplo, nada é guardado. Devolve a frase que aparece embaixo. */
export function Equipe({ equipe, abrir, verImagem, salvar }) {
  const [diz, setDiz] = useState('');
  return (<section class="win solta" id="party-win" aria-labelledby="party-h">
    <div class="win-title"><h2 id="party-h">{t('Equipe')}</h2><small>{t('{n} de 6 · toque para ver detalhes', { n: equipe.length })}</small></div>
    {equipe.length ? <>
      <ul class="party-grid">{equipe.map(m => <li key={m.slot}><CartaoDaEquipe m={m} abrir={(x, b) => abrir(x, b, equipe)} /></li>)}
        {Array.from({ length: Math.max(0, 6 - equipe.length) }, (_, i) => <li key={`v${i}`} class="ptile-empty" aria-hidden="true" />)}</ul>
      <div class="export-btns party-actions"><button class="btn btn-ghost btn-small" type="button" onClick={e => verImagem(e.currentTarget)}>{t('Imagem da equipe')}</button>
        {salvar ? <button class="btn btn-ghost btn-small" type="button" onClick={async () => setDiz(await salvar())}>{t('Salvar equipe')}</button> : null}</div>
      {salvar ? <p class="hint team-msg" role="status">{diz}</p> : null}
    </> : <p class="hint">{t('Nenhum Pokémon na equipe.')}</p>}
  </section>);
}

const VEZES = { 4: '4×', 2: '2×', 0.5: '½', 0.25: '¼', 0: '0' };
/** Fraquezas e resistências por tipo de ataque e cobertura dos golpes. `aberto` = o tipo já tocado (testes). */
export function Analise({ equipe, T, aberto = null }) {
  const [tipo, setTipo] = useState(aberto);
  if (!equipe.length) return null;
  const a = analyzeTeam(equipe, { types: T.types, chart: T.typechart }), cobertos = new Set(a.coverage);
  const grupos = r => [['weak', t('Fracos'), r.weak], ['resist', t('Resistem'), r.resist], ['immune', t('Imunes'), r.immune]];
  const linha = a.defense.find(r => r.type === tipo);
  // As fraquezas que mais pesam: muitos fracos e poucos que seguram
  const peso = r => r.weak.length - r.resist.length - r.immune.length;
  const piores = a.defense.filter(r => r.weak.length > 1).sort((x, y) => peso(y) - peso(x) || y.weak.length - x.weak.length).slice(0, 3);
  const segura = r => { const n = r.resist.length + r.immune.length; return n ? t(n === 1 ? '1 segura' : '{n} seguram', { n }) : t('ninguém segura'); };
  return (
    <section class="win" id="analysis-win" aria-labelledby="analysis-h">
      <div class="win-title"><h2 id="analysis-h">{t('Análise da equipe')}</h2><small>{t('tipos')}</small></div>
      {piores.length ? <><p class="an-rotulo">{t('Cuidado com')}</p>
        <ul class="an-piores">{piores.map(r => (
          <li key={r.type} class={`t-${r.type}`}><Tipo t={r.type} /><span class="an-quem">{r.weak.map(m => <Icone key={m.slot} sp={m.species} />)}</span>
            <span class="an-diz"><b>{t('{n} fracos', { n: r.weak.length })} · {segura(r)}</b><small>{r.weak.map(nomeDe).join(', ')}</small></span></li>))}</ul></> : null}
      <p class="an-rotulo">{t('Seus golpes')}</p>
      <p class="an-golpes">{a.gaps.length ? <>{t('Nada super efetivo contra')} {a.gaps.map(k => <Tipo key={k} t={k} />)}</> : t('Acertam os {n} tipos em cheio.', { n: a.coverage.length })}</p>
      <details class="analysis fold"><summary>{t('Fraquezas e resistências')}</summary>
        <p class="tt-legend"><span><i class="weak" />{t('Fracos')}</span><span><i class="resist" />{t('Resistem')}</span><span><i class="immune" />{t('Imunes')}</span></p>
        <div class="tgrid">{a.defense.map(r => {
          const g = grupos(r), algum = g.some(([, , l]) => l.length), ligado = r.type === tipo;
          return (
            <button key={r.type} type="button" class={`tcell${r.alert ? ' alert' : ''}`} disabled={!algum} aria-expanded={algum ? String(ligado) : undefined} aria-controls={algum ? 'tt-panel' : undefined}
              aria-label={`${nome(r.type)}: ${g.map(([, nome, l]) => `${l.length} ${nome.toLowerCase()}`).join(', ')}`} onClick={() => setTipo(ligado ? null : r.type)}>
              <Tipo t={r.type} /><span class="tc-n">{g.map(([k, , l]) => <i key={k} class={`${k}${l.length ? '' : ' zero'}`}>{l.length || '·'}</i>)}</span></button>
          );
        })}</div>
        <div class="tt-panel" id="tt-panel" hidden={!linha}>{linha ? <><b class="tt-title"><Tipo t={linha.type} /></b>
          {grupos(linha).filter(([, , l]) => l.length).map(([k, nome, l]) => <div key={k} class={`tt-grp ${k}`}><b>{nome}</b><ul>{l.map(m => (
            <li key={m.slot}><Icone sp={m.species} width="40" height="30" /><span>{nomeDe(m)}</span><i>{VEZES[linha.mult.get(m)] ?? ''}</i></li>))}</ul></div>)}</> : null}</div>
        <p class="hint">{t('Toque num tipo para ver quem. Em vermelho: tipos que acertam muitos membros em cheio. Só pelos tipos (sem habilidades nem itens).')}</p>
      </details>
      <details class="analysis fold"><summary>{t('Cobertura dos golpes')}</summary>
        <p class="cov-head">{t('Golpes de dano da equipe')}</p>
        <div class="cov-grid">{a.moveTypes.length ? a.moveTypes.map(k => <span key={k} class="cov"><Tipo t={k} /></span>) : '—'}</div>
        <p class="cov-head">{t('Super efetivo contra {n} de {total} tipos', { n: a.coverage.length, total: a.coverage.length + a.gaps.length })}</p>
        <div class="cov-grid">{a.defense.map(r => <span key={r.type} class={`cov${cobertos.has(r.type) ? '' : ' off'}`}><Tipo t={r.type} /></span>)}</div>
        {a.gaps.length ? <p class="hint">{t('Apagados: nenhum golpe da equipe acerta em cheio.')}</p> : null}
      </details>
    </section>
  );
}

/** `exportar(formato)` e `copiar()` devolvem a frase que aparece embaixo. */
export function Exportar({ exportar, copiar }) {
  const [diz, setDiz] = useState('');
  const botao = (nome, sub, faz) => <button class="btn btn-ghost btn-small" type="button" onClick={async () => setDiz(await faz())}>{nome}{sub ? <small>{sub}</small> : null}</button>;
  return (
    <section class="win export" id="export-win" aria-labelledby="export-h">
      <div class="win-title"><h2 id="export-h">{t('Exportar')}</h2><small>{t('equipe + PC')}</small></div>
      <div class="export-btns">{botao(t('Planilha'), 'CSV', () => exportar('csv'))}{botao('Showdown', 'TXT', () => exportar('txt'))}{botao(t('Dados'), 'JSON', () => exportar('json'))}
        {botao(t('Copiar equipe (Showdown)'), null, copiar)}</div>
      <p class="status" role="status">{diz}</p>
    </section>
  );
}

/** As abas da Dex: cada uma abre a janela dela (app.js marca a aberta). */
export const DEX_TABS = ['pokedex-win', 'moves-win', 'abilities-win', 'builder-win'];
/** O que falta fica na área da Dex, mas sem aba: quem abre é o bloco da Pokédex no resumo. */
export const FALTA = 'falta-win';
export const AbasDaDex = () => (
  <div class="dex-head"><h2 class="sr" id="dex-h">Dex</h2>
    <div class="dex-tabs" role="tablist" aria-labelledby="dex-h">
      {[['dex-ico', 'Pokémon'], ['bolt', t('Golpes')], ['spark', t('Habilidades')], ['party', t('Montar')]].map(([ico, nome], i) => (
        <button key={ico} type="button" role="tab" data-dex-tab={DEX_TABS[i]} aria-controls={DEX_TABS[i]} aria-selected="false"><Desenho id={ico} /><span>{nome}</span></button>))}
    </div></div>
);
/** A janela vazia de uma parte da Dex. A lista vem de um pacote à parte (pecas.jsx de cada uma), carregado só ao abrir. */
const ParteDaDex = ({ id, nome, solta }) => (
  <details class={`win win-fold tool-win${solta ? ' solta' : ''}`} id={id}><summary class="win-title"><h2>{nome}</h2></summary>
    <div data-lista="" dangerouslySetInnerHTML={{ __html: `<p class="hint" role="status">${t('Carregando…')}</p>` }} /></details>
);

/** Barra fixa embaixo com os blocos da página (a Dex é uma área própria, de tela inteira). */
export const Navegacao = () => (
  <nav class="nav" aria-label={t('Seções')}>{[['grp-summary', 'card', t('Resumo')], ['grp-party', 'party', t('Equipe')], ['grp-pc', 'box', 'PC'], ['grp-dex', 'dex-ico', 'Dex']].map(([id, ico, nome]) => (
    <button key={id} type="button" data-go={id}><Desenho id={ico} px={18} /><span>{nome}</span></button>))}</nav>
);

/**
 * Três blocos (a barra de baixo leva a cada um; no computador, Equipe e PC ficam lado a lado) e a Dex, com as dex do jogo
 * e as ferramentas, que ocupa a tela no lugar deles (`#dex` no endereço). Desenhada uma vez por save aberto.
 */
export const Pagina = ({ d, arquivo, T, todos, montador, abrir, verFalta, verImagem, trofeus, verConquistas, salvar, exportar, copiar, editarDinheiro }) => (<>
  <div class="grp" id="grp-summary"><Treinador d={d} arquivo={arquivo} verFalta={verFalta} editarDinheiro={editarDinheiro} /><div id="original-slot" /><Avisos avisos={d.warnings} />
    <QuadroDasConquistas c={trofeus} ver={verConquistas} /><div id="changes-slot" /></div>
  <div class="grp" id="grp-party"><Equipe equipe={d.party} abrir={abrir} verImagem={verImagem} salvar={salvar} /><Analise equipe={d.party} T={T} /><div id="teams-slot" /></div>
  <div class="grp" id="grp-pc"><Pc caixas={d.pc.boxes} todos={todos} T={T} abrir={abrir} /><Exportar exportar={exportar} copiar={copiar} /></div>
  <div class="grp" id="grp-dex"><AbasDaDex />
    <ParteDaDex id="pokedex-win" nome={t('Pokédex')} solta /><ParteDaDex id="moves-win" nome={t('Golpes')} /><ParteDaDex id="abilities-win" nome={t('Habilidades')} />
    <MontarEquipe {...montador} jogo={d.game} semEquipe={!d.party.length} />
    {d.summary?.dex?.caught ? <ParteDaDex id={FALTA} nome={t('O que falta')} solta /> : null}</div>
  <div id="edicao-faixa" /><Navegacao />
</>);

export const desenharPagina = (el, p) => montar(el, <Pagina {...p} />);
