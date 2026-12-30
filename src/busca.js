// Contas da busca geral da Dex (/dex/): nomes de tudo, em grupos por assunto. As telas ficam em src/pecas/BuscaGeral.jsx.

import { NATURES, natureFromId } from './parser/natures.js';
import { raiz } from './ui/raiz.js';
import { getLang, nome, nomeForma } from './i18n.js';

/** O nome em português primeiro; depois, outras palavras que valem para o mesmo tipo. */
const TIPO_PT = {
  normal: ['Normal'], fire: ['Fogo'], water: ['Água'], electric: ['Elétrico'], grass: ['Planta', 'Grama'], ice: ['Gelo'], fighting: ['Lutador', 'Luta'],
  poison: ['Venenoso', 'Veneno'], ground: ['Terrestre', 'Terra'], flying: ['Voador'], psychic: ['Psíquico'], bug: ['Inseto'], rock: ['Pedra'],
  ghost: ['Fantasma'], dragon: ['Dragão'], dark: ['Sombrio', 'Noturno'], steel: ['Aço', 'Metal'], fairy: ['Fada'],
};
const TIPO_ES = {
  normal: 'Normal', fire: 'Fuego', water: 'Agua', electric: 'Eléctrico', grass: 'Planta', ice: 'Hielo', fighting: 'Lucha', poison: 'Veneno', ground: 'Tierra',
  flying: 'Volador', psychic: 'Psíquico', bug: 'Bicho', rock: 'Roca', ghost: 'Fantasma', dragon: 'Dragón', dark: 'Siniestro', steel: 'Acero', fairy: 'Hada',
};
/** O que não vem do arquivo de nomes, porque já está no app: [endereço, nome, detalhe]. O detalhe é o nome em português; em espanhol, o próprio nome já aparece traduzido. */
const tipos = () => Object.keys(TIPO_PT).map(t => [t, t[0].toUpperCase() + t.slice(1), getLang() === 'pt' ? TIPO_PT[t][0] : null]);
const STAT = { atk: 'Atk', def: 'Def', spe: 'Spe', spa: 'SpA', spd: 'SpD' };
const NATUREZAS = NATURES.map((n, i) => { const { plus, minus } = natureFromId(i); return plus ? [`?mais=${plus}&menos=${minus}`, n, `+${STAT[plus]} −${STAT[minus]}`] : ['', n]; });

const limpo = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
// Os nomes são os mesmos a cada letra digitada: limpar todos de novo deixava a busca lenta no celular
const limpos = new Map();
const limpoUmaVez = s => { let n = limpos.get(s); if (n == null) limpos.set(s, n = limpo(s)); return n; };
/** 0 = igual; 1 = começa com o texto; 2 = uma palavra começa com ele; 3 = contém; Infinity = nada. */
function nota(nome, q) {
  const n = limpoUmaVez(nome);
  return n === q ? 0 : n.startsWith(q) ? 1 : ` ${n}`.includes(` ${q}`) ? 2 : n.includes(q) || q.split(' ').every(p => ` ${n}`.includes(` ${p}`)) ? 3 : Infinity; // "mega charizard" acha "Charizard Mega X"
}

/**
 * Os nomes que combinam, em grupos: primeiro o assunto com o nome mais parecido e, dentro de cada um, também.
 * @param {Record<string, Array<[string, string, (string | null)?, number?, number?]>>} indice /dex/dados/busca.json: assunto → [endereço, nome, forma, sprite, tem ícone]
 * @returns {Array<{ tipo: string, lista: Array<{ tipo: string, url: string, nome: string, forma?: string|null, sprite?: number, icone?: number }> }>}
 */
export function achar(indice, texto) {
  const q = limpo(texto);
  if (!q) return [];
  const grupo = (tipo, linhas = [], nomes = x => [x[1], nome(x[1])], pior = 3) => {
    const achados = [];
    for (const x of linhas) {
      const n = Math.min(...nomes(x).map(n => nota(n, q)));
      if (n <= pior) achados.push([n, x]);
    }
    achados.sort((a, b) => a[0] - b[0]); // é estável: no empate fica a ordem da lista
    return { tipo, melhor: achados[0]?.[0], lista: achados.map(([, [url, nome, forma, sprite, icone]]) => ({ tipo, url, nome, forma, sprite, icone })) };
  };
  return [
    grupo('pokemon', indice.pokemon, x => (x[2] ? [`${x[1]} ${x[2]}`, `${nome(x[1])} ${nomeForma(x[2])}`] : [x[1], nome(x[1])])),
    // Tipos, naturezas e jogadores só pelo começo da palavra: "ar" não quer dizer Dark
    grupo('tipos', tipos(), x => [x[1], ...TIPO_PT[x[0]], TIPO_ES[x[0]]], 2),
    grupo('golpes', indice.golpes), grupo('habilidades', indice.habilidades), grupo('itens', indice.itens),
    ...['estrategias', 'funcoes'].map(tipo => grupo(tipo, (indice[tipo] || []).map(([url, ...n]) => [url, n[['pt', 'en', 'es'].indexOf(getLang())], null, null, null, n]), x => [...x[5], nome(x[1])])),
    grupo('naturezas', NATUREZAS, undefined, 2), grupo('times', indice.times, undefined, 2),
  ].filter(g => g.lista.length).sort((a, b) => a.melhor - b.melhor).map(({ tipo, lista }) => ({ tipo, lista }));
}

/** As setas nos resultados: para qual ir (-1 = o campo), ou null se a tecla não muda nada. `atual` = -1 com o foco no campo. */
export const passo = (tecla, atual, total) => (tecla === 'ArrowDown' && atual + 1 < total ? atual + 1 : tecla === 'ArrowUp' && atual >= 0 ? atual - 1 : null);

/** A página na Dex geral. Tipos, naturezas e times abrem a tela deles já filtrada. */
export const enderecoDe = ({ tipo, url }) => raiz() + (tipo === 'tipos' ? `tipos/?tipo=${url}` : tipo === 'naturezas' || tipo === 'times' ? `${tipo}/${url}` : `${tipo}/${url}/`);
