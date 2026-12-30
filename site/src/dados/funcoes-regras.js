// A função de cada Pokémon no time (sweeper, wall, pivô…), tirada das estatísticas do Smogon: quantos usam cada golpe,
// item e habilidade, e os EVs mais comuns. Quem não está nas estatísticas da geração fica sem função, em vez de um chute.
// As tabelas dão a parte de cada opção em separado, e não os sets inteiros. Só roda na geração das páginas.

import g3 from '../../../src/data/smogon/gen3ou.json';
import g4 from '../../../src/data/smogon/gen4ou.json';
import g5 from '../../../src/data/smogon/gen5ou.json';
import g8 from '../../../src/data/smogon/gen8nationaldex.json';
import g9 from '../../../src/data/smogon/gen9nationaldex.json';
import g9u from '../../../src/data/smogon/gen9nationaldexubers.json';
import g9v from '../../../src/data/smogon/gen9championsvgc2026regmc.json';
import { smogonIndex } from '../../../src/builder/smogon.js';
import { evText, parseSpread } from '../../../src/builder/spread.js';
import { t } from '../../../src/i18n.js';

// O individual vem primeiro, porque o guia fala dele; as duplas só valem para quem não aparece nele
const TABELAS = { 3: [g3], 4: [g4], 5: [g5], 8: [g8], 9: [g9, g9u, g9v] };
export const COM_FUNCAO = Object.keys(TABELAS).map(Number);
const INDICE = Object.fromEntries(COM_FUNCAO.map(g => [g, TABELAS[g].map(x => smogonIndex([x]))]));

/** Metade dos sets ou mais: função principal. De um quarto à metade: "às vezes". */
export const PRINCIPAL = .5, AS_VEZES = .25;

const ANTES = 'Age antes, mesmo contra quem é mais rápido.', SO_SE_ATACAR = 'Age antes, mas só se o adversário for atacar.';
const ATACA_E_TROCA = 'Ataca e troca no mesmo turno.', DORME = 'Faz o adversário dormir.', FORCA_TROCA = 'Força a troca e desfaz os aumentos de stats.', CAI_E_CURA = 'Ele cai, e o próximo a entrar recupera tudo.';
const MEIO_HP = 'Recupera boa parte do HP.', MAIS_SPEED = '+2 de Speed.', ATRAI = 'Atrai os golpes para poupar o aliado, em duplas.', CURA_STATUS = 'Cura o status do time todo.';
/** O que cada opção faz pela função: id do Showdown → frase. */
export const PRIORIDADE = {
  bulletpunch: ANTES, machpunch: ANTES, aquajet: ANTES, iceshard: ANTES, shadowsneak: ANTES, quickattack: ANTES, extremespeed: ANTES, vacuumwave: ANTES, accelerock: ANTES, watershuriken: ANTES, jetpunch: ANTES,
  suckerpunch: SO_SE_ATACAR, thunderclap: SO_SE_ATACAR, firstimpression: 'Age antes, mas só no turno em que ele entra.', grassyglide: 'Age antes enquanto houver Grassy Terrain.',
};
// Fortes demais para Technician, que só vale até 60 de poder
const FORTES = new Set(['extremespeed', 'suckerpunch', 'thunderclap', 'firstimpression', 'grassyglide']);
export const PREPARO = {
  swordsdance: '+2 de Attack.', nastyplot: '+2 de Sp. Atk.', dragondance: '+1 de Attack e de Speed.', quiverdance: '+1 de Sp. Atk, Sp. Def e Speed.', shellsmash: '+2 de Attack, Sp. Atk e Speed, mas baixa as defesas.',
  tailglow: 'Sobe muito o Sp. Atk.', geomancy: '+2 de Sp. Atk, Sp. Def e Speed, depois de um turno carregando.', bellydrum: 'Attack no máximo, em troca de metade do HP.', shiftgear: '+1 de Attack e +2 de Speed.',
  agility: MAIS_SPEED, rockpolish: MAIS_SPEED, autotomize: MAIS_SPEED, clangoroussoul: '+1 em todos os stats, em troca de 1/3 do HP.', noretreat: '+1 em todos os stats, mas não pode mais sair.',
  victorydance: '+1 de Attack, Defense e Speed.', filletaway: '+2 de Attack, Sp. Atk e Speed, em troca de metade do HP.', tidyup: '+1 de Attack e de Speed.', torchsong: 'Causa dano e sobe o Sp. Atk.',
};
/** Quem defende também usa estes: só contam com EVs de ataque. */
export const PREPARO_LENTO = { calmmind: '+1 de Sp. Atk e Sp. Def.', bulkup: '+1 de Attack e Defense.', curse: '+1 de Attack e Defense, mas perde Speed.', coil: '+1 de Attack, Defense e precisão.', growth: 'Sobe o ataque.' };
export const FORCA = { choiceband: 'Attack 1,5×, mas só usa um golpe até sair.', choicespecs: 'Sp. Atk 1,5×, mas só usa um golpe até sair.', thickclub: 'Dobra o Attack.', lightball: 'Dobra o poder de ataque.' };
export const FORCA_HAB = { hugepower: 'Dobra o Attack.', purepower: 'Dobra o Attack.' };
export const CURA = {
  recover: MEIO_HP, roost: MEIO_HP, softboiled: MEIO_HP, slackoff: MEIO_HP, milkdrink: MEIO_HP, moonlight: MEIO_HP, morningsun: MEIO_HP, synthesis: MEIO_HP, shoreup: MEIO_HP, healorder: MEIO_HP, wish: MEIO_HP,
  strengthsap: 'Recupera HP e baixa o Attack do adversário.', rest: 'Recupera tudo, mas dorme.', painsplit: 'Divide o HP com o adversário.',
};
export const CURA_HAB = { regenerator: 'Recupera 1/3 do HP ao sair.', poisonheal: 'Recupera HP todo turno envenenado.' };
export const POE = {
  stealthrock: 'Fere quem entra, e mais ainda quem é fraco contra Rock.', spikes: 'Fere quem entra pisando no chão.', toxicspikes: 'Envenena quem entra pisando no chão.', stickyweb: 'Baixa a Speed de quem entra pisando no chão.',
  ceaselessedge: 'Causa dano e põe Spikes.', stoneaxe: 'Causa dano e põe Stealth Rock.',
};
export const TIRA = { rapidspin: 'Limpa o seu lado, mas não funciona contra Ghost.', defog: 'Limpa os dois lados do campo.', mortalspin: 'Limpa o seu lado e envenena.', courtchange: 'Passa as armadilhas para o outro lado.', tidyup: 'Limpa o campo e ainda sobe Attack e Speed.' };
export const PIVO = { uturn: ATACA_E_TROCA, voltswitch: ATACA_E_TROCA, flipturn: ATACA_E_TROCA, partingshot: 'Baixa os ataques do adversário e troca.', teleport: 'Troca depois de o adversário agir.', chillyreception: 'Põe neve e troca.' };
export const SUPORTE = {
  wish: 'Cura quem estiver em campo no fim do próximo turno.', healbell: CURA_STATUS, aromatherapy: CURA_STATUS, healingwish: CAI_E_CURA, lunardance: CAI_E_CURA,
  willowisp: 'Queima: os golpes físicos do adversário causam metade do dano.', thunderwave: 'Paralisa: o adversário fica mais lento.', stunspore: 'Paralisa: o adversário fica mais lento.', glare: 'Paralisa: o adversário fica mais lento.', nuzzle: 'Causa dano e paralisa.',
  spore: DORME, sleeppowder: DORME, hypnosis: DORME, lovelykiss: DORME, yawn: 'O adversário dorme no turno seguinte, se não sair.',
  taunt: 'Impede golpes de status.', encore: 'Prende o adversário ao último golpe que ele usou.', haze: 'Desfaz os aumentos de stats de todos.', whirlwind: FORCA_TROCA, roar: FORCA_TROCA, memento: 'Ele cai, mas corta os ataques do adversário.',
  reflect: 'Corta o dano físico no seu lado.', lightscreen: 'Corta o dano especial no seu lado.', auroraveil: 'Corta o dano físico e o especial no seu lado.',
  tailwind: 'Dobra a Speed do seu lado por alguns turnos.', trickroom: 'Por 5 turnos, o mais lento age primeiro.', followme: ATRAI, ragepowder: ATRAI, helpinghand: 'Fortalece o golpe do aliado, em duplas.', wideguard: 'Protege a dupla de golpes em área.',
};
const SCARF = 'Speed 1,5×, mas só usa um golpe até sair.', COLETE = 'Sp. Def 1,5×, mas só usa golpes que causam dano.', ORBE = 'Dano 1,3×, com liberdade para trocar de golpe.';
const TECNICO = 'Golpes de até 60 de poder ficam 1,5× mais fortes.', RAPIDO = 'Já é mais rápido que quase todos.', EV_ATAQUE = 'Os EVs vão para o HP e para o ataque.', EV_DEFESA = 'Os EVs vão para aguentar golpes.';
/** Todas as frases, para o teste das traduções. */
export const NOTAS = [...new Set([PRIORIDADE, PREPARO, PREPARO_LENTO, FORCA, FORCA_HAB, CURA, CURA_HAB, POE, TIRA, PIVO, SUPORTE].flatMap(Object.values).concat(SCARF, COLETE, ORBE, TECNICO, RAPIDO, EV_ATAQUE, EV_DEFESA))];

const RAPIDA = 110, MUITO = 160;
const maior = (...l) => Math.max(0, ...l.map(x => x.p));
/** Os golpes (ou itens, ou habilidades) da lista que ele usa, do mais usado para o menos. `tipo` = a página de cada um. */
const usados = (m, notas, tipo) => [...(m || [])].filter(([id, p]) => notas[id] && p >= AS_VEZES).sort((a, b) => b[1] - a[1]).map(([id, p]) => ({ tipo, id, p, nota: notas[id] }));

/**
 * As funções de um Pokémon numa geração, da mais certa para a menos.
 * @param {{ golpes: Map, itens: Map, habs: Map, spreads: Map }} u a parte dos sets que leva cada opção
 * @param {{ g: number, speed: number, pontos?: boolean }} de `pontos` = os EVs vão de 0 a 32
 * @returns {Array<{ id: string, p: number, principal: boolean, motivos: Array<{ tipo: string|null, id: string, p: number|null, nota: string, texto?: string }> }>}
 */
export function acharFuncoes({ golpes, itens, habs, spreads }, { g, speed, pontos }) {
  const evs = [...(spreads || [])].map(([k, p]) => { const y = parseSpread(k), e = y && (pontos ? Object.fromEntries(Object.entries(y.evs).map(([s, v]) => [s, v * 8])) : y.evs); return e && { p, e, texto: evText(y.evs) }; }).filter(Boolean);
  const total = evs.reduce((n, x) => n + x.p, 0);
  // A tabela só guarda os EVs mais comuns, então a parte é entre os que ela tem
  const parte = teste => { const l = evs.filter(x => teste(x.e)); return { p: total ? l.reduce((n, x) => n + x.p, 0) / total : 0, texto: l[0]?.texto, e: l[0]?.e }; };
  const ataca = e => Math.max(e.atk, e.spa) >= MUITO;
  const tank = parte(e => e.hp >= MUITO && ataca(e)), firme = parte(e => !ataca(e) && ((e.hp >= MUITO && e.def + e.spd >= 80) || e.def + e.spd >= 400)), veloz = parte(e => ataca(e) && e.spe >= MUITO), ofensivo = parte(ataca);
  const item = (id, nota) => { const p = itens?.get(id) || 0; return p >= AS_VEZES ? [{ tipo: 'itens', id, p, nota }] : []; };
  const out = [], por = (id, motivos, p = maior(...motivos)) => { if (motivos.length && p >= AS_VEZES) out.push({ id, p, principal: p >= PRINCIPAL, motivos }); };

  const prioridade = usados(golpes, PRIORIDADE, 'golpes').filter(x => x.id !== 'grassyglide' || habs?.get('grassysurge') >= PRINCIPAL);
  if (prioridade.some(x => !FORTES.has(x.id)) && habs?.get('technician') >= PRINCIPAL) prioridade.push({ tipo: 'habilidades', id: 'technician', p: habs.get('technician'), nota: TECNICO });
  const naturalmente = speed >= RAPIDA && veloz.p >= PRINCIPAL ? [{ tipo: null, id: 'speed', p: null, texto: `${speed} Speed`, nota: RAPIDO }] : [];
  por('revenge-killer', [...prioridade, ...item('choicescarf', SCARF), ...naturalmente], Math.max(maior(...prioridade.filter(x => x.tipo === 'golpes'), ...item('choicescarf', SCARF)), naturalmente.length ? PRINCIPAL : 0));

  const preparo = [...usados(golpes, PREPARO, 'golpes'), ...(ofensivo.p >= PRINCIPAL ? usados(golpes, PREPARO_LENTO, 'golpes') : [])].sort((a, b) => b.p - a.p);
  por('sweeper', preparo);
  por('wallbreaker', [...usados(itens, FORCA, 'itens'), ...usados(habs, FORCA_HAB, 'habilidades'), ...(maior(...preparo) < PRINCIPAL ? item('lifeorb', ORBE) : [])].sort((a, b) => b.p - a.p));

  const colete = item('assaultvest', COLETE);
  por('tank', [...(tank.p >= AS_VEZES ? [{ tipo: null, id: 'evs', p: null, texto: tank.texto, nota: EV_ATAQUE }] : []), ...colete], Math.max(tank.p, maior(...colete)));
  const cura = [...usados(golpes, CURA, 'golpes'), ...usados(habs, CURA_HAB, 'habilidades')].sort((a, b) => b.p - a.p);
  if (firme.p >= AS_VEZES && cura.length) por('wall', [{ tipo: null, id: firme.e.def >= firme.e.spd ? 'evs-def' : 'evs-spd', p: null, texto: firme.texto, nota: EV_DEFESA }, ...cura], Math.min(firme.p, maior(...cura)));

  por('poe-armadilhas', usados(golpes, POE, 'golpes'));
  // Até a geração 5, Defog só limpa o lado do adversário
  por('tira-armadilhas', usados(golpes, TIRA, 'golpes').filter(x => x.id !== 'defog' || g >= 6));
  por('pivo', usados(golpes, PIVO, 'golpes').filter(x => x.id !== 'teleport' || g >= 8));
  por('suporte', usados(golpes, SUPORTE, 'golpes'));
  return out.sort((a, b) => b.p - a.p);
}

/** O que a primeira tabela que conhece o Pokémon diz dele, ou null. */
export function lerUso(id, g, speed) {
  const i = (INDICE[g] || []).findIndex(x => x.usage(id));
  if (i < 0) return null;
  const x = INDICE[g][i], u = x.usage(id), pontos = TABELAS[g][i] === g9v;
  return { uso: u.rate, mes: u.month, formato: pontos ? t('Oficial de duplas') : u.format, l: acharFuncoes({ golpes: x.moves(id), itens: x.items(id), habs: x.abilities(id), spreads: x.spreads(id) }, { g, speed, pontos }) };
}
/** Os Pokémon da tabela principal da geração, pelo id do Showdown. */
export const idsDaTabela = g => TABELAS[g][0].ids;
