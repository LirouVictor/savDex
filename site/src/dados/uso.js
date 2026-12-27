// Uso no competitivo: as estatísticas do Smogon que o app já usa (src/data/smogon/), por geração. Só roda na geração das
// páginas. O formato National Dex aceita Pokémon e itens de fora dos jogos da geração: a tela diz o nome do formato.

import g3 from '../../../src/data/smogon/gen3ou.json';
import g4 from '../../../src/data/smogon/gen4ou.json';
import g5 from '../../../src/data/smogon/gen5ou.json';
import g8 from '../../../src/data/smogon/gen8nationaldex.json';
import g9 from '../../../src/data/smogon/gen9nationaldex.json';
import g9v from '../../../src/data/smogon/gen9championsvgc2026regmc.json';
import g9u from '../../../src/data/smogon/gen9nationaldexubers.json';
import { endereco } from '../chave.js';
import { t } from '../../../src/i18n.js';
import { smogonIndex, toId } from '../../../src/builder/smogon.js';
import { parseSpread, evText } from '../../../src/builder/spread.js';

const id = s => toId(String(s).normalize('NFD'));
// Por geração, do que aparece primeiro ao último: [nome no botão, tabelas (vale a primeira que conhece o Pokémon), nome por extenso]
const FORMATOS = {
  3: [['OU', [g3]]], 4: [['OU', [g4]]], 5: [['OU', [g5]]], 8: [['National Dex', [g8]]],
  9: [['Oficial de duplas', [g9v], 'Oficial de duplas, VGC 2026, regulamento M-C'], ['National Dex', [g9, g9u]]],
};
export const COM_USO = Object.keys(FORMATOS).map(Number);
const INDICE = Object.fromEntries(COM_USO.map(g => [g, FORMATOS[g].map(([grupo, tabelas, nome]) => ({ grupo, nome, pontos: tabelas[0] === g9v, x: smogonIndex(tabelas), ids: [...new Set(tabelas.flatMap(t => t.ids))] }))]));
// Arceus e Silvally: uma estatística para cada tipo, na mesma página
const POR_TIPO = new Set(['arceus', 'silvally']);
// Meowstic fêmea tem mega própria; as outras formas dão o nome só do Pokémon (Floette-Mega)
const idMega = (e, x) => id(e.n + (e.f === 'F' ? 'f' : '') + x.n);
const maiuscula = s => s[0].toUpperCase() + s.slice(1);
const pct = x => Math.round(x * 100);
const maiores = (m, n) => (m ? [...m].sort((a, b) => b[1] - a[1]).slice(0, n) : []);

/** @param {{ especies, golpes, itens, habilidades, etiqueta }} dex as listas com endereço (dex.js) */
export function montarUso({ especies, golpes, itens, habilidades, etiqueta }) {
  const porId = l => new Map(l.map(x => [id(x.n), [x.url, x.n]]));
  const G = porId(golpes), I = porId(itens), H = porId(habilidades), P = new Map();
  for (const e of especies) {
    P.set(id(e.n + (e.f || '')), etiqueta(e));
    // A mega abre a página dela
    for (const x of e.x || []) { const [url, nome] = etiqueta(e); P.set(idMega(e, x), [x.k === 'gmax' ? url : `${url}-${endereco(x.n)}`, nome, x.n.replace('-', ' '), x.sp, 0]); }
  }
  const golpe = k => {
    const hp = /^hiddenpower(.+)$/.exec(k);
    return hp ? [G.get('hiddenpower')[0], `Hidden Power ${maiuscula(hp[1])}`] : G.get(k);
  };
  const lista = (m, n, nome) => maiores(m, n).map(([k, v]) => [nome(k), pct(v)]).filter(([r, p]) => r && p);

  function um(k, { x, grupo, nome, pontos }, rotulo) {
    const u = x.usage(k);
    if (!u) return null;
    return {
      nome: rotulo, grupo: nome ? t(grupo) : grupo, pontos, formato: nome ? t(nome) : u.format, mes: u.month, taxa: pct(u.rate), pos: u.rank,
      golpes: lista(x.moves(k), 6, golpe), itens: lista(x.items(k), 3, i => I.get(i)), habs: lista(x.abilities(k), 2, a => H.get(a)),
      nats: lista(x.natures(k), 2, n => n),
      evs: lista(x.spreads(k), 3, s => { const y = parseSpread(s); return y && `${y.nature} · ${evText(y.evs)}`; }),
      // Os que mais aparecem junto: duas vezes ou mais que o acaso
      junto: [...x.partners(k)].filter(([p, v]) => v >= 1 && P.has(p)).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([p, v]) => [P.get(p), Math.round(2 ** v)]),
    };
  }

  /** { geração: [uso, …] }: o Pokémon e as megas dele, do mais usado para o menos; sem dados, a geração não entra. */
  return e => {
    const base = id(e.n + (e.f || '')), out = {};
    for (const g of COM_USO) {
      const tem = INDICE[g].flatMap(f => {
        const l = [um(base, f, e.f ? `${e.n} (${e.f})` : e.n), ...(e.x || []).filter(x => x.k !== 'gmax').map(x => um(idMega(e, x), f, x.n.replace('-', ' ')))];
        if (POR_TIPO.has(base)) l.push(...f.ids.filter(k => k.startsWith(base) && k !== base).map(k => um(k, f, maiuscula(k.slice(base.length)))));
        return l.filter(Boolean).sort((a, b) => a.formato === b.formato ? a.pos - b.pos : 0);
      });
      if (tem.length) out[g] = tem;
    }
    return out;
  };
}
