import { useEffect, useMemo, useState } from 'preact/hooks';
import { spriteUrl } from '../../../src/ui/sprites.js';
import { DanoRecebido } from '../../../src/pecas/DanoRecebido.jsx';
import { StatsBase } from '../../../src/pecas/StatsBase.jsx';
import { GERACOES, na } from '../geracoes.js';
import { useDados, useGeracao } from './estado.js';
import { Brilhante, Palco, decimal, genero } from './palco.jsx';
import Uso from './Uso.jsx';
import { CartaoEvo, LinhaEvolutiva } from '../../../src/pecas/Evolucao.jsx';
import { LinhaPokemon } from '../../../src/pecas/Linhas.jsx';
import { ListaDeGolpes } from '../../../src/pecas/ListaDeGolpes.jsx';
import { EscolhaGeracao, Tipo, Abas, Parte, Mudancas, Ref, link, soma, srcDe, BotaoVersus, RAIZ } from './pecas.jsx';

/** O estágio e os que vêm dele, só com os que já existiam na geração. */
const emG = (no, g) => ({ ...no, chave: no.e[0], f: no.f.filter(x => x.g <= g).map(x => emG(x, g)) });
function Evolucao({ evo, g, aqui }) {
  // Quem ganhou uma pré-evolução depois (Pichu) começa a linha mais adiante nas gerações antigas
  let raiz = evo;
  while (raiz.g > g && raiz.f.length) raiz = raiz.f.find(x => x.g <= g) || raiz.f[0];
  const no = emG(raiz, g);
  const cartao = ({ e: [url, nome, forma, sprite], n, t }, como) => (
    <CartaoEvo key={url} abre={{ href: link('pokemon', url) }} aqui={url === aqui} tipo={na(t, g)} src={spriteUrl(sprite)} num={n} nome={nome} forma={forma} como={como} />
  );
  return (
    <section class="dsec"><h2>Evolução</h2>
      {no.f.length ? <><LinhaEvolutiva raizes={[no]} cartao={cartao} /><p class="hint">Os métodos são os dos jogos mais recentes; em gerações antigas alguns eram outros.</p></> : <p class="hint">Não evolui{g < 9 ? ' nesta geração' : ''}.</p>}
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
  const aqui = x.filter(t => t.gs.includes(g));
  if (!aqui.length) {
    if (!x.length) return null;
    const gs = [...new Set(x.flatMap(t => t.gs))].sort((a, b) => a - b);
    return <section class="dsec"><h2>{TITULO_X[x[0].k]}</h2><p class="hint">Não existe na geração {g}. Veja na geração {gs.join(', ').replace(/, (\d)$/, ' ou $1')}.</p></section>;
  }
  return (
    <section class="dsec dex-x"><h2>{TITULO_X[aqui[0].k]}</h2>
      {aqui.map(t => (t.url ? (
        <CartaoForma key={t.nome} url={t.url} sprite={t.sp} nome={t.curto} tipos={t.tipos} bst={na(t.bst, g)} />
      ) : (
        <div class={`dex-xc t-${t.tipos[0]}`} key={t.nome}>
          <img data-sprite="1" src={spriteUrl(t.sp)} width="96" height="96" alt="" decoding="async" loading="lazy" crossorigin="anonymous" />
          <div><h3>{t.nome}</h3>
            <div class="types">{t.tipos.map(k => <Tipo key={k} t={k} />)}</div>
            {t.golpe ? <p>G-Max Move: <Ref r={t.golpe} tipo="golpes" /></p> : null}</div>
          <p class="hint">Mesmos stats da forma normal. Como em todo Dynamax, os PS aumentam por 3 turnos.</p>
        </div>
      )))}
    </section>
  );
}

const linhasDe = (l, dic, g) => l.map(([rotulo, i]) => {
  const [url, nome, v] = dic[i], [tipo, cat, poder] = na(v, g) || v[0][1];
  return { rotulo: rotulo === '0' ? 'Evo.' : rotulo || '—', nome: <a href={link('golpes', url)}>{nome}</a>, tipo, cat, poder };
});
const pares = s => (s ? s.split(' ').map(x => { const [a, b] = x.split('.'); return b === undefined ? [null, parseInt(a, 36)] : [a, parseInt(b, 36)]; }) : []);
function Golpes({ golpes, dic, g }) {
  // Quem ficou de fora dos jogos da geração mostra a lista da última em que apareceu
  const de = Object.keys(golpes).map(Number).filter(x => x <= g).at(-1);
  const l = useMemo(() => (de ? golpes[de].map(pares) : null), [de]);
  if (!l) return <p class="hint">Sem lista de golpes para esta forma.</p>;
  return (
    <>
      <p class="hint">{de === g ? `Golpes da geração ${g}.` : `Sem lista na geração ${g}. Estes são os golpes da geração ${de}.`}</p>
      <ListaDeGolpes titulo="Por nível" linhas={linhasDe(l[0], dic, de)} aberta coluna="Nv." />
      <ListaDeGolpes titulo="Por TM e HM" linhas={linhasDe(l[1], dic, de)} coluna="TM" />
      <ListaDeGolpes titulo="Por tutor" linhas={linhasDe(l[2], dic, de)} />
      <ListaDeGolpes titulo="De ovo" linhas={linhasDe(l[3], dic, de)} />
      <ListaDeGolpes titulo="Só antes de evoluir" linhas={linhasDe(l[4], dic, de)} />
      {l.flat().some(([, i]) => !na(dic[i][2], de)) ? <p class="hint">Alguns destes golpes só têm valores da geração 9 na nossa fonte, e são esses que aparecem.</p> : null}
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
  const uso = d.uso[g], times = g === 9 ? d.times : 0, temUso = !!(uso || times), abas = ABAS.filter(([k]) => k !== 'uso' || temUso), atual = abas.some(([k]) => k === aba) ? aba : 'resumo';
  const formas = d.formas.filter(x => x.g <= g);
  return (<>
    <article class="win solta mon pdx-detail">
      <Palco d={d} tipos={tipos} brilhante={brilhante}>
        <ul class="dex-fatos">
          {d.m ? <li>{decimal(d.m)} m · {decimal(d.kg)} kg</li> : null}
          {g > 1 ? <li>{genero(f)}</li> : null}
          <li title={`Total dos stats base, maior que ${na(d.pos, g)[6]}% dos Pokémon`}>BST {soma(stats, g)}</li>
          <li>Surgiu na geração {d.g}</li>
          {d.lend ? <li>Lendário ou mítico</li> : null}
        </ul>
        {d.fora.includes(g) ? <p class="hint">Não está disponível na geração {g}. Os dados são os mais recentes que existem.</p> : null}
      </Palco>
      <EscolhaGeracao g={g} pedida={pedida} gs={gs} oque="Este Pokémon">{g > 1 ? <Brilhante ligado={brilhante} tocar={() => setBrilhante(!brilhante)} /> : null}<BotaoVersus de={d.url} /></EscolhaGeracao>
      <Abas abas={abas} atual={atual} mudar={mudar} />
      <Parte k="resumo" atual={atual}>
        <div class="pdx-sum">
          <div class="pdx-l">
            <section class="dsec"><h2>Habilidades</h2>
              {habs ? <dl class="facts-grid">{habs.map(([url, nome, tipo]) => <div key={tipo}><dt>{tipo}</dt><dd><a href={link('habilidades', url)}><b>{nome}</b></a></dd></div>)}</dl>
                : <p class="hint">Habilidades só existem a partir da geração 3.</p>}</section>
            <DanoRecebido dano={na(d.dano, g)} />
            <StatsBase stats={stats} supera={na(d.pos, g)} total={soma(stats, g)} tipo={tipos[0]} comNivel={g >= 3} umEspecial={g === 1}
              compara="Supera: quantos % dos Pokémon e formas que existiam na geração têm esse stat menor." />
          </div>
          <div class="pdx-r">
            <Evolucao evo={d.evo} g={g} aqui={d.url} />
          </div>
        </div>
        <Transformacoes x={d.x} g={g} />
        {formas.length ? <section class="dsec dex-x"><h2>Outras formas</h2>{formas.map(x => <CartaoForma key={x.url} url={x.url} sprite={x.sp} nome={x.nome} tipos={na(x.tipos, g)} bst={na(x.bst, g)} />)}</section> : null}
      </Parte>
      <Parte k="golpes" atual={atual}><Golpes golpes={d.golpes} dic={d.dic} g={g} /></Parte>
      <Parte k="mudou" atual={atual}><Mudancas mudou={d.mudou} g={g} vazio="Tipos, stats e habilidades são os mesmos desde que ele surgiu." /></Parte>
      {temUso ? <Parte k="uso" atual={atual}>
        {times ? <section class="dsec"><h2>No Mundial</h2><p class="hint">Aparece em {times} {times === 1 ? 'time' : 'times'} da fase final, com golpes, item e habilidade.</p><a class="btn btn-ghost btn-small dex-ver-times" href={`${RAIZ}times/?pokemon=${d.url}`}>Ver os times</a></section> : null}
        {uso ? <Uso usos={uso} /> : null}
      </Parte> : null}
    </article></>
  );
}
