// Os gatilhos do balão de src/ui/tips.js.

import { t } from '../i18n.js';

/** Nome de habilidade que mostra a descrição ao tocar. */
export const DicaHabilidade = ({ nome, children }) => <button type="button" class="tip-btn" data-tip={`a:${nome}`} aria-expanded="false">{children || nome}</button>;
/** O mesmo para um golpe, pelo número ou pelo nome dele. */
export const DicaGolpe = ({ id, nome }) => <button type="button" class="tip-btn" data-tip={`m:${id ?? nome}`} aria-expanded="false">{nome}</button>;
/** O "i" ao lado de um título ou de uma contagem. */
export const Info = ({ titulo, texto }) => <button type="button" class="tip-btn info-btn" data-tip={`i:${titulo}`} data-info={texto} aria-expanded="false" aria-label={t('Sobre: {s}', { s: titulo })}>i</button>;
