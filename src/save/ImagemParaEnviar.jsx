import { t } from '../i18n.js';
import { BarraDaJanela } from './pecas.jsx';

/** A imagem pronta, com Compartilhar e Baixar: da equipe ou das conquistas (`titulo`).
 * @param {{ titulo: string, url?: string, erro?: boolean, compartilhar?: (() => void)|null, baixar?: () => void, fechar: () => void }} p sem `url`, ainda está gerando
 */
export const ImagemParaEnviar = ({ titulo, url, erro, compartilhar, baixar, fechar }) => (<>
  <BarraDaJanela id="image-title" titulo={titulo} fechar={fechar} />
  {url ? <>
    <div class="export-btns">
      {compartilhar ? <button class="btn" type="button" onClick={compartilhar}>{t('Compartilhar')}</button> : null}
      <button class={`btn${compartilhar ? ' btn-ghost' : ''}`} type="button" onClick={baixar}>{t('Baixar imagem')}</button>
    </div>
    {/* Depois dos botões: a da equipe, com seis Pokémon, passa da altura da tela */}
    <img class="team-img" src={url} alt={titulo} /></> : <p class="hint" role="status">{erro ? t('Não consegui gerar a imagem.') : t('Gerando a imagem…')}</p>}
</>);
