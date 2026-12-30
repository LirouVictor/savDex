// Página de uma Mega ou Primal: como transformar e o que muda em relação ao Pokémon.

import { useState } from 'preact/hooks';
import { na } from '../geracoes.js';
import { useDados, useGeracao } from './estado.js';
import { STAT_NOME } from '../../../src/ui/stats-barra.js';
import { DanoRecebido } from '../../../src/pecas/DanoRecebido.jsx';
import { Barras } from '../../../src/pecas/StatsBase.jsx';
import { t } from '../../../src/i18n.js';
import { BotaoVersus, EscolhaGeracao, link, soma } from './pecas.jsx';
import { CartaoDeFuncoes, Etiquetas, JanelaDaFuncao } from './Funcoes.jsx';
import { Brilhante, Palco, decimal } from './palco.jsx';

const Bloco = ({ titulo, r, tipo }) => <div><dt>{titulo}</dt><dd>{r[0] ? <a href={link(tipo, r[0])}><b>{r[1]}</b></a> : <b>{r[1]}</b>}</dd></div>;

export default function Mega({ json }) {
  const d = useDados(json);
  const { g, pedida } = useGeracao(d.gs);
  const [brilhante, setBrilhante] = useState(false);
  const [tipos, stats, hab] = na(d.v, g), base = na(d.base, g);
  const funcoes = d.funcoes[g], [funcao, setFuncao] = useState(null);
  return (<>
    <article class="win solta mon pdx-detail">
      <Palco d={d} tipos={tipos} brilhante={brilhante} mega>
        <Etiquetas f={funcoes} abrir={setFuncao} resto={() => document.getElementById('funcoes').scrollIntoView({ block: 'center' })} />
        <ul class="dex-fatos"><li>{decimal(d.m)} m · {decimal(d.kg)} kg</li><li>BST {soma(stats, g)}</li><li>{t('Surgiu na geração {g}', { g: d.g })}</li>{d.lend ? <li>{t('Lendário ou mítico')}</li> : null}</ul>
      </Palco>
      <EscolhaGeracao g={g} pedida={pedida} gs={d.gs} oque={d.nome}><Brilhante ligado={brilhante} tocar={() => setBrilhante(!brilhante)} /><BotaoVersus de={d.vs} /></EscolhaGeracao>
      <div class="pdx-sum">
        <div class="pdx-l">
          <section class="dsec"><h2>{t('Como transformar')}</h2>
            <dl class="facts-grid"><Bloco titulo="Pokémon" r={d.de} tipo="pokemon" />{d.item ? <Bloco titulo={t('Segurando')} r={d.item} tipo="itens" /> : null}{d.golpe ? <Bloco titulo={t('Precisa saber')} r={d.golpe} tipo="golpes" /> : null}</dl>
          </section>
          <section class="dsec"><h2>{t('Habilidade')}</h2>
            <dl class="facts-grid"><Bloco titulo={t('Única')} r={hab} tipo="habilidades" /></dl>
            {d.novo ? <p class="hint"><span class="badge">{t('provável')}</span> {t('Mega nova, ainda não liberada nas batalhas. Tipos e stats são iguais nas duas fontes que usamos; a habilidade está em uma só e pode mudar.')}</p> : null}
          </section>
          <DanoRecebido dano={na(d.dano, g)} />
        </div>
        <div class="pdx-r">
          <section class="dsec"><h2>{t('Stats base')}</h2>
            <Barras tipo={tipos[0]} lado={t('muda')} total={soma(stats, g)} linhas={stats.map((v, i) => {
              const mais = v - base[i];
              return [STAT_NOME[i], v, v, mais ? <b class={mais > 0 ? 'dex-sobe' : 'dex-cai'}>{mais > 0 ? '+' : '−'}{Math.abs(mais)}</b> : t('igual')];
            })} />
            <p class="hint">{t('A diferença é para {nome} sem transformar.', { nome: d.de[1] })}{g === 9 && d.g < 9 ? ` ${t('Valores da geração 7. Nem todo jogo da geração 9 tem Mega Evolução.')}` : ''}</p>
          </section>
        </div>
      </div>
      <CartaoDeFuncoes f={funcoes} />
      <section class="dsec"><h2>{t('Golpes')}</h2><p class="hint">{t('Os mesmos de {nome}.', { nome: d.de[1] })}</p><a class="btn btn-ghost btn-small dex-ver-times" href={`${link('pokemon', d.de[0])}#golpes`}>{t('Ver os golpes')}</a></section>
    </article>
    <JanelaDaFuncao x={funcao} f={funcoes} nome={d.nome} fechar={() => setFuncao(null)} /></>
  );
}
