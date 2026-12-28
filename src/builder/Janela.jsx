// A aba Montar da Dex: o app monta sozinho e, no fim, a parte opcional com IA (a chave é da pessoa e fica só neste
// aparelho). O montador e a IA são pacotes à parte, carregados ao tocar nos botões.

import { useRef, useState } from 'preact/hooks';
import { t } from '../i18n.js';
import { freeAbilityMode } from '../ai/free.js';
import { PROVIDERS, provider, setProviderId } from '../ai/providers.js';
import { Menu } from '../pecas/base.jsx';
import { Espera, Marcar } from '../save/pecas.jsx';

// Escolhas da pessoa neste aparelho
const ler = k => { try { return localStorage.getItem(k) === '1'; } catch { return false; } };
const guardar = (k, on) => { try { if (on) localStorage.setItem(k, '1'); else localStorage.removeItem(k); } catch { /* sem armazenamento */ } };
const SEM_AVISO = 'ai-confirm-skip', LIVRE = 'ai-free';
const respiro = () => new Promise(r => setTimeout(r, 30)); // a tela de espera aparece antes das contas
const Erro = ({ children }) => <p class="error" role="alert">{children}</p>;

/** `montar()` devolve { mod, results }; `telas` = o que as telas da equipe recebem de app.js. */
function PeloApp({ T, montar, abrirJanela, telas, copiarEquipe, salvarEquipe }) {
  const [b, setB] = useState(null); // null, { espera }, { erro } ou { mod, results, i, ocupado }
  const saida = useRef(null);
  const comecar = async () => {
    setB({ espera: true });
    try { setB({ ...await montar(), i: 0 }); } catch (e) { console.error(e); setB({ erro: true }); }
  };
  // As contas (adaptar uma equipe, buscar alternativas) mexem em `results` e devolvem a posição da equipe a mostrar
  const calcular = async (ocupado, conta) => {
    if (ocupado) { setB({ ...b, ocupado }); await respiro(); }
    const k = conta();
    setB({ ...b, i: k >= 0 ? k : b.i });
  };
  const escolher = botao => abrirJanela((dlg, { fechar }) => b.mod.desenharEscolha(dlg, {
    results: b.results, i: b.i, fechar,
    escolher: async key => {
      fechar();
      await calcular(key[0] === 'c' ? 'trocar' : null, () => b.mod.chooseTeam(b.results, key));
      saida.current.scrollIntoView({ block: 'start' });
    },
  }), [null], 0, botao);
  const cur = b && b.results && b.results[b.i];
  return (<>
    {b && b.results ? null : <div class="mt-inicio"><p class="ai-intro">{t('Parte de equipes do competitivo (Smogon) e troca os Pokémon que faltam pelos seus (equipe e PC). Sem chave e sem cota.')}</p>
    <div class="export-btns ai-actions ai-actions-one"><button class="btn" type="button" id="builder-run" disabled={!!(b && (b.espera || b.ocupado))} onClick={comecar}>{t('Montar equipes')}</button></div></div>}
    <div id="builder-out" class="ai-out" aria-live="polite" ref={saida}>{!b ? null : b.espera ? <Espera>{t('Montando as equipes')}</Espera> : b.erro ? <Erro>{t('Não consegui montar as equipes.')}</Erro> : (
      <b.mod.Resultado results={b.results} i={b.i} T={T} ocupado={b.ocupado} escolher={escolher} verOutras={() => calcular('outras', () => b.mod.moreOptions(b.results, b.i, T))} {...telas}
        // Com o moveset do app: os golpes sugeridos, prontos para o Showdown
        copiar={() => copiarEquipe(cur.showdown || cur.team)} salvar={salvarEquipe && (() => salvarEquipe(cur.team, t('Equipe {plan}', { plan: cur.name }), 'app'))} />)}</div>
  </>);
}

/** `pedir(tipo, { livre, passo2 }, botao)` devolve { mod, res }, ou null se a pessoa cancelou. */
function ComIa({ jogo, semEquipe, pedir, telas, copiarEquipe, salvarEquipe }) {
  const [P, setP] = useState(provider());
  const [chave, setChave] = useState(''), [temChave, setTemChave] = useState(!!P.getKey());
  const [modelo, setModelo] = useState(P.getModel()), [modelos, setModelos] = useState([]), [diz, setDiz] = useState('');
  const [avisa, setAvisa] = useState(!ler(SEM_AVISO)), [livre, setLivre] = useState(ler(LIVRE));
  const [r, setR] = useState(null); // null, { espera }, { erro } ou { mod, res }
  const [ocupado, setOcupado] = useState(false);
  const saida = useRef(null), modo = freeAbilityMode(jogo);
  const trocarServico = id => {
    setProviderId(id);
    const N = provider();
    setP(N); setTemChave(!!N.getKey()); setModelo(N.getModel()); setModelos([]); setDiz(''); setR(null);
  };
  const salvarChave = v => { P.setKey(v); setChave(''); setTemChave(!!v); setR(null); };
  const salvarModelo = () => { P.setModel(modelo); setModelo(P.getModel()); setDiz(P.getModel() ? t('Modelo salvo: {model}.', { model: P.getModel() }) : t('Modelo automático.')); };
  const buscarModelos = async () => {
    setDiz(t('Buscando…'));
    try {
      const nomes = await P.listModels(P.getKey());
      setModelos(nomes);
      setDiz(nomes.length ? t('Disponíveis (do mais indicado ao menos): {list}. Toque no campo Modelo para escolher.', { list: nomes.join(', ') }) : t('Nenhum modelo disponível para esta chave.'));
    } catch (e) { setDiz(e && e.name === 'AiError' ? e.message : t('Não consegui buscar os modelos.')); }
  };
  const perguntar = async (tipo, botao) => {
    const antes = r;
    setOcupado(true);
    try {
      const res = await pedir(tipo, { livre: !!modo && livre, avisar: avisa,
        semAviso: () => { guardar(SEM_AVISO, true); setAvisa(false); },
        espera: passo => setR({ espera: passo === 2 ? t('Escrevendo as dicas') : tipo === 'analyze' ? t('Analisando a equipe') : t('Montando a equipe') }) }, botao);
      setR(res || antes);
      if (res) { setModelo(P.getModel()); saida.current.scrollIntoView({ block: 'start' }); }
    } catch (e) {
      console.error(e);
      setR({ erro: e && e.name === 'AiError' ? e.message : t('Algo deu errado ao falar com o {service}. Tente de novo.', { service: P.service }) });
      if (e && e.code === 'key') setTemChave(false);
    } finally { setOcupado(false); }
  };
  const res = r && r.res;
  return (
    <details class="fold ai-fold" id="ai-win">
      <summary>{t('Com IA (opcional)')} <small>{t('IA')} · {P.service}</small></summary>
      <p class="ai-intro">{t('Com a sua chave grátis, a IA avalia a sua equipe atual ou monta uma do jeito dela.')}</p>
      <div class="ai-form ai-provider"><label class="ai-label" for="ai-provider">{t('Serviço de IA')}</label>
        <Menu id="ai-provider" class="ai-input" disabled={ocupado} valor={P.id} mudar={trocarServico} opcoes={Object.values(PROVIDERS).map(x => [x.id, x.label])} /></div>
      {temChave ? <div id="ai-main">
        {modo ? <Marcar nome={t('Modo livre')} ligado={livre} mudar={on => { guardar(LIVRE, on); setLivre(on); }}
          diz={modo === 'patch' ? t('Considera trocar a habilidade (Ability Capsule e Ability Patch).') : t('Considera trocar entre a 1ª e a 2ª habilidade (Ability Capsule).')} /> : null}
        <div class="export-btns ai-actions">
          <button class="btn" type="button" disabled={semEquipe || ocupado} onClick={e => perguntar('analyze', e.currentTarget)}>{t('Analisar minha equipe')}</button>
          <button class="btn" type="button" disabled={ocupado} onClick={e => perguntar('build', e.currentTarget)}>{t('Montar com IA')}</button></div>
        <p class="hint">{t('A IA recebe só a lista dos seus Pokémon (espécie, tipos, golpes, habilidade, item, natureza e IVs), nunca o arquivo .sav. Antes de enviar ao {service}, o app mostra exatamente o que vai. O resto do savDex funciona sem IA e sem chave.', { service: P.service })}</p>
        <details class="ai-settings fold"><summary>{t('Configurações da IA')}</summary>
          <div class="ai-form"><label class="ai-label" for="ai-model">{t('Modelo')}</label>
            <input id="ai-model" class="ai-input" type="text" autocomplete="off" spellcheck={false} list="ai-models" placeholder={t('automático')} value={modelo} onInput={e => setModelo(e.currentTarget.value)} />
            <button class="btn btn-ghost btn-small" type="button" onClick={salvarModelo}>{t('Salvar modelo')}</button>
            <datalist id="ai-models">{modelos.map(n => <option key={n} value={n} />)}</datalist></div>
          <Marcar nome={t('Mostrar o que vai ser enviado antes de enviar')} ligado={avisa} mudar={on => { guardar(SEM_AVISO, !on); setAvisa(on); }} />
          <button class="btn btn-ghost btn-small" type="button" onClick={buscarModelos}>{t('Ver modelos da chave')}</button>
          <p class="hint" id="ai-models-out" role="status">{diz}</p>
          <button class="btn btn-ghost btn-small btn-danger" type="button" onClick={() => salvarChave('')}>{t('Apagar chave deste aparelho')}</button>
        </details>
      </div> : <div id="ai-setup">
        <p class="ai-intro">{t('Para usar, crie uma chave grátis:')}</p>
        <ol class="ai-steps"><li>{t('Abra')} <a href={P.keyUrl} target="_blank" rel="noopener">{P.keyUrl.replace(/^https:\/\//, '')}</a> {t('e')} <span dangerouslySetInnerHTML={{ __html: t(P.keySteps) }} />.</li>
          <li>{t('Copie a chave e cole abaixo.')}</li></ol>
        <form class="ai-form" onSubmit={e => { e.preventDefault(); if (chave.trim()) salvarChave(chave.trim()); else setR({ erro: t('Cole a chave antes de salvar.') }); }}>
          <label class="sr" for="ai-key">{t('Chave')}</label>
          <input id="ai-key" type="password" autocomplete="off" spellcheck={false} placeholder={t(P.keyPlaceholder)} value={chave} onInput={e => setChave(e.currentTarget.value)} />
          <button class="btn" type="submit">{t('Salvar chave')}</button></form>
        <p class="hint">{t('A chave fica guardada só neste aparelho.')}</p>
      </div>}
      <div id="ai-out" class="ai-out" aria-live="polite" ref={saida}>{!r ? null : r.espera ? <Espera nota={t('Pode levar até um minuto.')}>{r.espera}</Espera> : r.erro ? <Erro>{r.erro}</Erro> : (
        <r.mod.Resposta key={res} res={res} {...telas} copiar={() => copiarEquipe(res.team)} salvar={salvarEquipe && (() => salvarEquipe(res.team, res.r.nome || t('Equipe da IA'), 'ai'))} />)}</div>
    </details>
  );
}

/** Desenhada fechada: a aba da Dex abre, e app.js lembra se a parte com IA ficou aberta. */
export const MontarEquipe = ({ T, jogo, semEquipe, montar, pedir, abrirJanela, telas, copiarEquipe, salvarEquipe }) => (
  <details class="win win-fold tool-win solta" id="builder-win">
    <summary class="win-title"><h2 id="builder-h">{t('Montar equipe')}</h2><small>{t('app + IA')}</small></summary>
    <PeloApp T={T} montar={montar} abrirJanela={abrirJanela} telas={telas} copiarEquipe={copiarEquipe} salvarEquipe={salvarEquipe} />
    <ComIa jogo={jogo} semEquipe={semEquipe} pedir={pedir} telas={telas} copiarEquipe={copiarEquipe} salvarEquipe={salvarEquipe} />
  </details>
);
