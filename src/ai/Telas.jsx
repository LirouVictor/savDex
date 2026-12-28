// As telas de uma equipe avaliada ou montada, pela IA ou pelo app (builder/Telas.jsx). Os Pokémon citados são desenhados
// com os dados do save, não com o texto da IA.

import { useState } from 'preact/hooks';
import { t, num } from '../i18n.js';
import { moveInfo } from '../parser/describe.js';
import { Abas, Parte, Sinal } from '../pecas/base.jsx';
import { DicaHabilidade } from '../pecas/Dica.jsx';
import { montar } from '../pecas/montar.js';
import { Palco } from '../pecas/Palco.jsx';
import { Golpes } from '../save/Detalhe.jsx';
import { BarraDoDetalhe, BotaoCopiar, EquipeEmBlocos, Estrela, Genero, LinhaDoSave, Marcar, nomeDe, ondeEsta, spriteDe } from '../save/pecas.jsx';
import { REF_RE, teamFacts, buildIssues, moveChecks, levelGap } from './prompt.js';

const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * O texto com as referências (E1, C3-12) trocadas pelo nome do Pokémon, em negrito.
 * A IA às vezes escreve o nome junto da referência ("Corviknight (C1-2)", "C1-2 (Corviknight)",
 * "C1-2 Corviknight"): o nome repetido é absorvido para não aparecer duas vezes.
 */
export function Texto({ children: text, byRef }) {
  const src = String(text ?? ''), out = [];
  let last = 0;
  for (const match of src.matchAll(REF_RE)) {
    const m = byRef.get(match[0]);
    if (!m) continue;
    const names = [...new Set([m.nickname, m.species.name].filter(Boolean))].map(reEsc).join('|');
    let before = src.slice(last, match.index);
    let end = match.index + match[0].length;
    // Nome antes: "Nome (REF" / "Nome REF" / "Nome [REF"
    const left = before.match(new RegExp(`(?:^|[^\\p{L}\\p{N}])((?:${names})\\s*([(\\[]?)\\s*)$`, 'iu'));
    let opened = '';
    if (left) { before = before.slice(0, before.length - left[1].length); opened = left[2]; }
    else {
      const br = before.match(/([(\[])\s*$/);
      if (br) { before = before.slice(0, before.length - br[0].length); opened = br[1]; }
    }
    const rest = src.slice(end);
    let after;
    if (opened) after = rest.match(new RegExp(`^(?:\\s*[,/-]?\\s*(?:${names}))?\\s*[)\\]]`, 'iu'));
    else if (!left) after = rest.match(new RegExp(`^\\s*[(\\[]\\s*(?:${names})\\s*[)\\]]|^\\s+(?:${names})(?![\\p{L}\\p{N}])`, 'iu'));
    if (opened && !after) before += opened; // parêntese sem par: devolve
    if (after) end += after[0].length;
    out.push(before, <b>{nomeDe(m)}</b>);
    last = end;
  }
  return <>{out}{src.slice(last)}</>;
}

export const Painel = ({ titulo, cor, children }) => (children ? <section class={`ai-panel ${cor}`}><h3><span class="ai-ico" aria-hidden="true" />{titulo}</h3>{children}</section> : null);
export const Lista = ({ itens, byRef = new Map() }) => <ul class="ai-list">{itens.map((x, i) => <li key={i}><Texto byRef={byRef}>{x}</Texto></li>)}</ul>;
const PainelDeLista = ({ titulo, cor, itens, byRef, nota }) => (itens && itens.length ? <Painel titulo={titulo} cor={cor}><Lista itens={itens} byRef={byRef} />{nota ? <p class="hint">{nota}</p> : null}</Painel> : null);
const Pontos = ({ r, byRef }) => (
  <div class="ai-cols"><PainelDeLista titulo={t('Pontos fortes')} cor="good" itens={r.pontos_fortes} byRef={byRef} /><PainelDeLista titulo={t('Pontos fracos')} cor="bad" itens={r.pontos_fracos} byRef={byRef} /></div>
);

/** Conferência do app dos golpes novos citados, com os golpes por nível (Quetzal, Unbound e SoulGold: os da ROM). */
function GolpesCitados({ texto, byRef, dex, T, dono = null }) {
  if (!dex) return null;
  return <>{moveChecks(texto, byRef, dex, T, dono).map((c, i) => (
    <small key={i} class={`ai-movecheck ${c.learns ? 'ok' : 'no'}`}><Sinal id={c.learns ? 'check' : 'aviso'} /> <Texto byRef={byRef}>{c.learns
      ? (dex.rom ? t('{move}: {ref} aprende por nível (tabela do jogo).', c) : t('{move}: {ref} aprende por nível (lista dos jogos oficiais recentes).', c))
      : t('{move}: não está nos golpes por nível de {ref} (pode ser por TM ou tutor, ou não aprender).', c)}</Texto></small>
  ))}</>;
}

const TextoEnviado = ({ rotulo, children }) => <details class="ai-raw fold"><summary>{rotulo}</summary><pre>{children}</pre></details>;

/** `lite` = modelos mais leves que responderam no lugar do escolhido, e `liteWhy` por quê; `refine` = a segunda etapa da montagem. */
function RodapeDaIa({ modelo, fora, lite, liteWhy, refine }) {
  return (<>
    {fora.length ? <p class="hint">{t('A IA citou Pokémon que não existem no save ({list}); essas partes foram ignoradas.', { list: fora.join(', ') })}</p> : null}
    {lite && lite.length ? <p class="hint">{liteWhy === 'quota'
      ? t('A cota grátis de hoje do modelo escolhido acabou: a resposta veio de um modelo mais leve ({list}), que pode ser menos preciso. A cota volta no dia seguinte.', { list: lite.join(', ') })
      : t('O modelo escolhido estava sobrecarregado: a resposta veio de um modelo mais leve ({list}), que pode ser menos preciso. Vale tentar de novo mais tarde.', { list: lite.join(', ') })}</p> : null}
    {refine ? <>
      {refine.ok ? null : <p class="hint">{t('A segunda etapa (pontos e dicas com as contas do app) não respondeu; os pontos e as dicas são os da escolha da equipe.')}</p>}
      <TextoEnviado rotulo={t('Ver o texto do segundo envio ({n} caracteres)', { n: num(refine.prompt.length) })}>{refine.prompt}</TextoEnviado>
    </> : null}
    <p class="hint ai-foot">{t('Gerado pelo {model}. A IA pode errar: confira golpes e habilidades antes de seguir a sugestão.', { model: modelo })}</p>
  </>);
}

const VEREDITO = n => t(n >= 10 ? 'Excelente' : n >= 8 ? 'Muito boa' : n >= 6 ? 'Boa' : n >= 4 ? 'Mediana' : 'Fraca');

/** A equipe atual avaliada pela IA. `r` = checkAnalysis. */
export function Avaliacao({ r, byRef, T, dex, abrir, ...rodape }) {
  const linha = (ref, tag) => <ul class="results"><LinhaDoSave m={byRef.get(ref)} abrir={abrir} tag={tag} /></ul>;
  return (
    <div class="ai-result">
      <div class="ai-hero">
        <div class="ai-medal" role="img" aria-label={t('Nota {n} de 10', { n: r.nota })}><b>{r.nota}</b><small>/10</small></div>
        <div class="ai-hero-text"><p class="ai-kicker">{t('Avaliação da equipe')}</p><p class="ai-verdict">{VEREDITO(r.nota)}</p>
          <div class="ai-pips" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <i key={i} class={i < r.nota ? 'on' : undefined} />)}</div></div>
      </div>
      {r.resumo ? <p class="ai-summary"><Texto byRef={byRef}>{r.resumo}</Texto></p> : null}
      <Pontos r={r} byRef={byRef} />
      <PainelDeLista titulo={t('Sinergia')} cor="info" itens={r.sinergias} byRef={byRef} />
      {r.trocas.length ? <Painel titulo={t('Trocas sugeridas')} cor="swap"><ul class="ai-swaps">{r.trocas.map((x, i) => (
        <li key={i} class="ai-swap">{linha(x.sai, <span class="ai-tag out">{t('Sai')}</span>)}{linha(x.entra, <span class="ai-tag in">{t('Entra')}</span>)}<p><Texto byRef={byRef}>{x.motivo}</Texto></p></li>))}</ul></Painel> : null}
      {r.dicas.length ? <Painel titulo={t('Dicas por membro')} cor="info"><ul class="ai-tips">{r.dicas.map((d, i) => (
        <li key={i} class="ai-tip">{linha(d.ref)}<p><Texto byRef={byRef}>{d.texto}</Texto></p><GolpesCitados texto={d.texto} byRef={byRef} dex={dex} T={T} dono={byRef.get(d.ref)} /></li>))}</ul></Painel> : null}
      <RodapeDaIa fora={r.dropped} {...rodape} />
    </div>
  );
}

// ---- A equipe montada, pelo app ou pela IA: os 6 em blocos; o toque abre o cartão do membro ----

/** O topo e a barra, iguais aos do detalhe de um Pokémon do save. `cartao` = o que app.js passa ao abrir: { nav, lados, ir, fechar }. */
const Cartao = ({ m, fatos, cartao: { nav, lados = [], ir, fechar }, children }) => {
  const sp = m.species, lado = (x, d) => x && { abre: { onClick: () => ir(d) }, ...spriteDe(x), nome: nomeDe(x), rotulo: x.level ? `${t('Nv.')} ${x.level}` : '' };
  return (<>
    <BarraDoDetalhe nome={nomeDe(m)} sp={sp} tipo={sp.types[0]} nav={nav} ir={ir} fechar={fechar} />
    <div class="mon pdx-detail">
      <Palco tipos={sp.types} foto={spriteDe(m).src} reserva={spriteDe(m)['data-next']} alt={sp.name} nome={nomeDe(m)} marca={<><Genero g={m.gender} /><Estrela m={m} /></>}
        forma={m.hasNickname ? sp.name : null} titulo={['h2', 'detail-title']} anterior={lado(lados[0], -1)} proximo={lado(lados[1], 1)}>
        <ul class="dex-fatos">{fatos.map((f, i) => <li key={i}>{f}</li>)}</ul></Palco>
      {children}
    </div>
  </>);
};
const Fatos = ({ titulo, itens, children }) => {
  const ha = itens.filter(x => x && x[1]);
  return ha.length ? <section class="dsec"><h3>{titulo}</h3><dl class="facts-grid">{ha.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>{children}</section> : null;
};
const Nota = ({ children }) => <span class="k">{children}</span>;

/** De onde vem um golpe do moveset: tutor, TM, nível já alcançado ou nível a treinar. */
const origemDoGolpe = x => (x.src === 'tutor' ? t('tutor') : x.src === 'tm' ? x.tm || t('tutor') : x.src === 'now' ? t('nível') : x.src === 'level' ? `${t('Nv.')} ${x.level}` : '');
// O número do golpe no jogo: o montador e as estatísticas de uso conhecem alguns só pelo nome
const numeros = new WeakMap();
function idDoGolpe(nome, T) {
  if (!numeros.has(T)) {
    const n = Math.max(T.moves.length, T.quetzal ? T.quetzal.moveNames.length || 0 : 0);
    numeros.set(T, new Map(Array.from({ length: n }, (_, i) => [moveInfo(i, T).name, i]).reverse()));
  }
  return numeros.get(T).get(nome) ?? null;
}
const comEtiqueta = (nome, tipo, T, texto, cls = '', id = idDoGolpe(nome, T)) => ({ id: id ?? nome, name: nome, type: tipo, ...(id != null ? moveInfo(id, T) : {}), marca: texto ? <span class={`how-tag${cls}`}>{texto}</span> : null });

/** Membro da equipe montada: a função, os motivos, o item, a habilidade, a natureza e os golpes, com o que falta fazer. */
export function CartaoDoMembro({ x, m, byRef, T, cartao, verNoSave }) {
  const de = m.evolvedFrom, s = x.spread, ab = x.habilidade;
  const natureza = s && (s.natureOk ? <span class="spread-ok"><Sinal id="check" /> {t('igual à do seu')}</span> : s.now ? (s.mint ? t('a do seu é {now}: dê uma {mint}', { now: s.now, mint: s.mint }) : t('a do seu é {now}', { now: s.now })) : null);
  const evs = s && (s.evsOk ? <span class="spread-ok"><Sinal id="check" /> {t('iguais aos do seu')}</span> : s.evsNow ? t('os do seu: {evs}', { evs: s.evsNow }) : null);
  const dosSets = n => <Nota>{t('{n}% dos sets', { n })}</Nota>;
  return (
    <Cartao m={m} cartao={cartao} fatos={[m.level ? <b>{t('Nv.')} {m.level}</b> : null, ondeEsta(m)].filter(Boolean)}>
      <section class="dsec ai-funcao"><h3>{t('Função na equipe')}</h3>
        {x.papel ? <span class="ai-role">{x.papel}</span> : null}
        {de ? <p class="ai-evolve">{t('Evolua: hoje é {name}{lv}', { name: de.species.name, lv: de.level ? ` (${t('Nv.')} ${de.level})` : '' })}</p> : null}
        {x.motivo ? <p><Texto byRef={byRef}>{x.motivo}</Texto></p> : null}
      </section>
      <Fatos titulo={t('Ficha')} itens={[
        ['Item', x.item && <><b>{x.item.name}</b>{x.item.give ? <> <span class="how-tag">{t('dar')}</span></> : null}</>],
        [t('Habilidade'), ab && <><DicaHabilidade nome={ab.name}><b>{ab.name}</b></DicaHabilidade> <span class="how-tag">{t('trocar')}</span></>],
        [t('Natureza'), s && <><b>{s.nature}</b> {dosSets(s.natPct)}{natureza ? <small>{natureza}</small> : null}</>],
        ['EVs', s && <><b>{s.evs}</b> {dosSets(s.pct)}{evs ? <small>{evs}</small> : null}</>],
        ['IVs', s && s.lowIvs.length ? t('abaixo de 31 em {list}', { list: s.lowIvs.join(', ') }) : null],
      ]}>{s ? <p class="hint">{t('Natureza e EVs: os mais usados nos sets do Smogon da espécie que combinam com os golpes abaixo. O Copiar (Showdown) leva estes.')}</p> : null}</Fatos>
      {x.golpes ? <Golpes golpes={x.golpes.map(g => comEtiqueta(g.name, g.type, T, origemDoGolpe(g), g.src === 'level' || g.src === 'tm' ? ' treino' : ''))} /> : null}
      <button class="btn btn-ghost btn-small" type="button" onClick={verNoSave}>{t('Ver o Pokémon do save')}</button>
    </Cartao>
  );
}

// O membro da original no formato das peças do save (sem nível nem gênero)
const daOriginal = x => ({ species: { name: x.name, types: x.types, spriteId: x.sprite }, hasNickname: false });

/** Membro da equipe original: o que se sabe dele nela e o que o formato costuma usar com a espécie. */
export function CartaoDaOriginal({ x, tag, byRef, T, cartao }) {
  const u = x.usage, dos = v => v && <Nota>{v.pct}%</Nota>;
  return (
    <Cartao m={daOriginal(x)} cartao={cartao} fatos={[t('{tag} · equipe original', { tag })]}>
      <Fatos titulo={t('Na equipe original')} itens={[
        [t('No seu save'), <Texto byRef={byRef}>{x.status}</Texto>], [t('Papel'), x.roles], [t('Campo'), x.field.join(', ')],
        [t('Golpes de dano'), x.attacks.length ? `${x.attacks.join(', ')}${x.cat ? ` (${x.cat})` : ''}` : null],
      ]} />
      {u ? <>
        <Golpes titulo={t('O que o formato costuma usar')} golpes={u.moves.map(g => comEtiqueta(g.name, null, T, `${g.pct}%`))}>
          {u.item || u.ability ? <dl class="facts-grid">{u.item ? <div><dt>{t('Item')}</dt><dd><b>{u.item.name}</b> {dos(u.item)}</dd></div> : null}
            {u.ability ? <div><dt>{t('Habilidade')}</dt><dd><DicaHabilidade nome={u.ability.name}><b>{u.ability.name}</b></DicaHabilidade> {dos(u.ability)}</dd></div> : null}</dl> : null}
          <p class="hint">{t('Estatísticas de uso do formato (Smogon): a fração dos sets da espécie que leva cada um. O app não guarda o set da original.')}</p></Golpes>
      </> : null}
    </Cartao>
  );
}

/** Equipe original de uma referência (builder/reference.js), com o plano e, recolhidos, a origem, a conferência e as fontes. */
const Original = ({ o, byRef, T, abrirCartao }) => (
  <section class="ref-block">
    <div class="ref-block-head"><h3>{t('Equipe original')}</h3><span class="builder-tag">{o.tag}</span></div>
    {o.plan ? <p class="ref-origin">{o.plan}</p> : null}
    <EquipeEmBlocos membros={o.members.map(x => ({ m: daOriginal(x), diz: x.ok ? t('você tem') : x.game ? t('trocado') : t('não existe'), fora: !x.ok }))}
      abrir={(i, b) => abrirCartao((dlg, cartao, k) => montar(dlg, <CartaoDaOriginal x={o.members[k]} tag={o.tag} byRef={byRef} T={T} cartao={cartao} />), o.members.map(daOriginal), i, b)} />
    <details class="fold ref-source"><summary>{t('Origem e conferência')}</summary><p class="ref-origin"><b>{o.head}</b></p><Lista itens={o.lines} />
      <p class="hint ref-links">{o.links.map((l, i) => <>{i ? ' · ' : ''}<a href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a></>)}</p></details>
  </section>
);

/** Trocas feitas pelo app para consertar a equipe da IA: quem saiu, quem entrou e como ficaram os tipos. */
const Ajuste = ({ fix }) => (
  <p class="ai-fix"><b>{t('Ajuste do app:')}</b> {fix.swaps.map(s => t('{out} saiu, {in} entrou', { out: nomeDe(s.out), in: nomeDe(s.in) })
    + (s.in.evolvedFrom ? ` (${t('evolua {from} para {to}', { from: s.in.evolvedFrom.species.name, to: s.in.species.name })})` : '')).join('; ')}. {t('Membros fracos a cada tipo: {list}.', { list: fix.counts.map(c => `${c.type[0].toUpperCase() + c.type.slice(1)} ${c.before} → ${c.after}`).join(', ') })}</p>
);

/** A conferência do próprio app sobre a equipe da IA, para não depender só do texto dela. */
function Conferencia({ mons, byRef, T }) {
  const furos = buildIssues(mons, T), nivel = levelGap(mons);
  return (
    <Painel titulo={t('Conferência do app')} cor="info">
      {furos.length ? <p class="ai-warn"><b>{t('Fora dos critérios pedidos:')}</b> {furos.join(' ')}</p> : null}
      <Lista itens={[...teamFacts(mons, T).split('\n'), ...(nivel ? [nivel] : [])]} byRef={byRef} />
    </Painel>
  );
}

/**
 * @param {object} p
 *   `r` = checkBuild (IA) ou o de builder/index.js; `app` = montada pelo app; `evolved` = referência → forma evoluída de quem o
 *   app contou já evoluído; `dex` = golpes por nível, para conferir os que a IA citar;
 *   `abrirCartao(desenhar, pokemon[], i, botao)` abre a janela do membro; `abrir(m, botao)`, o detalhe do save;
 *   `copiar()` e `salvar()` (só no save da pessoa) devolvem se deu certo e a frase; `inicio` = a aba já aberta (testes)
 */
export function Montada({ r, byRef, reais = byRef, T, app = false, evolved = new Map(), dex, abrir, abrirCartao, copiar, salvar, inicio = 'equipe', ...rodape }) {
  const [diz, setDiz] = useState('');
  const [aba, setAba] = useState(inicio);
  const mons = r.membros.map(x => evolved.get(x.ref) || byRef.get(x.ref)), o = r.referencia;
  const equipe = <>
    <EquipeEmBlocos membros={r.membros.map((x, i) => ({ m: mons[i], diz: x.papel }))}
      abrir={(i, b) => abrirCartao((dlg, cartao, k) => montar(dlg, <CartaoDoMembro x={r.membros[k]} m={mons[k]} byRef={byRef} T={T} cartao={cartao} verNoSave={() => abrir(reais.get(r.membros[k].ref), b)} />), mons, i, b)} />
    <p class="hint">{app ? t('Toque num Pokémon para ver golpes, item e o que fazer.') : t('Toque num Pokémon para ver por que ele entrou.')}</p>
    {r.fix ? <Ajuste fix={r.fix} /> : null}
    {r.membros.length < 6 ? <p class="hint">{t('A IA sugeriu só {n} Pokémon válidos.', { n: r.membros.length })}</p> : null}
  </>;
  const passos = r.dicas.length ? (
    <Painel titulo={t('Próximos passos')} cor="swap"><ol class="ai-steps-list">{r.dicas.map((x, i) => <li key={i}><Texto byRef={byRef}>{x}</Texto><GolpesCitados texto={x} byRef={byRef} dex={dex} T={T} /></li>)}</ol></Painel>) : null;
  // No celular, o resultado do app passava de 7 telas: a equipe primeiro, e o resto a um toque. Aba vazia não aparece
  const partes = !app ? [] : [
    // O que fazer com cada um fica no cartão dele; os próximos passos, só quando o cartão não tem os golpes
    ['equipe', t('Equipe'), <>{equipe}{r.membros.every(x => x.golpes) ? null : passos}<Pontos r={r} byRef={byRef} /></>],
    (o || r.ideal) && ['trocas', t('Trocas'), <>{o ? <PainelDeLista titulo={t('Trocas')} cor="swap" itens={o.adapted.lines} byRef={byRef} nota={o.adapted.note} /> : null}
      {r.ideal ? <PainelDeLista titulo={t('Ideal do competitivo × o que você tem')} cor="swap" itens={r.ideal.lines} byRef={byRef} nota={r.ideal.note} /> : null}</>],
    (r.estrategias || r.ameacas) && ['plano', t('Estratégia'), <>{r.estrategias ? <Painel titulo={t('Estratégia')} cor="info">
      <ul class="ai-list ai-strats">{r.estrategias.cards.map((x, i) => <li key={i}><b>{x.title}</b> <small class="ai-strat-tag">{x.tag}</small><br /><Texto byRef={byRef}>{x.text}</Texto></li>)}</ul><p class="hint">{r.estrategias.note}</p></Painel> : null}
      {r.ameacas ? <PainelDeLista titulo={t('Ameaças do jogo (estimativa)')} cor="info" itens={r.ameacas.lines} byRef={byRef} nota={r.ameacas.note} /> : null}</>],
    o && ['original', t('Original'), <Original o={o.original} byRef={byRef} T={T} abrirCartao={abrirCartao} />],
  ].filter(Boolean);
  return (
    <div class="ai-result">
      <div class="ai-hero build">
        <div class="ai-hero-text"><p class="ai-kicker">{!app ? t('Equipe sugerida') : o ? t('Sua equipe adaptada') : t('Equipe montada pelo app')}</p><p class="ai-team-name">{r.nome}</p></div>
        <div class="export-btns"><BotaoCopiar copiar={copiar} />
          {salvar && mons.length ? <button class="btn btn-ghost btn-small" type="button" onClick={async () => setDiz(await salvar())}>{t('Salvar equipe')}</button> : null}</div>
      </div>
      <p class="hint team-msg" role="status">{diz}</p>
      {r.resumo ? <p class="ai-summary"><Texto byRef={byRef}>{r.resumo}</Texto></p> : null}
      {app ? <>
        {partes.length > 1 ? <Abas abas={partes.map(([k, nome]) => [k, nome])} atual={aba} mudar={setAba} /> : null}
        {partes.length > 1 ? partes.map(([k, , corpo]) => <Parte key={k} k={k} atual={aba}>{corpo}</Parte>) : partes[0][2]}
        <p class="hint ai-foot">{t('Montada pelo app, sem IA (o nível não conta). Confira golpes e itens antes de usar.')}</p>
      </> : <>{equipe}<Pontos r={r} byRef={byRef} />{mons.length ? <Conferencia mons={mons} byRef={byRef} T={T} /> : null}{passos}<RodapeDaIa fora={r.dropped} {...rodape} /></>}
    </div>
  );
}

/** A resposta de sendAi. */
export const Resposta = ({ res: { kind, ...res }, ...p }) => (kind === 'analyze' ? <Avaliacao {...res} abrir={p.abrir} /> : <Montada {...res} {...p} />);

/** Janela "o que vai ser enviado à IA", com o texto exato do pedido. `responder(enviar, naoPerguntarMais)`. */
export function Confirmacao({ prep, responder }) {
  const { P, counts, note, kind, system, prompt, game } = prep;
  const [pular, setPular] = useState(false);
  const avaliar = kind === 'analyze', texto = `${system}\n\n${prompt}`;
  const pc = counts.pc
    ? t('{n} do PC', { n: counts.pc }) + (counts.pc < counts.pcTotal ? ' ' + t(avaliar
      ? '(de {total}: os que mais ajudam a equipe, resistindo às fraquezas dela ou cobrindo tipos sem golpe super efetivo, depois os de maior total de stats base)'
      : '(de {total}: um por espécie; quando não cabem todos, primeiro quem põe ou aproveita clima, terreno e Trick Room e os melhores de cada tipo, depois os de maior total de stats base)', { total: counts.pcTotal }) : '')
    : t('nenhum do PC');
  const vai = [
    t('{n} Pokémon da equipe e {pc}.', { n: counts.party, pc }),
    t('De cada um: espécie, apelido, tipos, habilidade, item, natureza, stats base, IVs e golpes (tipo, categoria e poder).'),
    avaliar && t('Os cálculos do app sobre a equipe: fraquezas, cobertura, golpes físicos/especiais, velocidade base, megapedras e clima.'),
    counts.hints && t('Pistas de estratégia: quem põe clima ou terreno, quem aproveita e quem usa Trick Room.'),
    counts.free && t('Modo livre: as outras habilidades que cada um pode ter, trocando por item.'),
    !avaliar && (counts.learn2
      ? t('Depois que a IA escolher os 6, um segundo envio, bem menor: só essa equipe, as contas do app sobre ela e os golpes que cada um aprende por nível, para os pontos fracos e as dicas.')
      : t('Depois que a IA escolher os 6, um segundo envio, bem menor: só essa equipe e as contas do app sobre ela, para os pontos fracos e as dicas.')),
    counts.learn && ({
      quetzal: t('Os golpes que cada membro da equipe aprende por nível (tabela do próprio Quetzal).'),
      unbound: t('Os golpes que cada membro da equipe aprende por nível (tabela do próprio Unbound).'),
      soulgold: t('Os golpes que cada membro da equipe aprende por nível (tabela do próprio SoulGold).'),
    }[game && game.id] || t('Os golpes que cada membro da equipe aprende por nível (lista pública dos jogos oficiais).')),
    note && `${t('Seu pedido:')} “${note}”.`,
    t('As instruções do savDex para a IA (como responder).'),
  ].filter(Boolean);
  return (<>
    <h2 class="pixel" id="ai-confirm-title">{t('Enviar ao {service}?', { service: P.service })}</h2>
    <p class="hint">{t('Serviço:')} <b>{P.label}</b> · {t('modelo')} {P.getModel() || t('escolhido automaticamente')}</p>
    <div class="ai-cols">
      <Painel titulo={t('Vai junto')} cor="good"><Lista itens={vai} /></Painel>
      <Painel titulo={t('Não vai')} cor="bad"><Lista itens={[t('O arquivo .sav.'), t('Seu nome de treinador, ID e SID, e o nome do arquivo.'), t('Nível, EVs, PID e os demais dados do save.')]} /></Painel>
    </div>
    {P.privacy ? <p class="hint">{t(P.privacy)}</p> : null}
    <TextoEnviado rotulo={t('Ver o texto exato ({n} caracteres)', { n: num(texto.length) })}>{texto}</TextoEnviado>
    <Marcar nome={t('Não perguntar de novo neste aparelho')} ligado={pular} mudar={setPular} />
    <div class="export-btns ai-confirm-btns">
      <button class="btn btn-ghost" type="button" onClick={() => responder(false, false)}>{t('Cancelar')}</button>
      <button class="btn" type="button" data-enviar onClick={() => responder(true, pular)}>{t('Enviar ao {service}', { service: P.service })}</button>
    </div>
  </>);
}
export const desenharConfirmacao = (dlg, p) => montar(dlg, <Confirmacao {...p} />);
