// As conquistas: o que cada uma pede e quanto o save já tem. Uma lista só para todos os jogos, por decisão do autor:
// meta nova precisa ser alcançável em todos eles, jogando sozinho, sem troca nem evento.

import { num, t } from '../i18n.js';
import speciesData from '../data/species.json';
import { NATURES } from '../parser/natures.js';
import { tiposDoJogo } from '../pecas/tipos.js';

/** Lendários e míticos pela Dex Nacional, em faixas: as mesmas espécies de `legendary`, em species.json (o teste confere). */
const FAIXAS = [[144, 146], [150, 151], [243, 245], [249, 251], [377, 386], [480, 494], [638, 649], [716, 721], [772, 773], [785, 792],
  [800, 802], [807, 809], [888, 898], [905, 905], [1001, 1004], [1007, 1008], [1014, 1017], [1024, 1025]];
export const lendario = n => FAIXAS.some(([a, b]) => n >= a && n <= b);

/**
 * Quantas espécies, e quantas delas lendárias ou míticas, dá para ter em cada jogo sem troca nem evento. As metas são partes
 * disto, e não da Pokédex inteira: no Ruby, a Pokédex tem 386, mas só dá para chegar a 192.
 * Quetzal: encontros e evoluções da ROM (o teste refaz a conta). Oficiais: encontros da PokeAPI numa versão só, a que tem
 * menos do par; como contam escolhas que excluem outra (o inicial, o fóssil), o número real é um pouco menor.
 * Unbound e SoulGold não estão aqui: os encontros deles não foram lidos, e vale a Pokédex do jogo.
 */
export const DA_PARA_TER = {
  quetzal: [1010, 93], rs: [192, 9], emerald: [237, 13], frlg: [206, 11],
  dp: [379, 11], pt: [400, 16], hgss: [415, 13], bw: [313, 8], b2w2: [383, 15],
};
const PARTES = [10, 25, 50, 75];
const parte = (total, p) => Math.ceil(total * p / 100);
const NOMES = new Set(speciesData.legendary);
const chave = sp => String(sp.name || '').toLowerCase().replace(/[^a-z0-9]/g, '');

const soma = o => Object.values(o).reduce((a, b) => a + b, 0);
// 508, e não 510: o PC do Quetzal só guarda EVs de 4 em 4
const treinado = m => !!m.evs && soma(m.evs) >= 508;
const cheio = m => m.level === 100;
const pronto = m => cheio(m) && treinado(m) && !!m.item && m.moves.length === 4;

const pokemon = n => t('{n} Pokémon', { n: num(n) });
const de = (n, total) => t('{n} de {total}', { n: num(n), total: num(total) });

/** Sem os encontros do jogo lidos, o total é o da Pokédex dele, e a tela avisa. */
const explica = (s, frase) => (s.conferido ? frase : t('As metas são partes da Pokédex deste jogo. É provável que dê para ter todos, mas isso ainda não foi conferido.'));

/**
 * Por grupo, cada um com a sua cor (`--g`, a medalha) e o segundo tom do ícone (`--a`).
 * `metas` = os troféus; `pede(n)` = a frase da meta; `conta(n)` = quanto já tem; `partes` = a porcentagem de cada meta, quando ela
 * vem do total do jogo; `le(s)` = número, ou `{ tem, quem, falta }`
 * com os Pokémon que contam ou o que falta; null = o jogo não deixa ler, e a conquista não aparece.
 */
export const GRUPOS = [
  { id: 'colecao', nome: () => t('Coleção'), cor: '#2f6fb5', tom: '#ffd166', lista: [
    { id: 'dex', nome: () => t('Pokédex'), metas: s => PARTES.map(p => parte(s.especies, p)), partes: () => PARTES,
      pede: (n, p) => t('Capture {p}% da Pokédex', { p }), conta: (n, _, s) => de(n, Math.max(n, s.especies)),
      diz: s => explica(s, t('Dá para ter cerca de {n} espécies neste jogo sem troca nem evento, e as metas são partes desse total.', { n: num(s.especies) })), le: s => (s.dex && s.especies ? s.dex.n : null) },
    { id: 'tip', nome: () => t('Tipos'), metas: s => [s.tipos.length], pede: () => t('Tenha um Pokémon de cada tipo'), conta: de,
      diz: () => t('Contam os Pokémon da equipe e do PC.'),
      le: s => { const tem = new Set(s.mons.flatMap(m => m.species.types)), falta = s.tipos.filter(x => !tem.has(x)); return { tem: s.tipos.length - falta.length, falta }; } },
    { id: 'nat', nome: () => t('Naturezas'), metas: [25], pede: () => t('Tenha Pokémon das 25 naturezas'), conta: de,
      diz: () => t('Contam os Pokémon da equipe e do PC.'), le: s => { const tem = new Set(s.mons.map(m => m.nature && m.nature.name).filter(Boolean)); return { tem: tem.size, falta: NATURES.filter(x => !tem.has(x)) }; } },
    { id: 'bol', nome: () => t('Poké Balls'), metas: [5], pede: n => t('Tenha Pokémon em {n} tipos de Poké Ball', { n }), conta: n => t(n === 1 ? '{n} tipo' : '{n} tipos', { n }),
      diz: () => t('Contam os Pokémon da equipe e do PC.'), le: s => new Set(s.mons.map(m => m.ball && m.ball.id).filter(Boolean)).size },
  ] },
  { id: 'treino', nome: () => t('Treino'), cor: '#b4483a', tom: '#ffc08f', lista: [
    { id: 'niv', nome: () => t('Nível 100'), metas: [1, 6, 15, 30], pede: n => t(n === 1 ? 'Leve um Pokémon ao nível 100' : 'Leve {n} Pokémon ao nível 100', { n }), conta: pokemon, quem: cheio },
    { id: 'ev', nome: () => t('EVs cheios'), metas: [1, 6, 15], pede: n => t(n === 1 ? 'Complete os EVs de um Pokémon' : 'Complete os EVs de {n} Pokémon', { n }), conta: pokemon,
      diz: () => t('Conta quem tem 508 EVs ou mais.'), quem: treinado },
    { id: 'iv', nome: () => t('IV máximo'), metas: [1, 10, 30], pede: n => t(n === 1 ? 'Tenha um Pokémon com algum IV 31' : 'Tenha {n} Pokémon com algum IV 31', { n }), conta: pokemon,
      quem: m => !!m.ivs && Object.values(m.ivs).includes(31) },
    { id: 'equ', nome: () => t('Equipe campeã'), metas: [6], pede: () => t('Equipe no nível 100, com EVs, item e 4 golpes'), conta: de,
      diz: () => t('Conta cada um da equipe no nível 100, com 508 EVs ou mais, um item e os 4 golpes.'), quem: m => m.location === 'party' && pronto(m) },
  ] },
  { id: 'jornada', nome: () => t('Jornada'), cor: '#3b7a4b', tom: '#ffe08a', lista: [
    { id: 'ins', nome: () => t('Insígnias'), metas: s => [1, s.totalDeInsignias / 2, s.totalDeInsignias], pede: n => t(n === 1 ? 'Ganhe uma insígnia' : 'Ganhe {n} insígnias', { n }), conta: n => t(n === 1 ? '{n} insígnia' : '{n} insígnias', { n }),
      diz: s => (s.quetzal ? t('No Quetzal, vale a região com mais insígnias.') : ''), le: s => s.insignias },
    { id: 'tem', nome: () => t('Horas de jogo'), metas: [10, 50, 100, 200], pede: n => t('Jogue {n} horas', { n }), conta: n => t(n === 1 ? '{n} hora' : '{n} horas', { n: num(n) }), le: s => s.horas },
    { id: 'din', nome: () => t('Dinheiro'), metas: [100000, 500000, 999999], pede: n => t('Junte ₽ {n}', { n: num(n) }), conta: n => `₽ ${num(n)}`, le: s => s.dinheiro },
    { id: 'ami', nome: () => t('Amizade'), metas: [1, 6], pede: n => t(n === 1 ? 'Leve um Pokémon à amizade máxima' : 'Leve {n} Pokémon à amizade máxima', { n }), conta: pokemon,
      diz: s => (s.quetzal ? t('No Quetzal, só a equipe conta: o PC não guarda a amizade.') : ''), quem: m => m.friendship === 255 },
  ] },
  { id: 'raridade', nome: () => t('Raridade'), cor: '#6a4fa8', tom: '#8fe3ea', lista: [
    { id: 'shi', nome: () => t('Brilhantes'), metas: [1, 5, 10], pede: n => t(n === 1 ? 'Tenha um Pokémon brilhante' : 'Tenha {n} Pokémon brilhantes', { n }), conta: pokemon, quem: m => !!m.shiny },
    { id: 'len', nome: () => t('Lendários'), metas: s => [1, ...PARTES.slice(1).map(p => parte(s.lendarios, p))], partes: () => [null, ...PARTES.slice(1)],
      pede: (n, p) => (p ? t('Capture {p}% dos lendários e míticos', { p }) : t('Capture um lendário ou mítico')), conta: (n, _, s) => de(n, Math.max(n, s.lendarios)),
      diz: s => explica(s, t('Dá para ter cerca de {n} lendários e míticos neste jogo sem troca nem evento, e as metas são partes desse total.', { n: num(s.lendarios) })),
      le: s => { if (!s.lendarios) return null; const quem = s.mons.filter(m => NOMES.has(chave(m.species))); return { quem, tem: Math.max(new Set(quem.map(m => chave(m.species))).size, s.dex ? s.dex.lista.filter(lendario).length : 0) }; } },
  ] },
];

/** O que as conquistas olham no save. */
function resumir(d, T) {
  const s = d.summary || {}, regioes = d.campaigns || [];
  // No Quetzal, o resumo traz só a campanha da região atual: aqui valem as três
  const lista = s.dex ? [...new Set([...s.dex.caught, ...regioes.flatMap(r => r.caught)])] : [];
  const jogo = d.game && DA_PARA_TER[d.game.id], doJogo = s.dex ? s.dex.list || Array.from({ length: s.dex.total }, (_, i) => i + 1) : [];
  return {
    conferido: !!jogo, especies: jogo ? jogo[0] : doJogo.length, lendarios: jogo ? jogo[1] : doJogo.filter(lendario).length,
    totalDeInsignias: (s.badges && s.badges.total) || 8,
    mons: [...d.party, ...d.pc.boxes.flatMap(b => b.slots)].filter(m => !m.egg), tipos: tiposDoJogo(T), quetzal: !!T.quetzal,
    dex: s.dex ? { lista, n: Math.max(lista.length, s.dex.owned) } : null,
    insignias: s.badges ? Math.max(s.badges.count, ...regioes.map(r => r.badges)) : null,
    horas: s.playTime ? s.playTime.h : null, dinheiro: s.money ? s.money.value : null,
  };
}

/**
 * @param {object} d save lido (describe)
 * @param {{ T: object, antes?: Record<string, number> }} o `antes` = troféus já ganhos neste aparelho: não se perdem
 */
export function conquistas(d, { T, antes = {} }) {
  const s = resumir(d, T);
  const grupos = GRUPOS.map(g => ({
    id: g.id, nome: g.nome(), lista: g.lista.map(c => {
      const quem = c.quem ? s.mons.filter(c.quem) : null, lido = quem ? { tem: quem.length, quem } : c.le(s);
      if (lido == null) return null;
      const { tem, quem: mons = null, falta = null } = typeof lido === 'number' ? { tem: lido } : lido;
      const metas = typeof c.metas === 'function' ? c.metas(s) : c.metas, partes = c.partes ? c.partes() : null;
      const ganhas = Math.min(metas.length, Math.max(metas.filter(m => tem >= m).length, antes[c.id] || 0));
      const meta = metas[ganhas] ?? null; // a próxima; null = completa
      return {
        id: c.id, cor: g.cor, tom: g.tom, nome: c.nome(), tem, metas, ganhas, meta, quem: mons, falta,
        partes, pede: c.pede(meta ?? metas.at(-1), partes && partes[Math.min(ganhas, metas.length - 1)]), conta: c.conta(tem, metas.at(-1), s), diz: c.diz ? c.diz(s) : quem ? t('Contam os Pokémon da equipe e do PC.') : '',
        // Quem gastou o dinheiro ou soltou o Pokémon tem o troféu e um número menor que o dele
        guardado: ganhas > 0 && tem < metas[ganhas - 1],
      };
    }).filter(Boolean),
  }));
  const todas = grupos.flatMap(g => g.lista);
  return { grupos, todas, ganhas: todas.reduce((a, c) => a + c.ganhas, 0), total: todas.reduce((a, c) => a + c.metas.length, 0) };
}

/** As que estão mais perto do próximo troféu. */
export const maisPerto = (todas, n = 3) => todas.filter(c => c.meta != null).sort((a, b) => b.tem / b.meta - a.tem / a.meta).slice(0, n);
