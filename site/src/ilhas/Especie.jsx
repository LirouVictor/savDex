import { useEffect, useMemo, useState } from 'preact/hooks';
import { spriteUrl } from '../../../src/ui/sprites.js';
import { DanoRecebido } from '../../../src/pecas/DanoRecebido.jsx';
import { StatsBase } from '../../../src/pecas/StatsBase.jsx';
import { GERACOES, na } from '../geracoes.js';
import { useDados, useGeracao } from './estado.js';
import { Brilhante, Palco, decimal, genero } from './palco.jsx';
import Uso from './Uso.jsx';
import { CartaoDeFuncoes, Etiquetas, JanelaDaFuncao } from './Funcoes.jsx';
import { CartaoEvo, LinhaEvolutiva } from '../../../src/pecas/Evolucao.jsx';
import { LinhaPokemon } from '../../../src/pecas/Linhas.jsx';
import { ListaDeGolpes } from '../../../src/pecas/ListaDeGolpes.jsx';
import { t } from '../../../src/i18n.js';
import { EscolhaGeracao, Tipo, Abas, Parte, Mudancas, Ref, link, soma, srcDe, BotaoVersus, raiz } from './pecas.jsx';

/** O estágio e os que vêm dele, só com os que já existiam na geração. */
const emG = (no, g) => ({ ...no, chave: no.e[0], f: no.f.filter(x => x.g <= g).map(x => emG(x, g)) });
function Evolucao({ evo, g, aqui }) {
  // Quem ganhou uma pré-evolução depois (Pichu) começa a linha mais adiante nas gerações antigas
  let raiz = evo;
  while (raiz.g > g && raiz.f.length) raiz = raiz.f.find(x => x.g <= g) || raiz.f[0];
  const no = emG(raiz, g);
  const cartao = ({ e: [url, nome, forma, sprite], n, t: tipos }, como) => (
    <CartaoEvo key={url} abre={{ href: link('pokemon', url) }} aqui={url === aqui} tipo={na(tipos, g)} src={spriteUrl(sprite)} num={n} nome={nome} forma={forma} como={como} />
  );
  return (
    <section class="dsec"><h2>{t('Evolução')}</h2>
      {no.f.length ? <><LinhaEvolutiva raizes={[no]} cartao={cartao} /><p class="hint">{t('Os métodos são os dos jogos mais recentes; em gerações antigas alguns eram outros.')}</p></> : <p class="hint">{g < 9 ? t('Não evolui nesta geração.') : t('Não evolui.')}</p>}
    </section>
  );
}

const TITULO_X = { mega: 'Mega Evolução', primal: 'Primal Reversion', gmax: 'Gigantamax' };
/** Mega, Primal ou outra forma do mesmo Pokémon: o card da lista, com o link para a página dela. */
const CartaoForma = ({ url, sprite, nome, tipos, bst }) => (
  <LinhaPokemon abre={{ href: link('pokemon', url) }} src={srcDe(sprite)} nome={nome} tipos={tipos} bst={bst} />
);
/** Mega e Primal que existem na geração, com o link para a página de cada uma, e o Gigantamax, que não tem página. */
function Transformacoes({ x, g }) {
  const aqui = x.filter(y => y.gs.includes(g));
  if (!aqui.length) {
    if (!x.length) return null;
    const gs = [...new Set(x.flatMap(y => y.gs))].sort((a, b) => a - b);
    return <section class="dsec"><h2>{t(TITULO_X[x[0].k])}</h2><p class="hint">{t('Não existe na geração {g}. Veja na geração {gs}.', { g, gs: gs.join(', ').replace(/, (\d)$/, ` ${t('ou')} $1`) })}</p></section>;
  }
  return (
    <section class="dsec dex-x"><h2>{t(TITULO_X[aqui[0].k])}</h2>
      {aqui.map(y => (y.url ? (
        <CartaoForma key={y.nome} url={y.url} sprite={y.sp} nome={y.curto} tipos={y.tipos} bst={na(y.bst, g)} />
      ) : (
        <div class={`dex-xc t-${y.tipos[0]}`} key={y.nome}>
          <img data-sprite="1" src={spriteUrl(y.sp)} width="96" height="96" alt="" decoding="async" loading="lazy" crossorigin="anonymous" />
          <div><h3>{y.nome}</h3>
            <div class="types">{y.tipos.map(k => <Tipo key={k} t={k} />)}</div>
            {y.golpe ? <p>G-Max Move: <Ref r={y.golpe} tipo="golpes" /></p> : null}</div>
          <p class="hint">{t('Mesmos stats da forma normal. Como em todo Dynamax, os PS aumentam por 3 turnos.')}</p>
        </div>
      )))}
    </section>
  );
}

const linhasDe = (l, dic, g) => l.map(([rotulo, i]) => {
  const [url, nome, v] = dic[i], [tipo, cat, poder] = na(v, g) || v[0][1];
  return { rotulo: rotulo === '0' ? t('Evo.') : rotulo || '—', nome: <a href={link('golpes', url)}>{nome}</a>, tipo, cat, poder };
});
const pares = s => (s ? s.split(' ').map(x => { const [a, b] = x.split('.'); return b === undefined ? [null, parseInt(a, 36)] : [a, parseInt(b, 36)]; }) : []);
function Golpes({ golpes, dic, g }) {
  // Quem ficou de fora dos jogos da geração mostra a lista da última em que apareceu
  const de = Object.keys(golpes).map(Number).filter(x => x <= g).at(-1);
  const l = useMemo(() => (de ? golpes[de].map(pares) : null), [de]);
  if (!l) return <p class="hint">{t('Sem lista de golpes para esta forma.')}</p>;
  return (
    <>
      <p class="hint">{de === g ? t('Golpes da geração {g}.', { g }) : t('Sem lista na geração {g}. Estes são os golpes da geração {de}.', { g, de })}</p>
      <ListaDeGolpes titulo={t('Por nível')} linhas={linhasDe(l[0], dic, de)} aberta coluna={t('Nv.')} />
      <ListaDeGolpes titulo={t('Por TM e HM')} linhas={linhasDe(l[1], dic, de)} coluna="TM" />
      <ListaDeGolpes titulo={t('Por tutor')} linhas={linhasDe(l[2], dic, de)} />
      <ListaDeGolpes titulo={t('De ovo')} linhas={linhasDe(l[3], dic, de)} />
      <ListaDeGolpes titulo={t('Só antes de evoluir')} linhas={linhasDe(l[4], dic, de)} />
      {l.flat().some(([, i]) => !na(dic[i][2], de)) ? <p class="hint">{t('Alguns destes golpes só têm valores da geração 9 na nossa fonte, e são esses que aparecem.')}</p> : null}
    </>
  );
}

const ABAS = [['resumo', 'Resumo'], ['golpes', 'Golpes'], ['mudou', 'O que mudou'], ['uso', 'Competitivo']];

export default function Especie({ json }) {
  const d = useDados(json);
  const gs = GERACOES.map(x => x.g).filter(x => x >= d.g);
  const { g, pedida } = useGeracao(gs);
  const [aba, setAba] = useState('resumo');
  const [brilhante, setBrilhante] = useState(false);
  // A aba escolhida vai no endereço para o link abrir nela
  useEffect(() => { const h = location.hash.slice(1); if (ABAS.some(a => a[0] === h)) setAba(h); }, []);
  const mudar = k => { setAba(k); history.replaceState(history.state, '', k === 'resumo' ? location.pathname : `#${k}`); };
  const [tipos, stats, habs] = na(d.v, g), f = d.fem;
  // Sem estatística de uso nem time do Mundial na geração, a aba não aparece. Os Mundiais que temos são da geração 9.
  const uso = d.uso[g], times = g === 9 ? d.times : 0, temUso = !!(uso || times), abas = ABAS.filter(([k]) => k !== 'uso' || temUso).map(([k, nome]) => [k, t(nome)]), atual = abas.some(([k]) => k === aba) ? aba : 'resumo';
  const funcoes = d.funcoes[g], [funcao, setFuncao] = useState(null);
  /** O cartão está em outra aba: ele só existe na tela depois que ela abre. */
  const verFuncoes = () => { mudar('uso'); requestAnimationFrame(() => { const c = document.getElementById('funcoes'); c.focus({ preventScroll: true }); c.scrollIntoView({ block: 'center' }); }); };
  const formas = d.formas.filter(x => x.g <= g);
  return (<>
    <article class="win solta mon pdx-detail">
      <Palco d={d} tipos={tipos} brilhante={brilhante}>
        <Etiquetas f={funcoes} abrir={setFuncao} resto={verFuncoes} />
        <ul class="dex-fatos">
          {d.m ? <li>{decimal(d.m)} m · {decimal(d.kg)} kg</li> : null}
          {g > 1 ? <li>{genero(f)}</li> : null}
          <li title={t('Total dos stats base, maior que {n}% dos Pokémon', { n: na(d.pos, g)[6] })}>BST {soma(stats, g)}</li>
          <li>{t('Surgiu na geração {g}', { g: d.g })}</li>
          {d.lend ? <li>{t('Lendário ou mítico')}</li> : null}
        </ul>
        {d.fora.includes(g) ? <p class="hint">{t('Não está disponível na geração {g}. Os dados são os mais recentes que existem.', { g })}</p> : null}
      </Palco>
      <EscolhaGeracao g={g} pedida={pedida} gs={gs} oque={t('Este Pokémon')}>{g > 1 ? <Brilhante ligado={brilhante} tocar={() => setBrilhante(!brilhante)} /> : null}<BotaoVersus de={d.url} /></EscolhaGeracao>
      <Abas abas={abas} atual={atual} mudar={mudar} />
      <Parte k="resumo" atual={atual}>
        <div class="pdx-sum">
          <div class="pdx-l">
            <section class="dsec"><h2>{t('Habilidades')}</h2>
              {habs ? <dl class="facts-grid">{habs.map(([url, nome, tipo]) => <div key={tipo}><dt>{t(tipo)}</dt><dd><a href={link('habilidades', url)}><b>{nome}</b></a></dd></div>)}</dl>
                : <p class="hint">{t('Habilidades só existem a partir da geração 3.')}</p>}</section>
            <DanoRecebido dano={na(d.dano, g)} />
          </div>
          <div class="pdx-r">
            <StatsBase stats={stats} supera={na(d.pos, g)} total={soma(stats, g)} tipo={tipos[0]} comNivel={g >= 3} umEspecial={g === 1}
              compara={t('Supera: quantos % dos Pokémon e formas que existiam na geração têm esse stat menor.')} />
          </div>
        </div>
        <Evolucao evo={d.evo} g={g} aqui={d.url} />
        <Transformacoes x={d.x} g={g} />
        {formas.length ? <section class="dsec dex-x"><h2>{t('Outras formas')}</h2>{formas.map(x => <CartaoForma key={x.url} url={x.url} sprite={x.sp} nome={x.nome} tipos={na(x.tipos, g)} bst={na(x.bst, g)} />)}</section> : null}
      </Parte>
      <Parte k="golpes" atual={atual}><Golpes golpes={d.golpes} dic={d.dic} g={g} /></Parte>
      <Parte k="mudou" atual={atual}><Mudancas mudou={d.mudou} g={g} vazio={t('Tipos, stats e habilidades são os mesmos desde que ele surgiu.')} /></Parte>
      {temUso ? <Parte k="uso" atual={atual}>
        <CartaoDeFuncoes f={funcoes} />
        {times ? <section class="dsec"><h2>{t('No Mundial')}</h2><p class="hint">{t(times === 1 ? 'Aparece em 1 time da fase final, com golpes, item e habilidade.' : 'Aparece em {n} times da fase final, com golpes, item e habilidade.', { n: times })}</p><a class="btn btn-ghost btn-small dex-ver-times" href={`${raiz()}times/?pokemon=${d.url}`}>{t('Ver os times')}</a></section> : null}
        {uso ? <Uso usos={uso} /> : null}
      </Parte> : null}
    </article>
    <JanelaDaFuncao x={funcao} f={funcoes} nome={d.nome} fechar={() => setFuncao(null)} /></>
  );
}
