// Contas da tela inicial: a busca na Dex geral e o Pokémon do dia. As telas ficam em Inicio.jsx.

import { raiz } from './ui/raiz.js';

const LIMITE = 8;
const limpo = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/**
 * Os nomes que mais combinam: o igual, depois o que começa com o texto, a palavra que começa com ele e o que o contém.
 * @param {Record<string, Array<[string, string, (string | null)?, number?, number?]>>} indice tipo → [endereço, nome, forma, sprite, tem ícone]
 */
export function achar(indice, texto, limite = LIMITE) {
  const q = limpo(texto);
  if (!q) return [];
  const achados = [];
  for (const [tipo, lista] of Object.entries(indice)) {
    for (const [url, nome, forma, sprite, icone] of lista) {
      const n = limpo(forma ? `${nome} ${forma}` : nome);
      const nota = n === q ? 0 : n.startsWith(q) ? 1 : ` ${n}`.includes(` ${q}`) ? 2 : n.includes(q) || q.split(' ').every(p => ` ${n}`.includes(` ${p}`)) ? 3 : -1; // "mega charizard" acha "Charizard Mega X"
      if (nota >= 0) achados.push({ tipo, url, nome, forma, sprite, icone, nota });
    }
  }
  // sort é estável: no empate fica a ordem das listas, com os Pokémon primeiro
  return achados.sort((a, b) => a.nota - b.nota).slice(0, limite);
}
export const enderecoDe = x => `${raiz()}${x.tipo}/${x.url}/`;

// Pokémon do dia: "sprite nome tipo [tipo]", um por dia, na ordem. O teste confere com a Dex nacional.
export const DO_DIA = [
  '94 Gengar ghost poison', '1 Bulbasaur grass poison', '448 Lucario fighting steel', '25 Pikachu electric',
  '149 Dragonite dragon flying', '197 Umbreon dark', '143 Snorlax normal', '282 Gardevoir psychic fairy',
  '6 Charizard fire flying', '131 Lapras water ice', '212 Scizor bug steel', '445 Garchomp dragon ground',
  '133 Eevee normal', '778 Mimikyu ghost fairy', '248 Tyranitar rock dark', '7 Squirtle water', '59 Arcanine fire',
  '350 Milotic water', '359 Absol dark', '571 Zoroark dark', '658 Greninja water dark', '104 Cubone ground',
  '181 Ampharos electric', '376 Metagross steel psychic', '135 Jolteon electric', '823 Corviknight flying steel',
  '257 Blaziken fire fighting', '334 Altaria dragon flying', '612 Haxorus dragon', '700 Sylveon fairy',
  '130 Gyarados water flying', '724 Decidueye grass ghost', '258 Mudkip water', '609 Chandelure ghost fire',
  '468 Togekiss fairy flying', '65 Alakazam psychic', '681 Aegislash steel ghost', '134 Vaporeon water',
  '194 Wooper water ground', '330 Flygon ground dragon', '887 Dragapult dragon ghost', '38 Ninetales fire',
  '254 Sceptile grass', '196 Espeon psychic', '405 Luxray electric', '722 Rowlet grass flying',
  '68 Machamp fighting', '635 Hydreigon dark dragon', '470 Leafeon grass', '849 Toxtricity electric poison',
  '79 Slowpoke water psychic', '392 Infernape fire fighting', '260 Swampert water ground', '637 Volcarona bug fire',
  '105 Marowak ground', '157 Typhlosion fire', '471 Glaceon ice', '937 Ceruledge fire ghost',
  '3 Venusaur grass poison', '478 Froslass ice ghost', '160 Feraligatr water', '959 Tinkaton fairy steel',
  '393 Piplup water', '9 Blastoise water', '983 Kingambit dark steel', '136 Flareon fire', '461 Weavile dark ice',
  '706 Goodra dragon', '389 Torterra grass ground', '214 Heracross bug fighting',
].map(x => { const [sprite, nome, ...tipos] = x.split(' '); return { sprite: +sprite, nome, tipos }; });

/** O Pokémon do dia no fuso do aparelho: troca à meia-noite e é o mesmo o dia todo. */
export const doDia = (d = new Date()) => DO_DIA[Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % DO_DIA.length];
