// O editor de cada jogo que o savDex sabe editar (docs/EDICAO.md, tabela Situação).

import { quetzalChain, unboundChain } from '../ui/evo-rom.js';
import { editQuetzal, LIMITS as DO_QUETZAL, quetzalMoves } from './quetzal.js';
import { editUnbound, LIMITS as DO_UNBOUND, unboundMoves } from './unbound.js';

const QUETZAL = { limites: DO_QUETZAL, editar: editQuetzal, golpes: quetzalMoves, linha: quetzalChain };
const UNBOUND = { limites: DO_UNBOUND, editar: editUnbound, golpes: unboundMoves, linha: unboundChain };

/** @param {object} T tabelas do save aberto */
export const editorDe = T => (T.unbound ? UNBOUND : QUETZAL);
