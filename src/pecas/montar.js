import { render } from 'preact';
import './nomes-na-tela.js';

/** Desenha uma peça num elemento que telas ainda em texto também usam (`innerHTML`): limpa o que a última deixou. */
export function montar(el, peca) {
  render(null, el);
  el.textContent = '';
  render(peca, el);
}
