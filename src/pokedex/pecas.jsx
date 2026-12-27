// As telas da Pokédex do save: a lista (Lista.jsx), o detalhe de uma espécie e a comparação de duas. O que é igual ao da
// Dex geral vem de src/pecas/.

import { useState } from 'preact/hooks';
import { t } from '../i18n.js';
import { STAT_LABEL, SHOWDOWN_ORDER } from '../export.js';
import { BASE_ORDER } from '../parser/stats.js';
import { spriteSrc } from '../ui/sprites.js';
import { Abas, Parte, Sinal } from '../pecas/base.jsx';
import { Comparacao } from '../pecas/Comparacao.jsx';
import { DanoRecebido } from '../pecas/DanoRecebido.jsx';
import { useCarregar } from '../pecas/carregar.js';
import { DicaHabilidade, Info } from '../pecas/Dica.jsx';
import { numero } from '../pecas/Linhas.jsx';
import { montar } from '../pecas/montar.js';
import { Brilhante, Palco, genero } from '../pecas/Palco.jsx';
import { StatsBase } from '../pecas/StatsBase.jsx';
import { BarraDoDetalhe, LinhaDoSave, especieDe } from '../save/pecas.jsx';
import { bst } from './entries.js';
import { ListaDoSave, nomeDaForma } from './Lista.jsx';
import { categoriaDaEspecie, danoDaEspecie, femalePct, genOf, speciesMon, tiposDoJogo } from './view.js';

export const DanoDaEspecie = ({ sp, T }) => <DanoRecebido dano={danoDaEspecie(sp, T)} titulo="h3" />;

export const StatsDaEspecie = ({ sp, ranks, nivel, aoMudar }) => (
  <StatsBase stats={sp.baseStats} supera={sp.baseStats.map((v, i) => ranks.pct(i, v))} total={bst(sp)} tipo={sp.types[0]} titulo="h3" nivel={nivel} aoMudar={aoMudar}
    compara={t('Supera: quantos % das {n} espécies e formas desta Pokédex têm esse stat menor.', { n: ranks.n })} />
);

function Habilidades({ sp }) {
  const [a1, a2, oculta] = sp.abilities;
  const l = [[t('Habilidade 1'), a1], a2 !== a1 && [t('Habilidade 2'), a2], oculta !== a1 && oculta !== a2 && [t('Oculta'), oculta]].filter(x => x && x[1]);
  if (!l.length) return null;
  return (
    <section class="dsec"><h3>{t('Habilidades')}{sp.abilitiesProbable ? <Info titulo={t('Habilidades')} texto={t('Habilidades dos jogos mais recentes (PokeAPI); podem ser diferentes neste jogo.')} /> : null}</h3>
      <dl class="facts-grid">{l.map(([k, nome]) => <div key={k}><dt>{k}</dt><dd><DicaHabilidade nome={nome}><b>{nome}</b></DicaHabilidade></dd></div>)}</dl></section>
  );
}

/** Capturado, gênero, total dos stats, geração e categoria. */
function Fatos({ e, caught, ranks }) {
  const sp = e.species, f = femalePct(sp), g = genOf(e.nat), tipo = categoriaDaEspecie(sp);
  const pegou = caught && e.nat != null ? caught.has(e.nat) : null;
  return (
    <ul class="dex-fatos">
      {pegou == null ? null : pegou ? <li title={t('Capturado na Pokédex do save')}><b><Sinal id="check" /> {t('Capturado')}</b></li> : <li title={t('Ainda não capturado na Pokédex do save')}>{t('Não capturado')}</li>}
      {f === undefined ? null : <li>{genero(f)}</li>}
      <li title={`${t('Total dos stats base')} · ${t('maior que {p}% das espécies', { p: ranks.pct(6, bst(sp)) })}`}>BST {bst(sp)}</li>
      <li>{g ? t('Geração {n}', { n: g }) : t('Própria do jogo')}</li>
      {tipo ? <li>{tipo}</li> : null}
    </ul>
  );
}

/** Um pedaço do detalhe que vem de um pacote à parte. */
const Espera = ({ de, texto, children }) => (de.dados ? children(de.dados) : de.demora ? <p class="hint" role="status">{texto}</p> : null);

/**
 * O detalhe de uma espécie. Evolução, golpes, lugares e competitivo chegam de pacotes carregados ao abrir.
 * @param {{ e: object, T: object, caught: Set<number>|null, donos: Array, nav: { i: number, n: number }|null, lados: Array,
 *   ranks: object, aba: string, nivel: number, aoMudar: (m: { tab?: string, statLv?: number }) => void, ir: (d: number) => void,
 *   abrirDoSave: (m) => void, comparar: () => void, fechar: () => void, abrirEspecie: (e) => void, abrirGolpe: (id: number) => void,
 *   entradaDe: (ids: number[]) => object|null, baixarDex: () => Promise, baixarUso: () => Promise, baixarLugares?: () => Promise }} p
 *   `lados` = as entradas anterior e próxima da lista; `aba` e `nivel` = os últimos escolhidos, que valem para as próximas
 *   espécies; `entradaDe` = a entrada da Pokédex pelos números dela no jogo
 */
export function Especie({ e, T, caught = null, donos = [], nav = null, lados = [], ranks, aba = 'sum', nivel = 0, aoMudar, ir, abrirDoSave, comparar, fechar, abrirEspecie, abrirGolpe, entradaDe, baixarDex, baixarUso, baixarLugares }) {
  const sp = e.species, forma = nomeDaForma(sp);
  const [escolhida, setAba] = useState(aba);
  const [brilhante, setBrilhante] = useState(false);
  // O competitivo só aparece depois de saber se há dados
  const uso = useCarregar(baixarUso), dex = useCarregar(baixarDex), lugares = useCarregar(baixarLugares), m = speciesMon(e);
  const tocarEstagio = ids => { const x = entradaDe(ids); return x && (() => abrirEspecie(x)); };
  const abas = [['sum', t('Resumo')], T.quetzal && ['wild', t('Onde encontrar')], ['moves', t('Golpes')], uso.dados && ['usage', t('Competitivo')]].filter(Boolean);
  const atual = abas.some(([k]) => k === escolhida) ? escolhida : 'sum';
  const lado = (x, d) => x && {
    abre: { onClick: () => ir(d) }, src: spriteSrc(x.species), nome: especieDe(x.species),
    rotulo: x.nat != null && x.nat !== e.nat ? numero(x.nat) : nomeDaForma(x.species) || (x.nat != null ? 'Normal' : x.species.name),
  };
  return (<>
    <BarraDoDetalhe nome={especieDe(sp)} sp={sp} tipo={sp.types[0]} nav={nav} ir={ir} fechar={fechar} />
    <div class="mon pdx-detail">
      <Palco tipos={sp.types} foto={spriteSrc(sp, brilhante)} alt={sp.name} num={e.nat} nome={sp.name} forma={forma} titulo={['h2', 'detail-title']} anterior={lado(lados[0], -1)} proximo={lado(lados[1], 1)}>
        <Fatos e={e} caught={caught} ranks={ranks} />
      </Palco>
      <div class="dex-botoes">{sp.spriteId ? <Brilhante ligado={brilhante} tocar={() => setBrilhante(!brilhante)} /> : null}
        <button class="btn btn-ghost dex-vs-bt" type="button" aria-label={t('Comparar com outra espécie')} title={t('Comparar com outra espécie')} onClick={comparar}>VS</button></div>
      <Abas abas={abas} atual={atual} mudar={k => { setAba(k); aoMudar({ tab: k }); }} />
      <Parte k="sum" atual={atual}><div class="pdx-sum">
        <div class="pdx-l"><Habilidades sp={sp} /><DanoDaEspecie sp={sp} T={T} /><StatsDaEspecie sp={sp} ranks={ranks} nivel={nivel} aoMudar={n => aoMudar({ statLv: n })} /></div>
        <div class="pdx-r"><div class="evo-slot"><Espera de={dex} texto={t('Carregando evolução e golpes…')}>{D => <D.Evolucao m={m} dex={D.dex} T={T} abrir={tocarEstagio} />}</Espera></div>
          {donos.length ? <section class="dsec"><h3>{t('No seu save')} <span class="learn-count">{donos.length}</span></h3>
            <ul class="results pdx-owned">{donos.slice(0, 12).map(m => <LinhaDoSave key={`${m.where}${m.slot}`} m={m} abrir={abrirDoSave} />)}</ul>
            {donos.length > 12 ? <p class="hint">{t('Mostrando 12 de {n}. Use a Buscar para ver todos.', { n: donos.length })}</p> : null}</section> : null}
        </div>
      </div></Parte>
      {T.quetzal ? <Parte k="wild" atual={atual}><Espera de={lugares} texto={t('Carregando os lugares…')}>{L => <L.OndeEncontrar id={e.id} Q={T.quetzal} {...L.props} />}</Espera></Parte> : null}
      <Parte k="moves" atual={atual}><div class="dex-slot"><Espera de={dex} texto={t('Carregando evolução e golpes…')}>{D => <D.GolpesQueAprende m={m} dex={D.dex} T={T} abrir={abrirGolpe} aberta vazio={t('Sem lista de golpes para esta espécie.')} />}</Espera></div></Parte>
      <Parte k="usage" atual={atual}>{uso.dados ? <uso.dados.Uso {...uso.dados.props} abrir={abrirEspecie} /> : null}</Parte>
    </div>
  </>);
}

/** Duas espécies lado a lado; tocar no nome de uma abre o detalhe dela. */
export function DuasEspecies({ a, b, T, abrir, fechar }) {
  const lado = e => {
    const sp = e.species;
    return {
      abre: { onClick: () => abrir(e) }, src: spriteSrc(sp), nome: sp.name, forma: nomeDaForma(sp), tipos: sp.types, total: bst(sp), dano: danoDaEspecie(sp, T)[''],
      habilidades: [...new Set(sp.abilities.filter(Boolean))].map((n, i) => <span key={n}>{i ? <br /> : null}<DicaHabilidade nome={n} /></span>),
    };
  };
  const stats = SHOWDOWN_ORDER.map(k => { const i = BASE_ORDER.indexOf(k); return [STAT_LABEL[k], a.species.baseStats[i], b.species.baseStats[i]]; });
  return (<>
    <div class="cmp-bar"><BarraDoDetalhe nome={`${a.species.name} × ${b.species.name}`} fechar={fechar} /></div>
    <div class="mon">
      <h2 class="sr" id="detail-title">{t('{a} e {b} lado a lado', { a: a.species.name, b: b.species.name })}</h2>
      <Comparacao a={lado(a)} b={lado(b)} stats={stats} tipos={tiposDoJogo(T)} titulo="h3" />
      <p class="hint">{t('Toque no nome de um dos dois para abrir o detalhe.')}</p>
    </div>
  </>);
}

export const desenharLista = (el, p) => montar(el, <ListaDoSave {...p} />);
export const desenharEspecie = (dlg, p) => montar(dlg, <Especie {...p} />);
export const desenharComparacao = (dlg, p) => montar(dlg, <DuasEspecies {...p} />);
