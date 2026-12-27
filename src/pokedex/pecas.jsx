// As peças em Preact do detalhe da espécie. O resto do detalhe ainda é texto (view.js), que deixa um lugar vazio para
// cada uma ([data-mu] e [data-stats]).

import { render } from 'preact';
import { t } from '../i18n.js';
import { DanoRecebido } from '../pecas/DanoRecebido.jsx';
import { StatsBase } from '../pecas/StatsBase.jsx';
import { bst } from './entries.js';
import { danoDaEspecie } from './view.js';

export const DanoDaEspecie = ({ sp, T }) => <DanoRecebido dano={danoDaEspecie(sp, T)} titulo="h3" />;

export const StatsDaEspecie = ({ sp, ranks, nivel, aoMudar }) => (
  <StatsBase stats={sp.baseStats} supera={sp.baseStats.map((v, i) => ranks.pct(i, v))} total={bst(sp)} tipo={sp.types[0]} titulo="h3" nivel={nivel} aoMudar={aoMudar}
    compara={t('Supera: quantos % das {n} espécies e formas desta Pokédex têm esse stat menor.', { n: ranks.n })} />
);

/** Desenha as peças no detalhe já montado. Devolve a função que as desfaz, para chamar antes de trocar o conteúdo. */
export function montarPecas(el, { sp, T, ranks, nivel, aoMudar }) {
  const mu = el.querySelector('[data-mu]'), stats = el.querySelector('[data-stats]');
  render(<DanoDaEspecie sp={sp} T={T} />, mu);
  render(<StatsDaEspecie sp={sp} ranks={ranks} nivel={nivel} aoMudar={aoMudar} />, stats);
  return () => { render(null, mu); render(null, stats); };
}
