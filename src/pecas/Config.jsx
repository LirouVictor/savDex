// Configurações: estilo do visual, tema e idioma. A mesma janela abre no save (src/main.js) e na Dex geral (Dex.astro), e
// a escolha fica neste aparelho.

import { useState } from 'preact/hooks';
import { t, getLang } from '../i18n.js';
import { corDaBarra, estiloSalvo, mudarEstilo, mudarTema, temaSalvo } from '../ui/config.js';
import { DexOffline } from './DexOffline.jsx';
import { montar } from './montar.js';

/** `opcoes` = [[valor, texto, amostra?], …] */
const Grupo = ({ nome, titulo, opcoes = [], atual, mudar, dica }) => (
  <fieldset class="cfg"><legend>{titulo}</legend>
    <div class="cfg-ops" style={{ '--n': opcoes.length }}>{opcoes.map(([v, texto, amostra]) => (
      <label key={v} class="cfg-op"><input type="radio" name={`cfg-${nome}`} value={v} checked={v === atual} onChange={() => mudar(v)} /><span>{amostra ? <b class={`cfg-am ${amostra}`} aria-hidden="true">Dex</b> : null}{texto}</span></label>))}</div>
    {dica ? <p class="hint">{dica}</p> : null}</fieldset>
);

/** @param {{ estilo: string, tema: string, idioma: string|null, mudarIdioma?: (l: string) => void, fechar: () => void }} p `idioma` = null na Dex geral, que só existe em português */
export function Configuracoes({ estilo, tema, idioma, mudarIdioma, fechar }) {
  const [e, setE] = useState(estilo), [m, setM] = useState(tema);
  return (<>
    <button class="btn btn-ghost btn-icon close" type="button" aria-label={t('Fechar')} onClick={fechar}>✕</button>
    <h2 class="pixel" id="cfg-title">{t('Configurações')}</h2>
    <Grupo nome="estilo" titulo={t('Estilo')} opcoes={[['pixelado', t('Pixelado'), 'cfg-px'], ['redondo', t('Arredondado'), 'cfg-rd']]} atual={e} mudar={v => { setE(v); mudarEstilo(v); }} />
    <Grupo nome="tema" titulo={t('Tema')} opcoes={[['sistema', t('Do aparelho')], ['light', t('Claro')], ['dark', t('Escuro')]]} atual={m} mudar={v => { setM(v); mudarTema(v); }} />
    {idioma ? <Grupo nome="idioma" titulo={t('Idioma')} opcoes={[['pt', 'Português'], ['en', 'English']]} atual={idioma} mudar={mudarIdioma} dica={t('Vale para a parte do save. A Dex geral ainda só existe em português.')} />
      : <Grupo nome="idioma" titulo={t('Idioma')} dica={t('A Dex geral ainda só existe em português. O idioma da parte do save muda nas configurações de lá.')} />}
    <fieldset class="cfg"><legend>{t('Dex geral sem internet')}</legend><DexOffline /></fieldset>
    <p class="hint">{t('As escolhas ficam só neste aparelho.')}</p>
  </>);
}

/** Liga o botão da engrenagem. @param {{ aoMudarIdioma?: (l: string) => void }} [op] sem ela, a janela não oferece idioma */
export function ligarConfig(botao, { aoMudarIdioma } = {}) {
  corDaBarra();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', corDaBarra);
  let dlg = null;
  botao.addEventListener('click', () => {
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.className = 'win sheet page-sheet cfg-sheet';
      dlg.setAttribute('aria-labelledby', 'cfg-title');
      document.body.append(dlg);
      dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    }
    montar(dlg, <Configuracoes estilo={estiloSalvo()} tema={temaSalvo()} idioma={aoMudarIdioma ? getLang() : null} mudarIdioma={aoMudarIdioma} fechar={() => dlg.close()} />);
    dlg.showModal();
  });
}
