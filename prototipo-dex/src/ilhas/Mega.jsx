// Página de uma Mega ou Primal: como transformar e o que muda em relação ao Pokémon.

import { useState } from 'preact/hooks';
import { na } from '../geracoes.js';
import { useDados, useGeracao } from './estado.js';
import { BotaoVersus, EscolhaGeracao, link, soma } from './pecas.jsx';
import { Brilhante, Dano, Palco, decimal } from './palco.jsx';

const ROTULO = ['HP', 'Atk', 'Def', 'SpA', 'SpD', 'Spe'];
const Bloco = ({ titulo, r, tipo }) => <div><dt>{titulo}</dt><dd>{r[0] ? <a href={link(tipo, r[0])}><b>{r[1]}</b></a> : <b>{r[1]}</b>}</dd></div>;

export default function Mega({ json }) {
  const d = useDados(json);
  const { g, pedida } = useGeracao(d.gs);
  const [brilhante, setBrilhante] = useState(false);
  const [tipos, stats, hab] = na(d.v, g), base = na(d.base, g);
  return (
    <article class="win solta mon pdx-detail">
      <Palco d={d} tipos={tipos} brilhante={brilhante} mega>
        <ul class="dex-fatos"><li>{decimal(d.m)} m · {decimal(d.kg)} kg</li><li>BST {soma(stats, g)}</li><li>Surgiu na geração {d.g}</li>{d.lend ? <li>Lendário ou mítico</li> : null}</ul>
      </Palco>
      <EscolhaGeracao g={g} pedida={pedida} gs={d.gs} oque={d.nome}><Brilhante ligado={brilhante} tocar={() => setBrilhante(!brilhante)} /><BotaoVersus de={d.vs} /></EscolhaGeracao>
      <div class="pdx-sum">
        <div class="pdx-l">
          <section class="dsec"><h2>Como transformar</h2>
            <dl class="facts-grid"><Bloco titulo="Pokémon" r={d.de} tipo="pokemon" />{d.item ? <Bloco titulo="Segurando" r={d.item} tipo="itens" /> : null}{d.golpe ? <Bloco titulo="Precisa saber" r={d.golpe} tipo="golpes" /> : null}</dl>
          </section>
          <section class="dsec"><h2>Habilidade</h2>
            <dl class="facts-grid"><Bloco titulo="Única" r={hab} tipo="habilidades" /></dl>
            {d.novo ? <p class="hint"><span class="badge">provável</span> Mega nova, ainda não liberada nas batalhas. Tipos e stats são iguais nas duas fontes que usamos; a habilidade está em uma só e pode mudar.</p> : null}
          </section>
          <section class="dsec"><h2>Stats base</h2>
            <table class="stats pdx-stats"><tbody>{stats.map((v, i) => {
              const mais = v - base[i];
              return <tr key={i}><th scope="row">{ROTULO[i]}</th><td class="num">{v}</td>
                <td><div class="bar"><i style={`width:${Math.round(Math.min(1, v / 255) * 100)}%;--h:${Math.round(Math.min(1, v / 150) * 120)}`} /></div>
                  <small class="pdx-rk">{mais ? <b class={mais > 0 ? 'dex-sobe' : 'dex-cai'}>{mais > 0 ? '+' : '−'}{Math.abs(mais)}</b> : 'igual'}</small></td></tr>;
            })}</tbody></table>
            <p class="hint">A diferença é para {d.de[1]} sem transformar.{g === 9 && d.g < 9 ? ' Valores da geração 7. Nem todo jogo da geração 9 tem Mega Evolução.' : ''}</p>
          </section>
        </div>
        <div class="pdx-r">
          <Dano dano={na(d.dano, g)} />
          <section class="dsec"><h2>Golpes</h2><p class="hint">Os mesmos de {d.de[1]}.</p><a class="btn btn-ghost btn-small dex-ver-times" href={`${link('pokemon', d.de[0])}#golpes`}>Ver os golpes</a></section>
        </div>
      </div>
    </article>
  );
}
