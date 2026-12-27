import { t } from '../i18n.js';
import { BarraDaJanela } from './pecas.jsx';

/** @param {{ url?: string, erro?: boolean, compartilhar?: (() => void)|null, baixar?: () => void, fechar: () => void }} p sem `url`, ainda está gerando */
export const ImagemDaEquipe = ({ url, erro, compartilhar, baixar, fechar }) => (<>
  <BarraDaJanela id="image-title" titulo={t('Imagem da equipe')} fechar={fechar} />
  {url ? <>
    <img class="team-img" src={url} alt={t('Imagem da equipe')} />
    <div class="export-btns">
      {compartilhar ? <button class="btn" type="button" onClick={compartilhar}>{t('Compartilhar')}</button> : null}
      <button class={`btn${compartilhar ? ' btn-ghost' : ''}`} type="button" onClick={baixar}>{t('Baixar imagem')}</button>
    </div></> : <p class="hint" role="status">{erro ? t('Não consegui gerar a imagem.') : t('Gerando a imagem…')}</p>}
</>);
