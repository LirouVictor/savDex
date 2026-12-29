// Gera src/i18n/es-nomes.json: os nomes oficiais em espanhol (da Espanha) de golpes, habilidades, itens, naturezas, tipos e
// dos Pokémon que mudam de nome, pelo nome em inglês sem espaços nem acentos. Fonte: PokeAPI, no mesmo commit da Dex geral.
//   npm run nomes-es
import { readFileSync, writeFileSync } from 'node:fs';
import { chave } from '../site/src/chave.js';

const { pokeapi } = JSON.parse(readFileSync(new URL('../site/src/nacional/fonte.json', import.meta.url), 'utf8'));
const EN = '9', ES = '7';

// O que o PokeAPI não tem. Os golpes Gigamax e as Berries da geração 2 vêm da WikiDex; stats, como o jogo escreve
const A_MAIS = {
  'X Special': 'Especial X',
  // Criados por uma hack, sem nome oficial: ficam inteiros em inglês, em vez de "Exotic Colonia"
  ...Object.fromEntries(['Exotic Lure', 'Eternal Keystone', 'Sevii Pass', 'Murky Rock', 'Infin. Repel', 'Draco Barrage'].map(n => [n, n])),
  'G-Max Wildfire': 'Gigallamarada', 'G-Max Befuddle': 'Gigaestupor', 'G-Max Volt Crash': 'Gigatronada', 'G-Max Gold Rush': 'Gigamonedas', 'G-Max Chi Strike': 'Gigapuñición',
  'G-Max Terror': 'Gigaaparición', 'G-Max Foam Burst': 'Gigaespuma', 'G-Max Resonance': 'Gigamelodía', 'G-Max Cuddle': 'Gigaternura', 'G-Max Replenish': 'Gigarreciclaje',
  'G-Max Malodor': 'Gigapestilencia', 'G-Max Meltdown': 'Gigafundido', 'G-Max Wind Rage': 'Gigahuracán', 'G-Max Gravitas': 'Gigabóveda', 'G-Max Stonesurge': 'Gigatrampa rocas',
  'G-Max Volcalith': 'Gigarroca ígnea', 'G-Max Tartness': 'Gigacorrosión', 'G-Max Sweetness': 'Giganéctar', 'G-Max Sandblast': 'Gigapolvareda', 'G-Max Stun Shock': 'Gigadescarga',
  'G-Max Centiferno': 'Gigacienfuegos', 'G-Max Smite': 'Gigacastigo', 'G-Max Snooze': 'Gigasopor', 'G-Max Finale': 'Gigacolofón', 'G-Max Steelsurge': 'Gigatrampa acero',
  'G-Max Depletion': 'Gigadesgaste', 'G-Max Vine Lash': 'Gigalianas', 'G-Max Cannonade': 'Gigacañonazo', 'G-Max Drum Solo': 'Gigarredoble', 'G-Max Fireball': 'Gigaesfera ígnea',
  'G-Max Hydrosnipe': 'Gigadisparo', 'G-Max One Blow': 'Gigagolpe brusco', 'G-Max Rapid Flow': 'Gigagolpe fluido',
  Berry: 'Baya', 'Gold Berry': 'Baya Dorada', 'Bitter Berry': 'Bayamarga', 'Burnt Berry': 'Antiquembaya', 'Ice Berry': 'Baya Hielo', 'Mint Berry': 'Baya Menta',
  'PRZ Cure Berry': 'Antiparabaya', 'PSN Cure Berry': 'Bayantídoto', 'Miracle Berry': 'Baya Milagro', 'Mystery Berry': 'Baya Misterio',
  HP: 'PS', Attack: 'Ataque', Defense: 'Defensa', 'Special Attack': 'At. Esp.', 'Special Defense': 'Def. Esp.', 'Sp. Atk': 'At. Esp.', 'Sp. Def': 'Def. Esp.', Speed: 'Velocidad', Special: 'Especial',
  Gigantamax: 'Gigamax', Dynamax: 'Dinamax', 'Z-Move': 'Movimiento Z', 'Z-Moves': 'Movimientos Z', 'Max Move': 'Movimiento Dinamax', 'Max Moves': 'Movimientos Dinamax', 'G-Max Move': 'Movimiento Gigamax',
};

function lerCsv(texto) {
  const linhas = [[]];
  for (const [, aspas, solto, fim] of texto.matchAll(/(?:"((?:[^"]|"")*)"|([^",\r\n]*))(,|\r?\n|$)/g)) {
    linhas.at(-1).push(aspas != null ? aspas.replaceAll('""', '"') : solto);
    if (fim === '') break;
    if (fim !== ',') linhas.push([]);
  }
  return linhas.slice(1).filter(l => l.length > 2);
}

const nomes = new Map(), iguais = new Map(), parar = m => { throw new Error(m); };
for (const arquivo of ['move_names', 'ability_names', 'nature_names', 'type_names', 'item_names', 'pokemon_species_names']) {
  const r = await fetch(`https://raw.githubusercontent.com/PokeAPI/pokeapi/${pokeapi}/data/v2/csv/${arquivo}.csv`);
  if (!r.ok) parar(`${arquivo}: HTTP ${r.status}`);
  const en = new Map(), es = new Map();
  for (const [id, lingua, nome] of lerCsv(await r.text())) (lingua === EN ? en : lingua === ES ? es : new Map()).set(id, nome.replaceAll('’', "'"));
  if (en.size < 18) parar(`${arquivo}: formato novo`);
  const deste = new Map();
  for (const [id, n] of en) { const k = chave(n), e = es.get(id); if (e === n) iguais.set(k, e); if (k && !/^(tm|hm|tr)\d+$/.test(k) && e && !deste.has(k)) deste.set(k, e); }
  // Uma tabela só para tudo depende de o mesmo nome em inglês nunca ter duas traduções (Metronome é golpe e item)
  for (const [k, e] of deste) { if (nomes.has(k) && nomes.get(k) !== e) parar(`${k}: ${nomes.get(k)} ou ${e}?`); nomes.set(k, e); }
}
for (const [n, e] of Object.entries(A_MAIS)) { if (nomes.has(chave(n)) && nomes.get(chave(n)) !== e) parar(`${n}: a fonte já tem ${nomes.get(chave(n))}`); nomes.set(chave(n), e); }
// Igual nos dois idiomas só entra com mais de uma palavra, para "Punk Rock" não virar "Punk Roca"; TM26 vira MT26 por regra (src/i18n/nomes.js)
for (const [k, e] of nomes) if (iguais.has(k) && iguais.get(k) === e && !e.includes(' ')) nomes.delete(k);
writeFileSync(new URL('../src/i18n/es-nomes.json', import.meta.url), `${JSON.stringify(Object.fromEntries([...nomes].sort(([a], [b]) => (a < b ? -1 : 1))), null, 0).replaceAll('","', '",\n"')}\n`);
console.log(`${nomes.size} nomes`);
