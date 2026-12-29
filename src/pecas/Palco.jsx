// O topo da página de um Pokémon: o sprite grande na cor do tipo, com os vizinhos da lista dos lados.

import { getLang, nomeForma, t } from '../i18n.js';
import { Abre, Sinal, Sprite, Tipo } from './base.jsx';
import { numero } from './Linhas.jsx';

export const decimal = n => { const s = String(Math.round(n * 10) / 10); return getLang() === 'en' ? s : s.replace('.', ','); };

/** Machos e fêmeas. `f` = % de fêmeas; null = sem gênero. */
export const genero = f => (f === null ? t('Sem gênero') : f === 0 ? t('Só machos') : f === 100 ? t('Só fêmeas') : <><Sinal id="male" diz={t('macho')} /> {decimal(100 - f)}% · <Sinal id="female" diz={t('fêmea')} /> {decimal(f)}%</>);

/** `item` = { abre, src, rotulo, nome } ou null na ponta da lista. */
const Lado = ({ item, antes }) => (item ? (
  <Abre {...item.abre} class="dex-lado" aria-label={`${antes ? t('Anterior') : t('Próximo')}: ${item.nome}`}>
    <Sprite src={item.src} data-next={item['data-next']} data-fit="" width="52" height="46" />
    <span>{antes ? <><Sinal id="esq-p" /> {item.rotulo}</> : <>{item.rotulo} <Sinal id="dir-p" /></>}</span>
  </Abre>
) : <span />);

/** `titulo` = [elemento, id]: h1 na Dex geral, h2 na janela do save. `marca` = ao lado do nome; `reserva` = a imagem se `foto` não existir; `children` = os fatos embaixo dos tipos. */
export const Palco = ({ tipos, foto, reserva, alt, num, nome, marca, forma, mega, anterior, proximo, titulo: [H, id] = ['h1'], children }) => (
  <div class={`mon-hero dex-palco${tipos[0] ? ` t-${tipos[0]}` : ''}`}>
    <nav class="dex-roda" aria-label={t('Na lista')}>
      <Lado item={anterior} antes />
      <div class="dex-foto"><Sprite key={foto} src={foto} data-next={reserva} data-centro="" loading={undefined} width="192" height="192" alt={alt} /></div>
      <Lado item={proximo} />
    </nav>
    <div class="dex-nome">{num != null ? <span class="mon-sub">{numero(num)}</span> : null}<H id={id} class={`mon-name${mega ? ' mega' : ''}`}>{nome}{marca}</H></div>
    {forma ? <p class="dex-forma">{nomeForma(forma)}</p> : null}
    <div class="types">{tipos.map(k => <Tipo key={k} t={k} />)}</div>
    {children}
  </div>
);

export const Brilhante = ({ ligado, tocar }) => <button type="button" class="btn btn-ghost dex-brilho" aria-pressed={String(ligado)} onClick={tocar}><Sinal id="star" /> <span>{t('Brilhante')}</span></button>;
