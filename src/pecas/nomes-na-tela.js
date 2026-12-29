// Em espanhol, os nomes do jogo aparecem em espanhol (src/i18n/nomes.js). Em vez de cada tela traduzir os seus, a troca é feita
// aqui, em todo texto que o Preact vai desenhar: os componentes continuam recebendo e comparando o nome em inglês, que é a chave
// dos dados, e uma tela nova já sai certa. Fora do Preact (canvas, balão, <title>), chame `nome` ou `nomesEm` de src/i18n.js.
// O que é texto cru ou da pessoa fica como veio: <pre>, <textarea> e o que tiver translate="no".

import { Fragment, options } from 'preact';
import { getLang, nomesEm } from '../i18n.js';

const CRUS = new Set(['pre', 'textarea', 'script', 'style']);
const ATRIBUTOS = ['title', 'aria-label', 'alt', 'placeholder', 'label', 'data-info'];
const trocar = c => (typeof c === 'string' ? nomesEm(c) : Array.isArray(c) ? c.map(trocar) : c);

const antes = options.vnode;
options.vnode = v => {
  const { type, props } = v;
  if (getLang() === 'es' && props && (type === Fragment || (typeof type === 'string' && !CRUS.has(type) && props.translate !== 'no'))) {
    if (props.children != null) props.children = trocar(props.children);
    if (type !== Fragment) for (const a of ATRIBUTOS) if (typeof props[a] === 'string') props[a] = nomesEm(props[a]);
  }
  antes?.(v);
};
