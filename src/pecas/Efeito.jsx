import { t } from '../i18n.js';

// O começo do efeito fica à vista; o que passa disso abre no "Ver mais", para não empurrar o resto da página
const A_VISTA = 300;
/** Corta em fim de frase: [o que aparece, o que fica recolhido]. A primeira frase aparece sempre inteira. */
export function dividir(s) {
  if (s.length <= A_VISTA) return [s, ''];
  let fim = 0;
  for (const m of s.matchAll(/(?<!Sp|At|Def)\.(?= [A-ZÀ-Ý0-9])/g)) { if (fim && m.index >= A_VISTA) break; fim = m.index + 1; }
  // Sobra curta não vale um toque a mais
  return !fim || s.length - fim < 60 ? [s, ''] : [s.slice(0, fim), s.slice(fim + 1)];
}
/** O efeito de um golpe, habilidade ou item no topo da página dele. `nota` = de onde vem o texto. */
export function Efeito({ texto, nota }) {
  const [visivel, resto] = dividir(texto);
  return (<div class="dx-efeito">
    <p class="dx-text">{visivel}{nota ? <small class="tip-note">{nota}</small> : null}</p>
    {resto ? <details class="dx-mais" key={resto}><summary>{t('Ver mais')}</summary><p class="dx-text">{resto}</p></details> : null}
  </div>);
}
