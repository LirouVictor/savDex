// Gera src/nacional/mundiais.json: as equipes da fase final do Mundial de Pokémon (VGC, duplas, divisão Masters), tiradas
// do Victory Road. Só entram fatos: colocação, nome, país, campanha na fase suíça e as 6 espécies. Os sets, os apelidos e
// as redes sociais ficam lá, com o link. Seniors e Juniors ficam de fora: são menores de idade.
//
// Um nome que a Dex não conhece para a geração das páginas (src/dados/times.js) e o teste.
//
// Uso: npm --prefix prototipo-dex run mundiais   (precisa de rede: victoryroad.pro; o resultado é versionado)

import { writeFileSync } from 'node:fs';

const ANOS = [[2026, 'San Francisco'], [2025, 'Anaheim'], [2024, 'Honolulu'], [2023, 'Yokohama']];
const SAIDA = new URL('../src/nacional/mundiais.json', import.meta.url);
const limpo = s => s.replace(/<[^>]+>/g, '').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const parar = m => { throw new Error(m); };

const mundiais = [];
for (const [ano, cidade] of ANOS) {
  const url = `https://victoryroad.pro/${ano}-worlds/`;
  const r = await fetch(url);
  if (!r.ok) parar(`${url}: HTTP ${r.status}`);
  const html = await r.text();
  if (!html.includes(cidade)) parar(`${ano}: a página não cita ${cidade}`);
  // A primeira tabela depois do título "Top cut"
  const daFinal = html.slice(html.search(/<h\d[^>]*>\s*Top cut/i));
  const tabela = /<table[\s\S]*?<\/table>/.exec(daFinal)?.[0] ?? parar(`${ano}: sem a tabela da fase final`);
  const times = [...tabela.matchAll(/<tr[\s\S]*?<\/tr>/g)].slice(1).map(([linha], i) => {
    const c = [...linha.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(x => x[1]);
    const pos = Number(limpo(c[0])), suica = limpo(c[1]), pais = /title="([A-Z]{3})"/.exec(c[2])?.[1], nome = limpo(/<b>([\s\S]*?)<\/b>/.exec(c[3])?.[1] ?? '');
    const equipe = [...(/table-team-wrapper[\s\S]*/.exec(c[5])?.[0] ?? '').matchAll(/title="([^"]+)"/g)].map(x => limpo(x[1]));
    if (pos !== i + 1 || !/^\d+-\d+(-\d+)?$/.test(suica) || !pais || !nome || equipe.length !== 6) parar(`${ano}, linha ${i + 1}: não entendi (${[pos, suica, pais, nome, equipe]})`);
    return [pos, nome, pais, suica, equipe];
  });
  if (times.length < 8) parar(`${ano}: só ${times.length} equipes`);
  mundiais.push({ ano, cidade, url, times });
  console.log(`${ano}: ${times.length} equipes, campeão ${times[0][1]}`);
}
writeFileSync(SAIDA, `{"fonte":"Victory Road (https://victoryroad.pro/)","lido":"${new Date().toISOString().slice(0, 10)}","mundiais":[\n${mundiais.map(m => `{"ano":${m.ano},"cidade":"${m.cidade}","url":"${m.url}","times":[\n${m.times.map(t => JSON.stringify(t)).join(',\n')}\n]}`).join(',\n')}\n]}\n`);
