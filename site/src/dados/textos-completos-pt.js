// Português e espanhol do texto completo do Showdown (src/nacional/textos-completos.json), frase por frase: os textos repetem muito
// as mesmas frases, e assim uma tradução vale para todos os golpes, habilidades e gerações em que ela aparece.
//
// As enumerações longas de nomes viram {L} na chave: os nomes ficam em inglês, e só "and"/"or" e os stats mudam.
// O espanhol sai da frase em português (textos-es.js), antes de os nomes voltarem para o {L}.
// Se a fonte mudar uma frase, a tradução dela some, e quem chama volta para a descrição curta.

import FRASES from './textos-completos-pt.json';
import { emEspanhol } from './textos-es.js';

const NOME = "(?:[A-Z0-9][\\w'’.:-]*(?: (?:of|'n'|[A-Z0-9][\\w'’.:-]*))*(?: \\([^)]*\\))?)";
const ENUMERACAO = new RegExp(`${NOME}(?:, ${NOME}){3,}(?:,? (?:and|or) ${NOME})?`, 'g');
const LINGUAS = {
  pt: { verter: s => s, e: 'e', ou: 'ou', stats: { Attack: 'o Ataque', Defense: 'a Defesa', 'Special Attack': 'o At. Esp.', 'Special Defense': 'a Def. Esp.', Speed: 'a Velocidade' } },
  es: { verter: emEspanhol, e: 'y', ou: 'o', stats: { Attack: 'el Ataque', Defense: 'la Defensa', 'Special Attack': 'el At. Esp.', 'Special Defense': 'la Def. Esp.', Speed: 'la Velocidad' } },
};

const enumeracao = (l, { e, ou, stats }) => {
  const itens = l.split(/,? (?:and|or) |, /);
  if (itens.every(x => stats[x])) return `${itens.slice(0, -1).map(x => stats[x]).join(', ')} ${e} ${stats[itens.at(-1)]}`;
  return l.replace(/,? and (?=[^,]+$)/, ` ${e} `).replace(/,? or (?=[^,]+$)/, ` ${ou} `);
};

/** Cada frase do texto, como [chave em FRASES, enumerações tiradas dela]. */
export const frasesDe = en => en.split(/(?<=(?<!Sp|vs)\.) (?=[A-Z0-9])/).map(f => {
  const listas = [];
  return [f.replace(ENUMERACAO, l => { listas.push(l); return '{L}'; }), listas];
});

const traduzida = ([k, listas], lang) => {
  let i = 0;
  const l = LINGUAS[lang];
  return FRASES[k] && l.verter(FRASES[k])?.replace(/\{L\}/g, () => enumeracao(listas[i++], l)).replace(/\.\.$/, '.');
};

/** O texto em português ou em espanhol, ou null se faltar a tradução de alguma frase. */
export function completoTraduzido(en, lang) {
  const l = frasesDe(en).map(f => traduzida(f, lang));
  return l.every(Boolean) ? l.join(' ') : null;
}

const RESUMO = 130;
/** O começo do texto: as primeiras frases que cabem numa linha de lista, ou só a primeira. Quem conta é o português, para os idiomas pararem na mesma frase. */
export function resumoTraduzido(en, lang) {
  let r = '', tamanho = 0;
  for (const f of frasesDe(en)) {
    const pt = traduzida(f, 'pt'), dela = traduzida(f, lang);
    if (!pt || !dela) return r || null;
    if (r && tamanho + pt.length >= RESUMO) break;
    tamanho += pt.length + (r ? 1 : 0);
    r += (r && ' ') + dela;
  }
  return r;
}
