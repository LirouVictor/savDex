import { Tipo } from './base.jsx';

/** O que o balão das descrições mostra (src/ui/tips.js). `nota` = de onde vem o texto. */
export const Balao = ({ titulo, tipo, meta, texto, nota }) => (<>
  <p class="tip-h"><b>{titulo}</b>{tipo || meta ? <small>{tipo ? <Tipo t={tipo} /> : null}{meta ? ` ${meta}` : ''}</small> : null}</p>
  <p class="tip-text">{texto}</p>
  {nota ? <p class="tip-note">{nota}</p> : null}
</>);
