// A linha evolutiva, na Dex geral e no save: um estágio embaixo do outro, com o método entre eles; quem se divide mostra
// os ramos numa grade.

import { nomeForma, t } from '../i18n.js';
import { numero } from './Linhas.jsx';

const Como = ({ children }) => <p class="evo-como"><i aria-hidden="true" /><span>{children}</span></p>;

/** @param {{ abre?: { href?: string, onClick?: () => void }|null, aqui: boolean, tipo?: string|null, src: string, num?: number, nome: string, forma?: string|null, como?: string }} p sem `abre`, o cartão não se toca */
export function CartaoEvo({ abre, aqui, tipo, src, num, nome, forma, como }) {
  const Tag = !abre ? 'div' : abre.href ? 'a' : 'button';
  return (
    <Tag {...abre} type={Tag === 'button' ? 'button' : undefined} class={`evo-node${tipo ? ` t-${tipo}` : ''}${aqui ? ' here' : ''}`} aria-current={aqui ? (abre ? 'page' : 'true') : undefined}>
      <span class="evo-in">
        <span class="evo-t">{num ? <small class="evo-no">{numero(num)}</small> : null}<b>{nome}</b>{forma ? <small>{nomeForma(forma)}</small> : null}{como ? <small>{como}</small> : null}</span>
        <span class="evo-f"><img data-sprite="1" src={src} alt="" width="76" height="76" decoding="async" loading="lazy" crossorigin="anonymous" /></span>
      </span>
    </Tag>
  );
}

/** O ramo se divide de novo? Então ocupa a fileira inteira. */
const divide = no => no.f.length > 1 || no.f.some(divide);

// O método do primeiro de cada ramo vai dentro do cartão; o dos seguintes, entre eles
function Linha({ no, cartao, como }) {
  const partes = [cartao(no, como)];
  while (no.f.length === 1) {
    [no] = no.f;
    partes.push(<Como key={`como-${no.chave}`}>{no.como}</Como>, cartao(no));
  }
  return <>
    <div class="evo-linha">{partes}</div>
    {no.f.length ? <><Como>{t('{n} evoluções', { n: no.f.length })}</Como>
      <div class="evo-ramos">{no.f.map(r => <div key={r.chave} class={`evo-ramo${divide(r) ? ' largo' : ''}`}><Linha no={r} cartao={cartao} como={r.como} /></div>)}</div></> : null}
  </>;
}

/**
 * @param {{ raizes: Array<{ chave: any, como?: string, f: Array }>, cartao: (no: object, como?: string) => any }} p `f` = os
 *   que evoluem do nó; `como` = o método para chegar nele
 */
export const LinhaEvolutiva = ({ raizes, cartao }) => <div class="evo">{raizes.map(r => <Linha key={r.chave} no={r} cartao={cartao} />)}</div>;
