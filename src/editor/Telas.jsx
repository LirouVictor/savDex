// As janelas da edição de save: editar um Pokémon ou o dinheiro, revisar, salvar e desfazer. As contas ficam em
// mudancas.js; a ordem dos passos, em controle.jsx.

import { useEffect, useRef, useState } from 'preact/hooks';
import { locale, nomesDaBusca, num, porNome, t } from '../i18n.js';
import { NATURES } from '../parser/natures.js';
import { BASE_ORDER } from '../parser/stats.js';
import { moveInfo } from '../parser/describe.js';
import { Busca, Desenho, Menu, MostrarMais, Sinal, Tipo, semAcento, useAosPoucos } from '../pecas/base.jsx';
import { useCarregar } from '../pecas/carregar.js';
import { LinhaGolpe } from '../pecas/Linhas.jsx';
import { BarraDaJanela, BarraDoDetalhe, Icone, nomeDe } from '../save/pecas.jsx';
import { STAT_NOME } from '../ui/stats-barra.js';
import { camposDe, golpesDaEspecie, habilidadesDe, linhasDoPokemon, mudancaDe, nomeDaNatureza, statsCom } from './mudancas.js';
import { LIMITS } from './comum.js';
import { editorDe } from './jogos.js';

const STRUGGLE = 165; // o jogo o usa sozinho quando acaba o PP: não é golpe de se ter
const quando = ms => new Date(ms).toLocaleString(locale(), { dateStyle: 'short', timeStyle: 'short' });
const mudancasDe = n => t(n === 1 ? '1 mudança' : '{n} mudanças', { n });

/** Campo de número que nunca passa do limite; vazio enquanto a pessoa digita, volta ao valor ao sair. */
function Numero({ valor, mudar, min = 0, max, ...resto }) {
  const [texto, setTexto] = useState(null);
  return <input {...resto} type="text" inputmode="numeric" autocomplete="off" value={texto ?? String(valor)}
    onFocus={e => e.currentTarget.select()} onBlur={() => setTexto(null)}
    onInput={e => {
      const s = e.currentTarget.value.replace(/\D/g, '');
      if (!s) { setTexto(''); e.currentTarget.value = ''; return; }
      const v = Math.min(max, Math.max(min, Number(s)));
      e.currentTarget.value = String(v);
      setTexto(String(v));
      mudar(v);
    }} />;
}

/** O "antes ▸ depois" de uma mudança. */
const Troca = ({ de, para }) => <span class="ed-troca"><span>{de}</span><i class="seta" role="img" aria-label={t('vira')} /><strong>{para}</strong></span>;

function Lista({ resumo }) {
  return (
    <ul class="ed-lista">
      {resumo.dinheiro ? <li><Desenho id="coin" px={28} /><div><b>{t('Dinheiro')}</b><Troca de={`₽ ${num(resumo.dinheiro[0])}`} para={`₽ ${num(resumo.dinheiro[1])}`} /></div></li> : null}
      {resumo.pokemon.map(({ m, linhas }) => <li key={m.slot}><Icone sp={m.species} data-fit="" /><div><b>{nomeDe(m)}</b>{linhas.map(([de, para], i) => <Troca key={i} de={de} para={para} />)}</div></li>)}
    </ul>
  );
}

/** Os golpes da espécie primeiro; os outros só na busca, com o aviso. */
function EscolherGolpe({ m, T, tem, baixarDex, escolher, tirar }) {
  const [busca, setBusca] = useState('');
  const dex = useCarregar(baixarDex);
  const q = semAcento(busca.trim());
  const todos = [];
  editorDe(T).golpes(T).forEach(id => {
    if (id === STRUGGLE || tem.includes(id)) return;
    const info = moveInfo(id, T);
    if (info.known && semAcento(nomesDaBusca(info.name)).includes(q)) todos.push({ id, ...info });
  });
  todos.sort((a, b) => porNome(a.name, b.name));
  const dele = dex.dados ? golpesDaEspecie(m.speciesId, dex.dados.dex, T) : null;
  const seus = dele ? todos.filter(g => dele.has(g.id)) : [], outros = q ? todos.filter(g => !dele || !dele.has(g.id)) : [];
  const [nSeus, maisSeus] = useAosPoucos(seus.length, q, 30), [nOutros, maisOutros] = useAosPoucos(outros.length, q, 30);
  const nome = m.species.name;
  const linha = g => <li key={g.id}><LinhaGolpe abre={{ onClick: () => escolher(g.id) }} nome={g.name} tipo={g.type} cat={g.category} poder={g.power} precisao={g.accuracy} pp={g.pp} /></li>;
  return (<>
    <div class="search-form"><Busca id="ed-busca" rotulo={t('Buscar golpe')} valor={busca} mudar={setBusca} /></div>
    {tirar ? <button class="btn btn-ghost btn-small" type="button" onClick={tirar}>{t('Tirar este golpe')}</button> : null}
    <section class="dsec"><h3>{t('{nome} aprende', { nome })}</h3>
      {seus.length ? <><ul class="results">{seus.slice(0, nSeus).map(linha)}</ul><MostrarMais n={nSeus} total={seus.length} mais={maisSeus} passo={30} /></>
        : <p class="hint" role="status">{dele ? t('Nenhum golpe com esse nome.') : dex.erro ? t('Não consegui carregar os golpes que ele aprende. Confira a internet e abra de novo.') : t('Carregando…')}</p>}
    </section>
    {!q ? <p class="hint">{t('Para outro golpe do jogo, busque pelo nome.')}</p> : outros.length && !(dex.dados == null && !dex.erro) ? (
      <section class="dsec"><h3>{t('Outros golpes do jogo')}</h3>
        {dele ? <p class="ed-aviso">{dex.dados.dex.egg ? <><b>{t('{nome} não aprende estes por nível, tutor ou ovo.', { nome })}</b> {t('O jogo aceita, mas o Pokémon deixa de ser legítimo.')}</>
          : <><b>{t('{nome} não aprende estes por nível.', { nome })}</b> {t('O savDex ainda não lê quem aprende por TM, tutor ou ovo neste jogo. Se não for um desses, o jogo aceita, mas o Pokémon deixa de ser legítimo.')}</>}</p> : null}
        <ul class="results">{outros.slice(0, nOutros).map(linha)}</ul><MostrarMais n={nOutros} total={outros.length} mais={maisOutros} passo={30} />
      </section>) : null}
  </>);
}

/**
 * @param {{ original: object, atual: object, T: object, janela: HTMLDialogElement, baixarDex: () => Promise, pronto: (mudanca: object|null) => void, fechar: () => void }} p
 *   `original` = o Pokémon como está no arquivo; `atual` = com as mudanças que já esperam para ser salvas
 */
export function EditarPokemon({ original, atual, T, janela, baixarDex, pronto, fechar }) {
  const [c, setC] = useState(() => camposDe(atual)), [vaga, setVaga] = useState(null);
  const inicio = useRef(JSON.stringify(c)), voltarPara = useRef(null);
  const mudar = x => setC(a => ({ ...a, ...x }));
  const sair = () => { if (JSON.stringify(c) === inicio.current || confirm(t('Sair sem guardar o que você mudou neste Pokémon?'))) fechar(); };
  const voltar = () => { voltarPara.current = vaga; setVaga(null); };
  // O Voltar do Android e o Esc: da escolha do golpe, voltam para a edição
  useEffect(() => {
    const aoCancelar = e => { if (e.target !== janela) return; e.preventDefault(); if (vaga != null) voltar(); else sair(); };
    janela.addEventListener('cancel', aoCancelar);
    return () => janela.removeEventListener('cancel', aoCancelar);
  });
  useEffect(() => {
    if (vaga != null) { janela.scrollTop = 0; return; }
    if (voltarPara.current != null) janela.querySelector(`[data-vaga="${voltarPara.current}"]`)?.focus();
  }, [vaga]);

  const era = camposDe(original), nome = nomeDe(original);
  if (vaga != null) {
    const de = c.moves[vaga], trocar = id => { const g = [...c.moves]; if (id) g[vaga] = id; else g.splice(vaga, 1); mudar({ moves: g }); voltar(); };
    return (<>
      <BarraDaJanela id="edicao-title" titulo={de ? t('Trocar {golpe}', { golpe: moveInfo(de, T).name }) : t('Escolher golpe')} fechar={voltar} />
      <div class="ed-corpo"><EscolherGolpe m={original} T={T} tem={c.moves} baixarDex={baixarDex} escolher={trocar} tirar={de && c.moves.length > 1 ? () => trocar(0) : null} /></div>
    </>);
  }
  const mudanca = mudancaDe(original, c), n = mudanca ? linhasDoPokemon(original, mudanca, T).length : 0;
  const { evTotal } = editorDe(T).limites;
  const stats = statsCom(original, c), soma = BASE_ORDER.reduce((s, k) => s + c.evs[k], 0), sobra = soma - evTotal;
  const evsErrados = !!(mudanca && mudanca.evs) && sobra > 0;
  const todos = v => Object.fromEntries(BASE_ORDER.map(k => [k, v]));
  return (<>
    <div class="ed-barra"><BarraDoDetalhe nome={t('Editar {nome}', { nome })} sp={original.species} tipo={original.species.types[0]} fechar={sair} /></div>
    <h2 class="sr" id="edicao-title">{t('Editar {nome}', { nome })}</h2>
    <div class="ed-corpo">
      <div class="ed-topo">
        <label><span>{t('Nível')}</span><Numero valor={c.level} mudar={level => mudar({ level })} min={1} max={LIMITS.level} /></label>
        <label><span>{t('Natureza')}</span><Menu opcoes={[...NATURES].sort(porNome).map(x => [x, nomeDaNatureza(x)])} valor={c.nature} mudar={nature => mudar({ nature })} /></label>
        <label class="ed-larga"><span>{t('Habilidade')}</span><Menu opcoes={habilidadesDe(original)} valor={c.ability} mudar={v => mudar({ ability: Number(v) })} /></label>
      </div>
      <section class="dsec"><h3>Stats</h3>
        <div class="ed-cab" aria-hidden="true"><span /><span>{t('Fica com')}</span><span>IV</span><span>EV</span></div>
        <ul class="ed-stats">{BASE_ORDER.map((k, i) => {
          const antes = original.stats[k], d = stats[k] - antes;
          return (
            <li key={k}><span class="ed-nome">{STAT_NOME[i]}</span>
              <span class={`ed-valor${d > 0 ? ' sobe' : d < 0 ? ' desce' : ''}`}>{stats[k]}{d ? <small>{t('era {n}', { n: antes })}</small> : null}</span>
              <Numero class={c.ivs[k] === LIMITS.iv ? 'max' : undefined} aria-label={`IV ${STAT_NOME[i]}`} valor={c.ivs[k]} max={LIMITS.iv} mudar={v => mudar({ ivs: { ...c.ivs, [k]: v } })} />
              <Numero aria-label={`EV ${STAT_NOME[i]}`} valor={c.evs[k]} max={LIMITS.ev} mudar={v => mudar({ evs: { ...c.evs, [k]: v } })} /></li>
          );
        })}</ul>
        <p class="ed-total"><span>{t('EVs usados')}</span><b>{soma}/{evTotal}</b></p>
        <div class={`ed-regua${sobra > 0 ? ' passou' : ''}`} aria-hidden="true"><i style={`width:${Math.min(100, (soma / evTotal) * 100)}%`} /></div>
        {evsErrados ? <p class="ed-aviso" role="status">{t('Tire {n} EVs: o jogo aceita até {total} no total.', { n: sobra, total: evTotal })}</p> : null}
        <div class="ed-dupla"><button class="btn btn-ghost btn-small" type="button" onClick={() => mudar({ ivs: todos(LIMITS.iv) })}>{t('IVs em 31')}</button>
          <button class="btn btn-ghost btn-small" type="button" onClick={() => mudar({ evs: todos(0) })}>{t('Zerar EVs')}</button></div>
      </section>
      <section class="dsec"><h3>{t('Golpes')}</h3>
        <ul class="ed-golpes">{[0, 1, 2, 3].filter(i => i <= c.moves.length).map(i => {
          const id = c.moves[i], g = id && moveInfo(id, T), antes = era.moves[i];
          return (
            <li key={i}><button type="button" data-vaga={i} class={g && g.type ? `t-${g.type}` : undefined} onClick={() => setVaga(i)}>
              <span><b>{g ? g.name : t('Adicionar golpe')}</b>{g && antes !== id ? <small>{antes ? t('era {n}', { n: moveInfo(antes, T).name }) : t('novo')}</small> : null}</span>
              {g && g.type ? <Tipo t={g.type} /> : null}<i class="seta" aria-hidden="true" /></button></li>
          );
        })}</ul>
        <p class="hint">{t('Toque num golpe para trocar.')}</p>
      </section>
    </div>
    <div class="ed-pe"><span role="status"><b>{n ? mudancasDe(n) : t('Nada mudou')}</b><br />{t('em {nome}', { nome })}</span>
      <button class="btn" type="button" disabled={evsErrados} onClick={() => pronto(mudanca)}>{t('Pronto')}</button></div>
  </>);
}

export function EditarDinheiro({ original, atual, pronto, fechar }) {
  const [v, setV] = useState(atual);
  return (<>
    <BarraDaJanela id="edicao-title" titulo={t('Editar dinheiro')} fechar={fechar} />
    <form class="ed-corpo" onSubmit={e => { e.preventDefault(); pronto(v); }}>
      <label class="ed-dinheiro"><span>{t('Dinheiro')}</span><Numero valor={v} mudar={setV} max={LIMITS.money} enterkeyhint="done" /></label>
      <p class="hint">{t('No arquivo: ₽ {n}. O máximo é ₽ {max}.', { n: num(original), max: num(LIMITS.money) })}</p>
      <button class="btn" type="submit">{t('Pronto')}</button>
    </form>
  </>);
}

const ERROS = {
  permissao: () => t('O navegador não deu permissão para gravar. Toque em Salvar no jogo de novo e aceite, ou baixe o save editado.'),
  sumiu: () => t('O navegador não acha mais o arquivo: ele pode ter sido movido, renomeado ou trocado por outro. Escolha o .sav de novo para continuar daqui.'),
  'outro-save': () => t('Este arquivo é de outro save, então nada foi gravado nele. Escolha o .sav deste treinador.'),
  mudou: () => t('O arquivo mudou desde que você abriu aqui, talvez porque você jogou. Nada foi gravado, para não apagar o seu progresso.'),
  'sem-copia': () => t('Não consegui guardar a cópia do original neste navegador, então nada foi gravado. Você ainda pode baixar o save editado.'),
  'nao-gravou': () => t('A gravação falhou, e o arquivo continua como estava. Tente de novo ou baixe o save editado.'),
  estragou: () => t('A gravação falhou no meio e o arquivo pode estar incompleto. Baixe o original e coloque no lugar dele antes de jogar.'),
};
const pedeArquivo = erro => erro === 'sumiu' || erro === 'outro-save';
const outroErro = () => t('Algo deu errado, e nada foi gravado. Tente de novo.');

/**
 * @param {{ resumo: object, arquivo: string, modo: 'grava'|'baixa'|'exemplo', podeEscolher: boolean, baixado: boolean, erro?: string|null, salvar: () => void, escolher: (() => void)|null,
 *   baixar: () => void, descartar: () => void, reabrir: () => void, baixarOriginal: () => void, fechar: () => void, ocupado: boolean }} p
 *   `podeEscolher` = o navegador grava, mas este save foi aberto de um jeito que não dá a referência ao arquivo
 */
export const Revisar = ({ resumo, arquivo, modo, podeEscolher, baixado, erro, ocupado, salvar, escolher, baixar, descartar, reabrir, baixarOriginal, fechar }) => (<>
  <BarraDaJanela id="edicao-title" titulo={t('Revisar mudanças')} fechar={fechar} />
  <div class="ed-corpo">
    <Lista resumo={resumo} />
    {erro ? <div class="ed-aviso" role="alert"><p>{(ERROS[erro] || outroErro)()}</p>
      {pedeArquivo(erro) && escolher ? <button class="btn btn-small" type="button" onClick={escolher}>{t('Escolher o arquivo')}</button> : null}
      {erro === 'mudou' ? <button class="btn btn-ghost btn-small" type="button" onClick={reabrir}>{t('Abrir o save atual')}</button> : null}
      {erro === 'estragou' ? <button class="btn btn-small" type="button" onClick={baixarOriginal}>{t('Baixar original')}</button> : null}</div> : null}
    {modo === 'exemplo' ? <p class="hint">{t('Este é o save de exemplo: não há arquivo para gravar. Abra o seu save para salvar as mudanças.')}</p> : <>
      {modo === 'grava' ? <>
        <p class="ed-aviso"><b>{t('Feche o emulador antes.')}</b> {t('Se ele estiver aberto, pode gravar o save antigo por cima.')}</p>
        <button class="btn" type="button" disabled={ocupado} onClick={salvar}>{ocupado ? t('Gravando…') : t('Salvar no jogo')}</button>
        <p class="hint">{t('Grava em {arquivo}. O savDex guarda uma cópia do original para você poder desfazer.', { arquivo })}</p>
      </> : null}
      <button class={`btn${modo === 'grava' ? ' btn-ghost' : ''}`} type="button" disabled={ocupado} onClick={baixar}>{t('Baixar save editado')}</button>
      {baixado ? <p class="ed-certo" role="status"><Sinal id="check" /> {t('Save baixado. Agora importe no emulador.')}</p> : null}
      {modo === 'baixa' ? <>
        <p class="hint">{podeEscolher ? t('Para gravar direto no arquivo, abra o save pelo botão de abrir do savDex, e não pelo Compartilhar nem arrastando.')
          : t('Este navegador não deixa gravar direto no arquivo. Depois de baixar, importe o save no emulador.')}</p>
        <p class="hint">{t('No Delta: segure o dedo no jogo e toque em Import Save File.')}</p></> : null}
    </>}
    <button class="btn btn-ghost" type="button" disabled={ocupado} onClick={descartar}>{t('Descartar mudanças')}</button>
  </div>
</>);

export const Gravado = ({ resumo, erro, ocupado, desfazer, escolher, baixarOriginal, fechar }) => (<>
  <BarraDaJanela id="edicao-title" titulo={t('Salvar no jogo')} fechar={fechar} />
  <div class="ed-corpo">
    <p class="ed-certo ed-grande" role="status"><Desenho id="check" px={24} /> {t('Save gravado')}</p>
    <p>{t(resumo.n === 1 ? 'O arquivo foi lido de novo e a mudança está nele.' : 'O arquivo foi lido de novo e as {n} mudanças estão nele.', { n: resumo.n })}</p>
    <Lista resumo={resumo} />
    <p class="ed-aviso"><b>{t('Abra o jogo pelo Continuar.')}</b> {t('Um save state antigo traz o save de antes de volta.')}</p>
    {erro ? <Falha erro={erro} escolher={escolher} baixarOriginal={baixarOriginal} /> : null}
    <button class="btn" type="button" onClick={fechar}>{t('Fechar')}</button>
    <button class="btn btn-ghost" type="button" disabled={ocupado} onClick={desfazer}>{t('Desfazer')}</button>
  </div>
</>);

/** Por que o Desfazer falhou. Sem `baixarOriginal`, o botão já está logo abaixo. */
const Falha = ({ erro, escolher, baixarOriginal }) => (
  <div class="ed-aviso" role="alert"><p>{erro === 'estragou' || pedeArquivo(erro) ? ERROS[erro]() : erro === 'permissao' ? t('O navegador não deu permissão para gravar. Tente de novo ou baixe o original.')
    : t('Não consegui desfazer, e o arquivo continua como estava. Tente de novo ou baixe o original.')}</p>
    {pedeArquivo(erro) ? <button class="btn btn-small" type="button" onClick={escolher}>{t('Escolher o arquivo')}</button> : null}
    {baixarOriginal ? <button class="btn btn-ghost btn-small" type="button" onClick={baixarOriginal}>{t('Baixar original')}</button> : null}</div>
);

export const Aviso = ({ titulo, texto, fechar }) => (<>
  <BarraDaJanela id="edicao-title" titulo={titulo} fechar={fechar} />
  <div class="ed-corpo"><p role="status">{texto}</p><button class="btn" type="button" onClick={fechar}>{t('Fechar')}</button></div>
</>);

/** Presa embaixo da página enquanto há mudança sem salvar. */
export const Faixa = ({ n, revisar }) => (
  <div class="ed-faixa" role="region" aria-label={t('Mudanças no save')}><span><b>{mudancasDe(n)}</b><br />{t(n === 1 ? 'ainda não salva no jogo' : 'ainda não salvas no jogo')}</span>
    <button class="btn" type="button" onClick={e => revisar(e.currentTarget)}>{t('Revisar')}</button></div>
);

/** Fica na página do save enquanto houver a cópia de antes da última edição. */
export const Original = ({ copia, podeDesfazer, erro, ocupado, desfazer, escolher, baixar, apagar }) => (
  <section class="win ed-original" aria-labelledby="original-h"><div class="win-title"><h2 id="original-h">{t('Save editado')}</h2><small>{quando(copia.savedAt)}</small></div>
    <p>{copia.gravado ? t('O savDex gravou uma edição neste save e guardou neste aparelho o arquivo de antes.') : t('Você baixou este save editado, e o savDex guardou neste aparelho o arquivo de antes.')}</p>
    {erro ? <Falha erro={erro} escolher={escolher} /> : null}
    <div class="export-btns">
      {podeDesfazer ? <button class="btn btn-ghost btn-small" type="button" disabled={ocupado} onClick={desfazer}>{t('Desfazer edição')}</button> : null}
      <button class="btn btn-ghost btn-small" type="button" onClick={baixar}>{t('Baixar original')}</button>
      <button class="btn btn-ghost btn-small btn-danger" type="button" disabled={ocupado} onClick={apagar}>{t('Apagar a cópia')}</button></div>
  </section>
);
