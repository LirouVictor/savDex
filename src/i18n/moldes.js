// Espanhol a partir do texto em português, frase por frase. Os textos dos dados (efeitos, itens, evoluções, lendários)
// repetem as mesmas frases trocando só números e nomes do jogo; aqui eles viram "#", e uma tradução vale para todas.
// Traduzir do português, e não do inglês, faz os três idiomas dizerem a mesma coisa: o português já foi conferido com a fonte.
// As tabelas são { frase em português com #: frase em espanhol com # }, com os # na mesma ordem.

// Palavras com maiúscula no meio da frase que são português, e não nome do jogo
const COMUNS = 'PS|PP|PC|EVs?|IVs?|TMs?|HMs?|Ataque|Defesa|At|Def|Esp|Velocidade|Geração|Gerações|Nv|NPCs?|HP|Só|Se|Com|No|Na|O|A|Os|As|Ao|Quem|Este|Quando|Depois|Uso|Exp';
const FIM = '(?![\\wÀ-ÿ])', PALAVRA = `(?!(?:${COMUNS})${FIM})[A-Z][\\w'’é-]*(?:\\.(?= [A-Z]))?`;
// O nome que começa a frase fica nela: ali a maiúscula não diz se é nome
const NOME = `(?<=.)(?<![\\wÀ-ÿ])${PALAVRA}(?:(?: | of | of the | & |: )${PALAVRA})*${FIM}`, NUMERO = '(?<!\\d)\\d+(?:[.,/]\\d+)*', UM = `(?:${NOME}|${NUMERO})`;
// "Fly, Dig e Dive" é uma parte só, com qualquer quantidade de nomes
const TROCA = new RegExp(`${UM}(?:, ${UM})+(?: (?:e|ou) ${UM})?|${UM}`, 'g');
const emLista = s => s.replace(/ e (?=[^,]+$)/, ' y ').replace(/ ou (?=[^,]+$)/, (_, i, tudo) => (/^o/i.test(tudo.slice(i + 4)) ? ' u ' : ' o '));

/** As frases de um texto. As abreviações (At. Esp., Nv.) não terminam frase. */
export const partir = s => s.split(/(?<=(?<!Esp|vs|At|Def|Nv|Mr|Mime Jr|St|Lt)\.) (?=[A-ZÀ-Ý0-9])/);

/** [frase com #, o que estava em cada #]. */
export function molde(frase) {
  const partes = [];
  return [frase.replace(TROCA, m => { partes.push(m); return '#'; }), partes];
}

/** O texto em espanhol, ou null se faltar a tradução de alguma frase. `verter` traduz o que estava em cada #, quando não é nome do jogo. */
export function traduzirPorMolde(tabela, pt, verter = p => p) {
  const es = partir(pt).map(f => {
    const [k, partes] = molde(f);
    let i = 0;
    return Object.hasOwn(tabela, k) ? tabela[k].replace(/#/g, () => { const p = verter(partes[i++]); return p.includes(', ') ? emLista(p) : p; }) : null;
  });
  return es.every(x => x != null) ? es.join(' ') : null;
}
