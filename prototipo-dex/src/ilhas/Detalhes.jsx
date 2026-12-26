// Páginas de um golpe, de uma habilidade e de um item.

import { chave } from '../chave.js';
import { useJogo } from './estado.js';
import { EscolhaJogo, Tipo, Categoria, Icone, GruposDeEspecies, NoSeuSave, useMeus, nomeForma, link } from './pecas.jsx';

const Texto = ({ d, falta }) => <p class="dx-text">{d.texto || falta}{d.nota ? <small class="tip-note">{d.nota}</small> : null}</p>;

export function Golpe({ dados }) {
  const jogos = Object.keys(dados.jogos);
  const { jogo, pedido } = useJogo(jogos);
  const d = dados.jogos[jogo], ofc = /^gen/.test(jogo);
  const meus = useMeus(jogo, m => m.golpes.some(g => chave(g) === chave(dados.nome)));
  const n = new Set([...d.quem.nivel.map(x => x[0]), ...d.quem.tutor, ...d.quem.ovo]).size;
  return (
    <article class="win mon mv-detail">
      <EscolhaJogo jogo={jogo} pedido={pedido} jogos={jogos} oque="Este golpe" />
      <div class={`mon-hero dx-hero t-${d.tipo}`}>
        <h1>{dados.nome}</h1>
        <ul class="pdx-chips">{d.tipo ? <li><Tipo t={d.tipo} /></li> : null}{d.categoria != null ? <li><Categoria c={d.categoria} /></li> : null}{d.tm ? <li class="pdx-chip">{d.tm}</li> : null}</ul>
        <dl class="dx-stats"><div><dt>Poder</dt><dd>{d.poder || '—'}</dd></div><div><dt>Precisão</dt><dd>{d.precisao ? `${d.precisao}%` : '—'}</dd></div><div><dt>PP</dt><dd>{d.pp || '—'}</dd></div></dl>
        <Texto d={d} falta="Sem descrição para este golpe." />
      </div>
      <NoSeuSave meus={meus} vazio="Nenhum Pokémon do seu save sabe este golpe agora." />
      <section class="dsec dex-quem"><h2>Quem aprende <span class="learn-count">{n}</span> {ofc ? <span class="badge" title="Golpes por nível dos jogos mais recentes; TM e tutor não entram">provável</span> : null}</h2>
        <GruposDeEspecies jogo={jogo} amostra={dados.amostra} vazio="Nenhuma espécie aprende este golpe pelos dados do savDex."
          grupos={[['Por nível', d.quem.nivel], [d.tm ? `Por ${d.tm}` : 'Por tutor', d.quem.tutor], ['De ovo', d.quem.ovo]]} /></section>
    </article>
  );
}

export function Habilidade({ dados }) {
  const jogos = Object.keys(dados.jogos);
  const { jogo, pedido } = useJogo(jogos);
  const d = dados.jogos[jogo];
  const meus = useMeus(jogo, m => chave(m.habilidade) === chave(dados.nome));
  return (
    <article class="win mon mv-detail">
      <EscolhaJogo jogo={jogo} pedido={pedido} jogos={jogos} oque="Esta habilidade" />
      <div class="mon-hero"><h1>{dados.nome}</h1><Texto d={d} falta="Sem descrição para esta habilidade." /></div>
      <NoSeuSave meus={meus} vazio="Nenhum Pokémon do seu save tem esta habilidade." />
      <section class="dsec dex-quem"><h2>Quem tem <span class="learn-count">{d.quem.comum.length + d.quem.oculta.length}</span> {d.provavel ? <span class="badge" title="Habilidades dos jogos mais recentes; podem ser diferentes neste jogo">provável</span> : null}</h2>
        <GruposDeEspecies jogo={jogo} amostra={dados.amostra} vazio="" grupos={[['Habilidade comum', d.quem.comum], ['Habilidade oculta', d.quem.oculta]]} /></section>
    </article>
  );
}

const Mon = ({ e }) => <a class="sp-chip" href={link('pokemon', e[0])}><Icone sprite={e[3]} icone={e[4]} /><span><b>{e[1]}</b>{e[2] ? <small>{nomeForma(e[2])}</small> : null}</span></a>;

export function Item({ dados }) {
  const jogos = Object.keys(dados.jogos);
  const { jogo, pedido } = useJogo(jogos);
  const d = dados.jogos[jogo], ofc = /^gen/.test(jogo);
  const meus = useMeus(jogo, m => { const k = chave(m.item); return k === chave(dados.nome) || (/^(TM|HM)\d/.test(dados.nome) && k.startsWith(chave(dados.nome))); });
  return (
    <article class="win mon mv-detail">
      <EscolhaJogo jogo={jogo} pedido={pedido} jogos={jogos} oque="Este item" />
      <div class="mon-hero"><h1>{dados.nome}</h1>
        <p class="dx-text">{d.ensina ? <>Ensina <a href={link('golpes', d.ensina[0])}>{d.ensina[1]}</a>.</> : 'O savDex ainda não tem a descrição dos itens nem onde achar cada um.'}</p></div>
      {meus && meus.length ? <NoSeuSave meus={meus} /> : null}
      <section class="dsec"><h2>Evoluções com este item {d.evolui.length ? <span class="learn-count">{d.evolui.length}</span> : null}</h2>
        {d.evolui.length ? <ul class="dex-evos">{d.evolui.map(([a, b, como], i) => <li key={i}><Mon e={a} /><span class="evo-arrow" aria-hidden="true" /><Mon e={b} />{como === dados.nome ? null : <small>{como}</small>}</li>)}</ul>
          : <p class="hint">{ofc ? 'O savDex só tem evoluções por item do Quetzal, do Unbound e do SoulGold.' : 'Nenhuma evolução deste jogo usa este item.'}</p>}</section>
    </article>
  );
}
