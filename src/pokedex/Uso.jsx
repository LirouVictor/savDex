import { t } from '../i18n.js';
import { DicaGolpe, DicaHabilidade, Info } from '../pecas/Dica.jsx';
import { BlocoDeUso, Parceiros } from '../pecas/Uso.jsx';
import { iconSrc } from '../ui/sprites.js';

export { loadSmogon, usageOf } from './usage.js';

/** A aba "Competitivo" do detalhe da espécie. `u` = usageOf, ou `semDados` = as tabelas não carregaram. */
export function Uso({ u, semDados, abrir }) {
  const nome = t('Uso no competitivo');
  if (semDados) return <section class="dsec usage"><h3>{nome}</h3><p class="hint">{t('Não consegui carregar as estatísticas de uso (sem internet na primeira vez?).')}</p></section>;
  const linhas = (l, Peca) => l.map(([n, p]) => [n, Peca ? <Peca nome={n} /> : n, p]);
  const sobre = t('Estatísticas de uso públicas do Smogon ({m}, corte 1500): a fração dos sets que leva cada golpe, item, habilidade, natureza e spread de EVs, e quantas vezes mais que o acaso o parceiro aparece no mesmo time. Só o que existe neste jogo.', { m: u.mes });
  return (
    <section class="dsec usage"><h3>{nome} <Info titulo={nome} texto={sobre} /></h3>
      <p class="usage-head">{t('{f}: em {p}% dos times (nº {r})', { f: u.formato, p: u.taxa || '<1', r: u.pos })}</p>
      <div class="usage-cols">
        <BlocoDeUso h="h4" titulo={t('Golpes')} linhas={linhas(u.golpes, DicaGolpe)} /><BlocoDeUso h="h4" titulo={t('Itens')} linhas={linhas(u.itens)} />
        <BlocoDeUso h="h4" titulo={t('Habilidades')} linhas={linhas(u.habilidades, DicaHabilidade)} /><BlocoDeUso h="h4" titulo={t('Naturezas')} linhas={linhas(u.naturezas)} />
        <BlocoDeUso h="h4" titulo={t('Natureza e EVs')} linhas={linhas(u.evs)} largo />
      </div>
      <Parceiros h="h4" titulo={t('Costuma jogar com')} linhas={u.junto.map(([e, vezes]) => ({ abre: { onClick: () => abrir(e) }, src: iconSrc(e.species), icone: e.species.hasIcon, nome: e.species.name, forma: e.species.form, vezes }))} />
    </section>
  );
}
