// A linha evolutiva e os golpes que um Pokémon aprende, no detalhe da espécie e no do Pokémon do save. Quetzal, Unbound e
// SoulGold usam as tabelas da ROM (src/ui/evo-rom.js e *-learn.json); os demais, os dados dos jogos oficiais
// (src/data/dex.json), marcados como "provável". Pacote carregado ao abrir o primeiro detalhe.

import { t, getLang } from '../i18n.js';
import { moveInfo } from '../parser/describe.js';
import { DicaGolpe, Info } from '../pecas/Dica.jsx';
import { CartaoEvo, LinhaEvolutiva } from '../pecas/Evolucao.jsx';
import { ListaDeGolpes } from '../pecas/ListaDeGolpes.jsx';
import { dexIds } from '../ui/dex.js';
import { romEvolution } from '../ui/evo-rom.js';
import { SILHOUETTE, spriteUrl } from '../ui/sprites.js';

export * from '../ui/dex.js';

const Provavel = () => <span class="badge" title={t('Dos jogos oficiais mais recentes; o jogo do save pode ser diferente')}>{t('provável')}</span>;

/**
 * A linha como árvore. @param {Array<[number, number, ...any]>} chain nós [id, id de quem evolui, …]
 * @returns {Array<{ chave: number, n: Array, como: string, f: Array }>} as raízes, cada uma com os que evoluem dela
 */
export function evoArvore(chain, como = () => '') {
  const raizes = chain.filter(n => !n[1] || !chain.some(o => o[0] === n[1]));
  const no = (n, acima) => ({
    chave: n[0], n, como: como(n), f: chain.filter(c => c[1] === n[0] && !raizes.includes(c) && !acima.has(c[0])).map(c => no(c, new Set([...acima, c[0]]))),
  });
  return raizes.map(r => no(r, new Set([r[0]])));
}

/** O que a linha precisa saber, seja da ROM ou dos jogos oficiais; null = espécie sem dados. */
function dadosDaLinha(m, dex, T) {
  const rom = m.speciesId ? romEvolution(m.speciesId, T) : null;
  if (rom) {
    return {
      ...rom, como: n => n[2], hint: <Info titulo={t('Evolução')} texto={rom.hint} />,
      mon: ([id, , , ids]) => {
        const sp = rom.species(id);
        return { ids: [id, ...ids.filter(x => x !== id)], aqui: ids.includes(m.speciesId), nome: sp.form ? `${sp.name} (${sp.form})` : sp.name, tipo: sp.types[0], sprite: sp.spriteId };
      },
    };
  }
  const { pid, sid } = dexIds(m, dex);
  if (!pid) return null;
  const ingles = getLang() === 'en';
  return {
    chain: dex.chains[dex.speciesChain[sid]], none: t('Não evolui (nos jogos oficiais).'), hint: <Provavel />, como: ([, , pt, en]) => (ingles ? en : pt),
    mon: ([id]) => { const row = T.species[id]; return { ids: [id], aqui: id === sid, nome: (id <= 905 && row && row[0]) || dex.names[id] || `#${id}`, tipo: row && T.types[row[1]], sprite: id }; },
  };
}

/** @param {{ m: object, dex: object, T: object, abrir?: (ids: number[]) => (() => void)|null }} p `abrir` = o toque num estágio, pelos números dele no jogo */
export function Evolucao({ m, dex, T, abrir }) {
  const d = dadosDaLinha(m, dex, T);
  if (!d) return null;
  if (!d.chain) return <section class="dsec"><h3>{t('Evolução')}</h3><p class="hint">{d.none}</p></section>;
  const cartao = (no, como) => {
    const { ids, aqui, nome, tipo, sprite } = d.mon(no.n), toque = !aqui && abrir ? abrir(ids) : null;
    return <CartaoEvo key={no.chave} abre={toque && { onClick: toque }} aqui={aqui} tipo={tipo} src={sprite ? spriteUrl(sprite) : SILHOUETTE} nome={nome} como={como} />;
  };
  return <section class="dsec"><h3>{t('Evolução')} {d.hint}</h3><LinhaEvolutiva raizes={evoArvore(d.chain, d.como)} cartao={cartao} /></section>;
}

/** O que a linha de um golpe mostra; `abrir` (id) = tocar abre o golpe na Dex, em vez da descrição. */
function linhaDo(mv, T, conhece, abrir) {
  const info = typeof mv === 'number' ? moveInfo(mv, T) : null;
  const nome = info ? info.name : String(mv);
  return {
    nome: !info ? nome : abrir ? <button type="button" class="tip-btn" onClick={() => abrir(mv)}>{nome}</button> : <DicaGolpe id={mv} nome={nome} />,
    texto: nome, tipo: info && info.type, cat: info ? info.category : null, poder: info ? info.power : 0, tem: conhece.has(mv),
  };
}
/** Golpes sem nível (TM, tutor, ovo), em ordem alfabética. */
const semNivel = (ids, T, conhece, abrir, sub = () => '') => (ids || []).filter(id => moveInfo(id, T)?.name)
  .map(id => ({ ...linhaDo(id, T, conhece, abrir), sub: sub(id) })).sort((a, b) => a.texto.localeCompare(b.texto));

/**
 * As listas de golpes que o Pokémon aprende: por nível, por TM e tutor e de ovo.
 * @param {{ m: object, dex: object, T: object, abrir?: (id: number) => void, aberta?: boolean, vazio?: string }} p `aberta` = a primeira já aberta
 */
export function GolpesQueAprende({ m, dex, T, abrir, aberta, vazio }) {
  const pid = dex.rom ? m.speciesId : dexIds(m, dex).pid, dados = pid ? dex.learn[pid] : null;
  if (!dados) return vazio ? <p class="hint">{vazio}</p> : null;
  const conhece = new Set(m.moves.map(x => x.id));
  const [versao, ...pares] = dados, nivel = [];
  let dividiu = false;
  for (let i = 0; i < pares.length; i += 2) {
    const lv = pares[i], futuro = !!m.level && lv > m.level;
    // Divisória no nível atual: acima dela, o que o Pokémon ainda vai aprender
    const antes = futuro && !dividiu && i ? t('Nível atual: {n}', { n: m.level }) : '';
    dividiu ||= futuro;
    nivel.push({ ...linhaDo(pares[i + 1], T, conhece, abrir), rotulo: lv === 0 ? t('Evo.') : lv, futuro, antes });
  }
  // SoulGold: os TMs/HMs são itens que o jogador precisa conseguir, e os de tutor ficam à parte. Quetzal: o tutor é um
  // menu do próprio Pokémon
  const ensina = (dex.tutor && dex.tutor[m.speciesId]) || [], item = dex.teach === 'item';
  const tm = item ? ensina.filter(id => dex.tm[id]) : [], tutor = item ? ensina.filter(id => !dex.tm[id]) : ensina;
  return <>
    <ListaDeGolpes titulo={t('Golpes por nível')} selo={dex.rom ? null : <Provavel />} coluna={t('Nv.')} linhas={nivel} aberta={aberta}
      dica={`${t('Golpes como em {game}. ✓ = já conhece. Evo. = aprende ao evoluir.', { game: dex.versions[versao] || t('jogo oficial') })} ${abrir ? t('Toque num golpe para ver o detalhe dele.') : ''}`} />
    <ListaDeGolpes titulo={t('Golpes por TM/HM')} dica={t('Com o TM ou HM do jogo (é preciso conseguir o item). ✓ = já conhece.')} linhas={semNivel(tm, T, conhece, abrir, id => dex.tm[id])} />
    <ListaDeGolpes titulo={t('Golpes por tutor')} linhas={semNivel(tutor, T, conhece, abrir)}
      dica={item ? t('Ensinados por tutores do jogo; o app não sabe onde eles ficam. ✓ = já conhece.') : t('No jogo: menu do Pokémon → NOVO MOV. → TUTOR (qualquer um, a qualquer momento). ✓ = já conhece.')} />
    <ListaDeGolpes titulo={t('Golpes de ovo')} linhas={semNivel(dex.egg && dex.egg[m.speciesId], T, conhece, abrir)}
      dica={item ? t('Passados ao filhote no cruzamento (lista da ROM). ✓ = já conhece.') : t('Passados ao filhote no cruzamento (lista da ROM; o jogo não os ensina pelo menu NOVO MOV.). ✓ = já conhece.')} />
  </>;
}
