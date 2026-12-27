// Português do texto completo do Showdown (src/nacional/textos-completos.json), frase por frase: os textos repetem muito
// as mesmas frases, e assim uma tradução vale para todos os golpes, habilidades e gerações em que ela aparece.
//
// As enumerações longas de nomes viram {L} na chave: os nomes ficam em inglês, e só "and"/"or" e os stats mudam.
// Se a fonte mudar uma frase, a tradução dela some, e quem chama volta para a descrição curta.

import FRASES from './textos-completos-pt.json';

const NOME = "(?:[A-Z0-9][\\w'’.:-]*(?: (?:of|'n'|[A-Z0-9][\\w'’.:-]*))*(?: \\([^)]*\\))?)";
const ENUMERACAO = new RegExp(`${NOME}(?:, ${NOME}){3,}(?:,? (?:and|or) ${NOME})?`, 'g');
const STATS = { Attack: 'o Ataque', Defense: 'a Defesa', 'Special Attack': 'o At. Esp.', 'Special Defense': 'a Def. Esp.', Speed: 'a Velocidade' };

const enumeracao = l => {
  const itens = l.split(/,? (?:and|or) |, /);
  if (itens.every(x => STATS[x])) return `${itens.slice(0, -1).map(x => STATS[x]).join(', ')} e ${STATS[itens.at(-1)]}`;
  return l.replace(/,? and (?=[^,]+$)/, ' e ').replace(/,? or (?=[^,]+$)/, ' ou ');
};

/** Cada frase do texto, como [chave em FRASES, enumerações tiradas dela]. */
export const frasesDe = en => en.split(/(?<=(?<!Sp|vs)\.) (?=[A-Z0-9])/).map(f => {
  const listas = [];
  return [f.replace(ENUMERACAO, l => { listas.push(l); return '{L}'; }), listas];
});

const emPt = ([k, listas]) => {
  let i = 0;
  return FRASES[k]?.replace(/\{L\}/g, () => enumeracao(listas[i++])).replace(/\.\.$/, '.');
};

/** O texto em português, ou null se faltar a tradução de alguma frase. */
export function completoEmPortugues(en) {
  const pt = frasesDe(en).map(emPt);
  return pt.every(Boolean) ? pt.join(' ') : null;
}

const RESUMO = 130;
/** O começo do texto: as primeiras frases que cabem numa linha de lista, ou só a primeira. */
export function resumoEmPortugues(en) {
  let r = '';
  for (const f of frasesDe(en)) {
    const pt = emPt(f);
    if (!pt) return r || null;
    if (r && r.length + pt.length >= RESUMO) break;
    r += (r && ' ') + pt;
  }
  return r;
}
