import { useEffect, useState } from 'preact/hooks';
import { calcStats } from '../../../src/parser/stats.js';
import { spriteUrl, SPRITE_BASE, SILHOUETTE } from '../../../src/ui/sprites.js';
import { useJogo } from './estado.js';
import { EscolhaJogo, Tipo, Abas, Parte, NoSeuSave, useMeus, nomeForma, link, CATEGORIA } from './pecas.jsx';

const ORDEM = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'], ROTULO = ['HP', 'Atk', 'Def', 'SpA', 'SpD', 'Spe'];
const tudo = v => Object.fromEntries(ORDEM.map(k => [k, v]));

function Stats({ d }) {
  const [nivel, setNivel] = useState(100);
  return (
    <section class="dsec">
      <h2>Stats base</h2>
      <div class="pdx-lv" role="group" aria-label="Nível da faixa">
        {[100, 50].map(n => <button key={n} type="button" class="btn btn-ghost btn-small" aria-pressed={String(n === nivel)} onClick={() => setNivel(n)}>Nv. {n}</button>)}
      </div>
      <table class="stats pdx-stats"><tbody>
        {ORDEM.map((k, i) => {
          const v = d.stats[i];
          const min = calcStats(d.stats, tudo(0), tudo(0), nivel, { plus: null, minus: k })[k], max = calcStats(d.stats, tudo(31), tudo(252), nivel, { plus: k, minus: null })[k];
          return (
            <tr key={k}><th scope="row">{ROTULO[i]}</th><td class="num">{v}</td>
              <td><div class="bar"><i style={`width:${Math.round(Math.min(1, v / 255) * 100)}%;--h:${Math.round(Math.min(1, v / 150) * 120)}`} /></div>
                <small class="pdx-rk">{min}–{max} · maior que {d.faixa[i]}% das espécies</small></td></tr>
          );
        })}
      </tbody></table>
      <p class="hint">A faixa vai do pior caso (IV 0, sem EVs, natureza contra) ao melhor (IV 31, 252 EVs, natureza a favor).</p>
    </section>
  );
}

const vezes = x => (x === 0.5 ? '½×' : x === 0.25 ? '¼×' : `${x}×`);
function Dano({ dano }) {
  const [hab, setHab] = useState('');
  const opcoes = Object.keys(dano), atual = opcoes.includes(hab) ? hab : '';
  return (
    <section class="dsec">
      <h2>Dano recebido</h2>
      {opcoes.length > 1 ? <div class="mu-abs" role="group" aria-label="Habilidade">{opcoes.map(o => <button key={o} type="button" class="btn btn-ghost btn-small" aria-pressed={String(o === atual)} onClick={() => setHab(o)}>{o || 'Só os tipos'}</button>)}</div> : null}
      {dano[atual].map(([x, tipos]) => (
        <div class="mu-row" key={x}><span class={`mu-x ${x > 1 ? 'weak' : x > 0 ? 'resist' : 'immune'}`}>{vezes(x)}</span><span class="mu-types">{tipos.map(t => <Tipo key={t} t={t} />)}</span></div>
      ))}
    </section>
  );
}

function ListaDeGolpes({ titulo, linhas, dica, dic, aberta, coluna }) {
  if (!linhas.length) return null;
  const c = coluna ? '' : ' lm-nolv';
  return (
    <details class="dsec learn fold" open={aberta}>
      <summary><span>{titulo}</span><span class="learn-count">{linhas.length}</span></summary>
      {dica ? <p class="hint">{dica}</p> : null}
      <ul class={`learn-list${coluna === 'TM' ? ' dex-tm' : ''}`}>
        <li class={`lm lm-head${c}`} aria-hidden="true">{coluna ? <span>{coluna}</span> : null}<span>Golpe</span><span>Tipo</span><span>Cat.</span><span>Poder</span></li>
        {linhas.map(([rotulo, i], n) => {
          const [url, nome, tipo, cat, poder] = dic[i];
          return (
            <li class={`lm${c}`} key={n}>
              {coluna ? <span class="lm-lv">{rotulo === 0 ? 'Evo.' : rotulo}</span> : null}
              <span class="lm-main"><b>{url ? <a href={link('golpes', url)}>{nome}</a> : nome}</b></span>
              <span class="lm-type">{tipo ? <Tipo t={tipo} /> : null}</span>
              {cat == null ? <span /> : <span class={`lm-cat cat-${cat}`} title={CATEGORIA[cat]}><i aria-hidden="true" /><span class="sr">{CATEGORIA[cat]}</span></span>}
              <span class="lm-pow">{poder || '—'}</span>
            </li>
          );
        })}
      </ul>
    </details>
  );
}

/**
 * Página de uma espécie. `evolucao` e `onde` são HTML pronto da geração (chegam como filhos, uma vez só no arquivo); a
 * evolução traz um bloco por jogo, e o CSS mostra o do jogo escolhido (`data-jogo`).
 */
export default function Especie({ dados, formas, evolucao, onde, lugares }) {
  const { jogo, pedido } = useJogo(Object.keys(dados.jogos));
  const [aba, setAba] = useState('resumo');
  const [brilhante, setBrilhante] = useState(false);
  const d = dados.jogos[jogo], ds = /^gen[45]$/.test(jogo);
  const meus = useMeus(jogo, m => m.id === d.id && (!ds || m.forma === d.forma));
  const abas = [['resumo', 'Resumo'], onde && ['onde', 'Onde encontrar', jogo === 'quetzal' ? lugares || null : null], ['golpes', 'Golpes']].filter(Boolean);
  // A aba escolhida vai no endereço para o link abrir nela
  useEffect(() => { const h = location.hash.slice(1); if (abas.some(a => a[0] === h)) setAba(h); }, []);
  const mudar = k => { setAba(k); history.replaceState(history.state, '', k === 'resumo' ? location.pathname : `#${k}`); };
  const g = d.golpes, f = d.femeas;
  const pct = n => String(Math.round(n * 10) / 10).replace('.', ',');
  const src = !d.sprite ? SILHOUETTE : brilhante ? `${SPRITE_BASE}/shiny/${d.sprite}.png` : spriteUrl(d.sprite);
  return (
    <article class="win mon pdx-detail" data-jogo={jogo}>
      <EscolhaJogo jogo={jogo} pedido={pedido} jogos={Object.keys(dados.jogos)} oque="Este Pokémon" />
      <div class={`mon-hero t-${d.tipos[0]}`}>
        <div class="mon-head">
          <div class="portrait"><img data-sprite="1" src={src} width="96" height="96" alt={`${dados.nome}${brilhante ? ' brilhante' : ''}`} decoding="async" crossorigin="anonymous" />
            {d.sprite ? <button type="button" class="pdx-shiny" aria-pressed={String(brilhante)} onClick={() => setBrilhante(!brilhante)}>✦ brilhante</button> : null}</div>
          <div>
            <h1 class="mon-name">{dados.nome}{dados.forma ? <span class="form"> ({nomeForma(dados.forma)})</span> : null}</h1>
            {dados.nat != null ? <div class="mon-sub">#{String(dados.nat).padStart(4, '0')}</div> : null}
            <div class="types">{d.tipos.map(t => <Tipo key={t} t={t} />)}</div>
            <ul class="pdx-chips">
              {meus && meus.length ? <li class="pdx-chip on">✓ Você tem {meus.length}</li> : null}
              <li class="pdx-chip">{dados.geracao ? `Geração ${dados.geracao}` : 'Própria do jogo'}</li>
              {f === undefined ? null : <li class="pdx-chip">{f === null ? 'Sem gênero' : f === 0 ? 'Só machos' : f === 100 ? 'Só fêmeas' : `♂ ${pct(100 - f)}% · ♀ ${pct(f)}%`}</li>}
              {dados.lendario ? <li class="pdx-chip">Lendário ou mítico</li> : null}
              <li class="pdx-chip">BST {d.bst}</li>
            </ul>
          </div>
        </div>
      </div>
      <Abas abas={abas} atual={aba} mudar={mudar} />
      <Parte k="resumo" atual={aba}>
        <div class="pdx-sum">
          <div class="pdx-l">
            <section class="dsec"><h2>Habilidades {d.habilidadesProvaveis ? <span class="badge" title="Dos jogos mais recentes; podem ser diferentes neste jogo">provável</span> : null}</h2>
              <dl class="facts-grid">{d.habilidades.map(([url, nome, tipo]) => <div key={tipo}><dt>{tipo}</dt><dd><a href={link('habilidades', url)}><b>{nome}</b></a></dd></div>)}</dl></section>
            <Stats d={d} />
          </div>
          <div class="pdx-r">
            <div class="evo-slot">{evolucao}</div>
            <Dano dano={d.dano} />
            <NoSeuSave meus={meus} vazio="Você ainda não tem este Pokémon." />
          </div>
        </div>
        {formas.length ? <section class="dsec"><h2>Outras formas</h2><p class="dex-formas">{formas.map(([url, nome]) => <a key={url} class="pdx-chip" href={link('pokemon', url)}>{nome}</a>)}</p></section> : null}
      </Parte>
      {onde ? <Parte k="onde" atual={aba}>{jogo === 'quetzal' ? null : <p class="hint">Os lugares abaixo são do Quetzal, o único jogo com esse dado por enquanto.</p>}{onde}</Parte> : null}
      <Parte k="golpes" atual={aba}>
        {g.nivel.length || g.tm.length || g.tutor.length || g.ovo.length ? null : <p class="hint">Sem lista de golpes para esta espécie neste jogo.</p>}
        <ListaDeGolpes titulo="Por nível" linhas={g.nivel} dic={dados.golpes} aberta coluna="Nv." dica={g.fonte ? `Provável: golpes como em ${g.fonte}; neste jogo pode ser diferente. TM e tutor não entram.` : ''} />
        <ListaDeGolpes titulo="Por TM e HM" linhas={g.tm} dic={dados.golpes} coluna="TM" />
        <ListaDeGolpes titulo="Por tutor" linhas={g.tutor.map(i => [null, i])} dic={dados.golpes} dica={jogo === 'quetzal' ? 'No jogo: menu do Pokémon, NOVO MOV., TUTOR. Vale a qualquer momento.' : ''} />
        <ListaDeGolpes titulo="De ovo" linhas={g.ovo.map(i => [null, i])} dic={dados.golpes} />
      </Parte>
    </article>
  );
}
