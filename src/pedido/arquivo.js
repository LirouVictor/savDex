// O que dá para saber de um arquivo sem conhecer o jogo: se é ROM, de que console, em que jogo ela se baseia e um palpite de
// nome. Serve à aba "Seu save funciona?" (Tela.jsx). Nada aqui envia dados.

const letras = (u8, i, n) => String.fromCharCode(...u8.subarray(i, i + n)).replace(/\0[\s\S]*$/, '').trim();
const legivel = s => /^[\x20-\x7e]*$/.test(s);

/** Começo do código do jogo → jogo oficial. Um hack costuma manter o do jogo em que foi feito. */
const BASES = {
  BPE: 'Emerald', BPR: 'FireRed', BPG: 'LeafGreen', AXV: 'Ruby', AXP: 'Sapphire',
  ADA: 'Diamond', APA: 'Pearl', CPU: 'Platinum', IPK: 'HeartGold', IPG: 'SoulSilver', IRB: 'Black', IRA: 'White', IRE: 'Black 2', IRD: 'White 2',
};
/** Quanto do começo do arquivo basta para `lerRom`. */
export const COMECO = 0x200;
/** Acima disto, calcular o SHA-1 (que precisa do arquivo inteiro na memória) pode derrubar um celular simples. */
export const MAX_SHA = 160 * 1024 * 1024;
/** Nenhum save de GBA ou DS chega perto disto. */
export const MAX_SAVE = 8 * 1024 * 1024;

/**
 * Lê o cabeçalho de uma ROM de GBA, DS ou Game Boy; nulo se não for uma.
 * @param {Uint8Array} u8 os primeiros COMECO bytes
 * @param {number} tamanho do arquivo inteiro
 */
export function lerRom(u8, tamanho) {
  if (u8.length < COMECO) return null;
  const achada = (console, codigo, rev, titulo) => ({ console, codigo: codigo && `${codigo} (rev ${rev})`, base: (codigo && BASES[codigo.slice(0, 3)]) || '', titulo: legivel(titulo) ? titulo : '' });
  const codigo = i => { const c = letras(u8, i, 4); return /^[A-Z0-9]{4}$/.test(c) ? c : null; };
  // GBA: o byte fixo 0x96 em 0xB2, que o aparelho exige. A soma de 0xBD não serve: há hack que não a refaz
  if (tamanho >= 0x100000 && u8[0xB2] === 0x96 && codigo(0xAC)) return achada('GBA', codigo(0xAC), u8[0xBC], letras(u8, 0xA0, 12));
  // DS: a soma do logo é sempre a mesma
  if (tamanho >= 0x100000 && u8[0x15C] === 0x56 && u8[0x15D] === 0xCF && codigo(0x0C)) return achada('DS', codigo(0x0C), u8[0x1E], letras(u8, 0, 12));
  // Game Boy: a soma do cabeçalho, sem a qual o aparelho não liga o jogo. Um arquivo só de zeros também passa se não houver título
  if (tamanho >= 0x8000) {
    let soma = 0;
    for (let i = 0x134; i <= 0x14C; i++) soma = (soma - u8[i] - 1) & 0xFF;
    const titulo = letras(u8, 0x134, 11);
    if (soma === u8[0x14D] && titulo.length > 2 && legivel(titulo)) return achada(u8[0x143] & 0x80 ? 'GBC' : 'GB', null, 0, titulo);
  }
  return null;
}

/** Arquivo compactado (.zip, .7z ou .rar): o conteúdo não dá para conferir. */
export const compactado = u8 => ['PK\x03\x04', '7z\xBC\xAF', 'Rar!'].some(m => [...m].every((c, i) => u8[i] === c.charCodeAt(0)));

/** Hacks que o savDex já abre, pelo nome do arquivo ou o título da ROM. Só um indício: quem confirma é o save. */
const ABRE = { Quetzal: 'quetzal', Unbound: 'unbound', SoulGold: 'soulgold', Imperium: 'imperium', Journey: 'journey', 'Heart and Soul': 'heartandsoul|heartsoul',
  'Generation 3 Evolved': 'gen(eration)?(3|iii)evolved', 'Super Emerald': 'superemerald' };
export const jaAbre = (...nomes) => Object.keys(ABRE).find(h => nomes.some(n => n && new RegExp(ABRE[h]).test(n.toLowerCase().replace(/[^a-z0-9]/g, '')))) || null;

// Nomes que não dizem o jogo
const VAGO = /^(save|sav|game|jogo|rom|backup|copia|new|novo|untitled|download|\d+)?$/i;

/** Jogo e versão tirados do nome do arquivo, para a pessoa conferir. O que não der para tirar vem vazio. */
export function palpite(nome) {
  let s = nome.replace(/(\.(sav|sa\d|srm|dsv|duc|sps|gba|nds|gbc?|bin|zip))+$/i, '')
    .replace(/[[(][^\])]*[\])]/g, ' ').replace(/[_+]+/g, ' ').replace(/(\d)(v\d)/gi, '$1 $2')
    .replace(/([a-zà-ú])([A-Z])/g, '$1 $2').replace(/([a-zà-ú])(\d)/gi, (m, a, b, i, tudo) => (/\bv$/i.test(tudo.slice(0, i + 1)) ? m : `${a} ${b}`))
    .replace(/\s*-\s*/g, ' ').replace(/\s+/g, ' ').trim();
  const v = /\b(?:(?:alpha|beta)\s*\d[\w.]*(?:\s+v\d[\w.]*)?|v(?:er(?:sion|s[aã]o)?)?\.?\s*\d[\w.]*|\d+(?:\.\d+)+[a-z]?)(?=\s|$)/i.exec(s);
  if (v) s = `${s.slice(0, v.index)} ${s.slice(v.index + v[0].length)}`;
  const jogo = s.replace(/^\s*pok[eé]\s?mon\b/i, '').replace(/\s+/g, ' ').trim();
  return { jogo: VAGO.test(jogo) ? '' : jogo.slice(0, 60), versao: v ? v[0].replace(/^v(?:er(?:sion|s[aã]o)?)?\.?\s*(?=\d)/i, '').slice(0, 30) : '' };
}

/** Console de um save pelo tamanho, quando o tamanho diz algo. */
export function consoleDoSave(tamanho) {
  if (tamanho === 0x20000 || tamanho === 0x20010) return 'GBA'; // 128 KB, e com o relógio que alguns emuladores põem no fim
  if (tamanho === 0x80000 || tamanho === 0x80000 + 122) return 'DS'; // 512 KB, e com o rodapé do DeSmuME
  if (tamanho >= 0x8000 && tamanho <= 0x8030) return 'GB';
  return '';
}

/** Tem tamanho de save? Eles vêm em potências de 2 (8 KB a 1 MB), às vezes com um cabeçalho ou rodapé pequeno do emulador. */
export const pareceSave = tamanho => { const k = 2 ** Math.floor(Math.log2(tamanho || 1)); return k >= 0x2000 && k <= 0x100000 && tamanho - k <= 0x200; };

/** O mesmo jogo escrito de jeitos diferentes ("Pokémon Radical-Red", "radicalred"). functions/api/pedidos.js usa a mesma conta. */
export const chaveDoJogo = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/pokemon/g, '').replace(/[^\p{L}\p{N}]/gu, '');

export async function sha1(buffer) {
  return [...new Uint8Array(await crypto.subtle.digest('SHA-1', buffer))].map(b => b.toString(16).padStart(2, '0')).join('');
}
