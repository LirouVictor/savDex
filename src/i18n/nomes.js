// Os nomes do jogo em espanhol, a partir do nome em inglês. Os dados do app (saves, tabelas, contas, exportações) ficam sempre
// em inglês, porque o nome é a chave de tudo; a tradução é a última coisa antes da tela. Só o espanhol traduz: português e
// inglês mostram o nome em inglês. A tabela (es-nomes.json) é uma só para golpes, itens, habilidades, naturezas, tipos e stats:
// tools/build-nomes-es.mjs para se um nome tiver duas traduções. O que a hack criou não tem nome oficial e fica em inglês.

// A mesma chave de site/src/chave.js, com que a tabela é escrita
const chave = s => s.replace(/♀/g, 'f').replace(/♂/g, 'm').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const MAQUINA = { TM: 'MT', HM: 'MO', TR: 'DT' };
// Abreviações dos stats: curtas, para caber onde o inglês cabe
const CURTOS = { Atk: 'Atq', SpA: 'AtEsp', SpD: 'DefEsp', Spe: 'Vel' };
// O nome das formas como o app as escreve; as regionais, as de tipo e as que são iguais nos dois idiomas não entram
const FORMAS = {
  Sunny: 'Sol', Rainy: 'Lluvia', Snowy: 'Nieve', Sandy: 'Arena', Trash: 'Basura', Heat: 'Calor', Wash: 'Lavado', Frost: 'Frío', Fan: 'Ventilador', Mow: 'Corte', Origin: 'Origen', Sky: 'Cielo',
  'Blue-Striped': 'Raya Azul', 'White-Striped': 'Raya Blanca', Zen: 'Daruma', 'Galar-Zen': 'Galar, Daruma', Therian: 'Tótem', Black: 'Negro', White: 'Blanco', Pirouette: 'Danza', Eternal: 'Flor Eterna',
  F: 'Hembra', Female: 'Hembra', Male: 'Macho', Blade: 'Filo', Small: 'Pequeño', Large: 'Grande', Super: 'Extragrande', Complete: 'Completa', Unbound: 'Desatado', 'Pom-Pom': 'Animado', "Pa'u": 'Plácido', Sensu: 'Refinado',
  Dusk: 'Crepuscular', Midnight: 'Nocturna', School: 'Banco', Meteor: 'Meteorito', 'Dusk-Mane': 'Melena Crepuscular', 'Dawn-Wings': 'Alas del Alba', 'Low-Key': 'Grave', Noice: 'Deshielo', Crowned: 'Suprema',
  Eternamax: 'Dinamax Infinito', 'Rapid-Strike': 'Fluido', Ice: 'Glacial', Shadow: 'Espectral', Bloodmoon: 'Luna Carmesí', Yellow: 'Amarilla', Wellspring: 'Fuente', Hearthflame: 'Horno', Cornerstone: 'Cimiento',
  Terastal: 'Teracristal', Primal: 'Primigenio', 'Paldea-Combat': 'Paldea, Combatiente', 'Paldea-Blaze': 'Paldea, Ardiente', 'Paldea-Aqua': 'Paldea, Acuática',
};

// Nomes de jogos que também são itens: no meio de um texto, é do jogo que ele fala
const JOGOS = new Set(['Ruby', 'Sapphire', 'Pearl']);
const TIPOS = new Set(['Normal', 'Fire', 'Water', 'Electric', 'Grass', 'Ice', 'Fighting', 'Poison', 'Ground', 'Flying', 'Psychic', 'Bug', 'Rock', 'Ghost', 'Dragon', 'Dark', 'Steel', 'Fairy']);

// Nos dados o tipo é minúsculo ("fire"), e sozinho numa etiqueta não se confunde com outra palavra
const TIPO_CRU = new Set([...TIPOS].map(x => x.toLowerCase()));

/** @param {Record<string, string>} tabela chave do nome em inglês → espanhol */
export function criarNomes(tabela) {
  const curto = s => (Object.hasOwn(CURTOS, s) ? CURTOS[s] : null);
  const achar = s => { const k = chave(s); return curto(s) || (k && Object.hasOwn(tabela, k) ? tabela[k] : null); };

  /** Um nome inteiro. O que não estiver na tabela volta como veio. */
  function nome(en) {
    if (typeof en !== 'string' || !en) return en;
    const direto = achar(en);
    if (direto) return direto;
    let m = /^(TM|HM|TR)(\d+)(?: (.+))?$/.exec(en); // no SoulGold o item é "TM13 Ice Beam"
    if (m) return `${MAQUINA[m[1]]}${m[2]}${m[3] ? ` ${nome(m[3])}` : ''}`;
    m = /^(.+) \((.+)\)$/.exec(en); // "As One (Glastrier)"
    if (m && achar(m[1])) return `${achar(m[1])} (${forma(m[2])})`;
    m = /^(.+) ([PS])$/.exec(en); // o Unbound tem uma versão física e uma especial de cada Z-Move
    return m && achar(m[1]) ? `${achar(m[1])} ${m[2]}` : en;
  }
  /** O nome de uma forma ("Heat", "Alola"), que fora dela pode ser outra coisa ("Ice"). */
  const forma = f => (Object.hasOwn(FORMAS, f) ? FORMAS[f] : f && f.endsWith('-Tera') ? `${forma(f.slice(0, -5))}, Tera` : nome(f));

  // Palavras seguidas de um texto. O nome começa com maiúscula ou número e tem até cinco delas ("Never-Ending Nightmare")
  // A forma entre parênteses ("Rotom (Heat)"); "(Ice)" sozinho seria o tipo
  const FORMA = new RegExp(`\\((${Object.keys(FORMAS).filter(f => !TIPOS.has(f)).join('|')})\\)`, 'g');
  const PALAVRA = /[\wÀ-ÿ♀♂][\wÀ-ÿ'’♀♂.-]*/g, MAIS = 5;
  const guardados = new Map();
  let deQuem;
  const prontos = new Set(Object.values(tabela));
  /** Os nomes que estão no meio de um texto. `poupar` = o que não é nome do jogo, mesmo igual a um (os apelidos do save). */
  function nomesEm(texto, poupar) {
    if (TIPO_CRU.has(texto)) return nome(texto);
    if (typeof texto !== 'string' || !/[A-Z]/.test(texto)) return texto;
    // O nome sozinho, com a pontuação dele ("10,000,000 Volt Thunderbolt")
    if (/^[A-Z\d★]/.test(texto) && !poupar?.has(texto) && !JOGOS.has(texto) && nome(texto) !== texto) return nome(texto);
    if (prontos.has(texto) && !achar(texto)) return texto; // já traduzido: "Barrita Plus" tem a habilidade Plus dentro
    if (deQuem !== poupar) { guardados.clear(); deQuem = poupar; }
    if (guardados.has(texto)) return guardados.get(texto);
    const p = [...texto.matchAll(PALAVRA)].map(m => { const s = m[0].replace(/[.'’-]+$/, ''); return { i: m.index, f: m.index + s.length, s }; });
    const junto = (a, b) => /^\.? $/.test(texto.slice(a.f, b.i)); // "Sp. Atk"
    const aqui = i => {
      if (!/^[A-Z\d]/.test(p[i].s) || (i && texto[p[i].i - 1] === '{')) return null;
      for (let n = Math.min(MAIS, p.length - i); n; n--) {
        if (!p.slice(i, i + n - 1).every((x, k) => junto(x, p[i + k + 1]))) continue;
        const s = texto.slice(p[i].i, p[i + n - 1].f);
        // Pela maiúscula: "Normal" no começo da frase é igual nos dois, e "rest" não é o golpe
        if (!/^[A-Z\d]/.test(p[i + n - 1].s) ) continue;
        if (poupar?.has(s) || JOGOS.has(s)) return { n, s, es: s };
        const es = achar(s) || (/^(TM|HM|TR)\d+$/.test(s) ? nome(s) : null);
        if (es && !(s === 'Flash' && p[i - 1]?.s === 'Gemini') && !(s === 'Revenge' && p[i + 1]?.s === 'killer')) return { n, s, es };
      }
      return null;
    };
    let out = '', de = 0;
    for (let i = 0; i < p.length; i++) {
      const a = aqui(i);
      if (!a) continue;
      const u = i + a.n - 1, prox = p[u + 1];
      // "Rock Tunnel" é um lugar, e não o tipo Rock: uma palavra só, colada em outra com maiúscula que não é nome
      if (a.n === 1 && prox && texto.slice(p[u].f, prox.i) === ' ' && /^[A-Z]/.test(prox.s) && !aqui(i + 1)) continue;
      out += texto.slice(de, p[i].i);
      // "movimientos Fire" é "movimientos de tipo Fuego", e "y"/"o" mudam antes do mesmo som
      if (TIPOS.has(a.s) && /\b(movimientos?|atacantes?|Pokémon) $/i.test(out)) out += 'de tipo ';
      if (/ [ye] $/.test(out)) out = `${out.slice(0, -2)}${/^(I|Hi(?!e))/.test(a.es) ? 'e' : 'y'} `;
      else if (/ [ou] $/.test(out)) out = `${out.slice(0, -2)}${/^H?[OÓ]/.test(a.es) ? 'u' : 'o'} `;
      out += a.es;
      de = p[u].f + (a.es.endsWith('.') && texto[p[u].f] === '.' ? 1 : 0); // "Sp. Atk." no fim da frase não ganha dois pontos
      i = u;
    }
    out = (out + texto.slice(de)).replace(FORMA, (_, f) => `(${FORMAS[f]})`);
    if (guardados.size > 5000) guardados.clear();
    guardados.set(texto, out);
    return out;
  }
  return { nome, forma, nomesEm };
}
