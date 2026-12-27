// Espanhol dos textos da Dex geral, a partir do texto em português: a frase curta, a de cada item, a do efeito por extenso e
// a condição de evoluir. A tabela é por molde (src/i18n/moldes.js). Só roda na geração.

import MOLDES from './textos-es.json';
import { traduzirPorMolde } from '../../../src/i18n/moldes.js';

/** O texto em espanhol, ou null se faltar a tradução de alguma frase. */
export const emEspanhol = pt => traduzirPorMolde(MOLDES, pt);
