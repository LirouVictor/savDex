import { useEffect, useMemo, useState } from 'preact/hooks';
import { calcStats } from '../../../src/parser/stats.js';
import { spriteUrl } from '../../../src/ui/sprites.js';
import { GERACOES, na } from '../geracoes.js';
import { useDados, useGeracao } from './estado.js';
import { Brilhante, Dano, Palco, decimal } from './palco.jsx';
import Uso from './Uso.jsx';
import { EscolhaGeracao, Icone, Tipo, Abas, Parte, Mudancas, Ref, link, soma, BotaoVersus, CATEGORIA, RAIZ } from './pecas.jsx';

const ORDEM = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'], ROTULO = ['HP', 'Atk', 'Def', 'SpA', 'SpD', 'Spe'];
const tudo = v => Object.fromEntries(ORDEM.map(k => [k, v]));

function Stats({ stats, g, pos }) {
  const [nivel, setNivel] = useState(100);
  const faixa = g >= 3; // antes da geração 3 a conta era outra (DVs e Stat Exp.)
  return (
    <section class="dsec">
      <h2>Stats base</h2>
      {faixa ? <div class="pdx-lv" role="group" aria-label="Nível da faixa">
        {[100, 50].map(n => <button key={n} type="button" class="btn btn-ghost btn-small" aria-pressed={String(n === nivel)} onClick={() => setNivel(n)}>Nv. {n}</button>)}
      </div> : null}
      <table class="stats pdx-stats"><tbody>
        {ORDEM.map((k, i) => {
          if (g === 1 && k === 'spd') return null;
          const v = stats[i];
          const min = faixa && calcStats(stats, tudo(0), tudo(0), nivel, { plus: null, minus: k })[k], max = faixa && calcStats(stats, tudo(31), tudo(252), nivel, { plus: k, minus: null })[k];
          return (
            <tr key={k}><th scope="row">{g === 1 && k === 'spa' ? 'Special' : ROTULO[i]}</th><td class="num">{v}</td>
              <td><div class="bar"><i style={`width:${Math.round(Math.min(1, v / 255) * 100)}%;--h:${Math.round(Math.min(1, v / 150) * 120)}`} /></div>
                <small class="pdx-rk">{faixa ? `${min}–${max} · ` : ''}maior que {pos[i]}%</small></td></tr>
          );
        })}
      </tbody></table>
      <p class="hint">A porcentagem compara com os Pokémon e formas que existiam na geração. {faixa ? 'A faixa vai do pior caso (IV 0, sem EVs, natureza contra) ao melhor (IV 31, 252 EVs, natureza a favor).' : g === 1 ? 'Na geração 1, Sp. Atk e Sp. Def eram um stat só, o Special.' : ''}</p>
    </section>
  );
}

// Mesmo desenho da linha evolutiva do save (src/ui/evo-linha.js)
const Como = ({ children }) => <p class="evo-como"><i aria-hidden="true" /><span>{children}</span></p>;
function No({ no, g, aqui, como }) {
  const [url, nome, forma, sprite] = no.e;
  return (
    <a class={`evo-node t-${na(no.t, g)}${url === aqui ? ' here' : ''}`} href={link('pokemon', url)} aria-current={url === aqui ? 'page' : undefined}>
      <span class="evo-in">
        <span class="evo-t"><small class="evo-no">#{String(no.n).padStart(4, '0')}</small><b>{nome}</b>{forma ? <small>{forma}</small> : null}{como ? <small>{como}</small> : null}</span>
        <span class="evo-f"><img data-sprite="1" src={spriteUrl(sprite)} alt="" width="76" height="76" decoding="async" loading="lazy" crossorigin="anonymous" /></span>
      </span>
    </a>
  );
}
const filhosEm = (no, g) => no.f.filter(x => x.g <= g);
/** O ramo se divide de novo? Então ocupa a fileira inteira. */
const divide = (no, g) => { const f = filhosEm(no, g); return f.length > 1 || f.some(x => divide(x, g)); };
function Linha({ no, g, aqui, como }) {
  const partes = [<No key={no.e[0]} no={no} g={g} aqui={aqui} como={como} />];
  let f = filhosEm(no, g);
  while (f.length === 1) {
    const [x] = f;
    partes.push(<Como key={`como-${x.e[0]}`}>{x.como}</Como>, <No key={x.e[0]} no={x} g={g} aqui={aqui} />);
    f = filhosEm(x, g);
  }
  return <>
    <div class="evo-linha">{partes}</div>
    {f.length ? <><Como>{f.length} evoluções</Como>
      <div class="evo-ramos">{f.map(x => <div class={`evo-ramo${divide(x, g) ? ' largo' : ''}`} key={x.e[0]}><Linha no={x} g={g} aqui={aqui} como={x.como} /></div>)}</div></> : null}
  </>;
}
function Evolucao({ evo, g, aqui }) {
  // Quem ganhou uma pré-evolução depois (Pichu) começa a linha mais adiante nas gerações antigas
  let raiz = evo;
  while (raiz.g > g && raiz.f.length) raiz = raiz.f.find(x => x.g <= g) || raiz.f[0];
  const tem = raiz.f.some(x => x.g <= g);
  return (
    <section class="dsec"><h2>Evolução</h2>
      {tem ? <><div class="evo"><Linha no={raiz} g={g} aqui={aqui} /></div><p class="hint">Os métodos são os dos jogos mais recentes; em gerações antigas alguns eram outros.</p></> : <p class="hint">Não evolui{g < 9 ? ' nesta geração' : ''}.</p>}
    </section>
  );
}

const TITULO_X = { mega: 'Mega Evolução', primal: 'Primal Reversion', gmax: 'Gigantamax' };
/** Mega, Primal ou outra forma do mesmo Pokémon: o card da lista, com o link para a página dela. */
const CartaoForma = ({ url, sprite, nome, tipos, bst }) => (
  <a class={`result pdx-row t-${tipos[0]}`} href={link('pokemon', url)}>
    <Icone sprite={sprite} ajustar />
    <span class="r-main"><b>{nome}</b><span class="r-sub pdx-sub">{tipos.map(k => <Tipo key={k} t={k} />)}</span></span>
    <span class="pdx-bst" title="Total dos stats base">{bst}<small>BST</small></span>
  </a>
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

function ListaDeGolpes({ titulo, linhas, dic, g, aberta, coluna }) {
  if (!linhas.length) return null;
  const c = coluna ? '' : ' lm-nolv';
  return (
    <details class="dsec learn fold" open={aberta}>
      <summary><span>{titulo}</span><span class="learn-count">{linhas.length}</span></summary>
      <ul class={`learn-list${coluna === 'TM' ? ' dex-tm' : ''}`}>
        <li class={`lm lm-head${c}`} aria-hidden="true">{coluna ? <span>{coluna}</span> : null}<span>Golpe</span><span>Tipo</span><span>Cat.</span><span>Poder</span></li>
        {linhas.map(([rotulo, i], n) => {
          const [url, nome, v] = dic[i];
          const [tipo, cat, poder] = na(v, g) || v[0][1];
          return (
            <li class={`lm${c}`} key={n}>
              {coluna ? <span class="lm-lv">{rotulo === '0' ? 'Evo.' : rotulo || '—'}</span> : null}
              <span class="lm-main"><b><a href={link('golpes', url)}>{nome}</a></b></span>
              <span class="lm-type"><Tipo t={tipo} /></span>
              <span class={`lm-cat cat-${cat}`} title={CATEGORIA[cat]}><i aria-hidden="true" /><span class="sr">{CATEGORIA[cat]}</span></span>
              <span class="lm-pow">{poder > 1 ? poder : '—'}</span>
            </li>
          );
        })}
      </ul>
    </details>
  );
}
const pares = s => (s ? s.split(' ').map(x => { const [a, b] = x.split('.'); return b === undefined ? [null, parseInt(a, 36)] : [a, parseInt(b, 36)]; }) : []);
function Golpes({ golpes, dic, g }) {
  // Quem ficou de fora dos jogos da geração mostra a lista da última em que apareceu
  const de = Object.keys(golpes).map(Number).filter(x => x <= g).at(-1);
  const l = useMemo(() => (de ? golpes[de].map(pares) : null), [de]);
  if (!l) return <p class="hint">Sem lista de golpes para esta forma.</p>;
  return (
    <>
      <p class="hint">{de === g ? `Golpes da geração ${g}.` : `Sem lista na geração ${g}. Estes são os golpes da geração ${de}.`}</p>
      <ListaDeGolpes titulo="Por nível" linhas={l[0]} dic={dic} g={de} aberta coluna="Nv." />
      <ListaDeGolpes titulo="Por TM e HM" linhas={l[1]} dic={dic} g={de} coluna="TM" />
      <ListaDeGolpes titulo="Por tutor" linhas={l[2]} dic={dic} g={de} />
      <ListaDeGolpes titulo="De ovo" linhas={l[3]} dic={dic} g={de} />
      <ListaDeGolpes titulo="Só antes de evoluir" linhas={l[4]} dic={dic} g={de} />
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
          {g > 1 ? <li>{f === null ? 'Sem gênero' : f === 0 ? 'Só machos' : f === 100 ? 'Só fêmeas' : `♂ ${decimal(100 - f)}% · ♀ ${decimal(f)}%`}</li> : null}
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
            <Stats stats={stats} g={g} pos={na(d.pos, g)} />
          </div>
          <div class="pdx-r">
            <Evolucao evo={d.evo} g={g} aqui={d.url} />
            <Dano dano={na(d.dano, g)} />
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
