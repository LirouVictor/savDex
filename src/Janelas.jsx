// As janelas da entrada do site: o aviso de erro e os textos do rodapé. Leves, porque vêm antes de qualquer save.

import { t } from './i18n.js';
import { Desenho } from './pecas/base.jsx';

const Fechar = ({ fechar }) => <button class="btn btn-ghost btn-icon close" type="button" aria-label={t('Fechar')} onClick={fechar}><Desenho id="x" /></button>;

/** Erro ao abrir o save: janela no meio da tela, porque a mensagem no fim da página passava despercebida.
 *  `pedir` leva à aba "Seu save funciona?" com o mesmo arquivo; só vem quando o save é de um jogo que o site não abre. */
export const Erro = ({ texto, fechar, pedir }) => (<>
  <Fechar fechar={fechar} />
  <h2 class="pixel" id="err-title">{t('Não consegui abrir o save')}</h2>
  <p class="err-msg" role="alert">{texto}</p>
  <div class="export-btns">
    <label class="btn" for="file" onClick={fechar}>{t('Escolher outro arquivo')}</label>
    {pedir ? <button class="btn btn-ghost" type="button" onClick={() => { fechar(); pedir(); }}>{t('Pedir suporte a este jogo')}</button> : null}
    <button class="btn btn-ghost" type="button" onClick={fechar}>{t('Fechar')}</button>
  </div>
</>);

/** Privacidade, Termos e Novidades: `html` é texto nosso, de src/pages/content.js. */
export const Pagina = ({ titulo, html, fechar }) => (<>
  <Fechar fechar={fechar} />
  <h2 class="pixel" id="page-title">{titulo}</h2>
  <div class="page-body" dangerouslySetInnerHTML={{ __html: html }} />
</>);
