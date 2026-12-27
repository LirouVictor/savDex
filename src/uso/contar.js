// Contagem de uso: diz ao savDex que um jogo foi aberto ou uma função foi usada, sem dizer por quem (docs/USO.md).
// Cada coisa conta uma vez por dia em cada aparelho. Quem lembra disso é o próprio aparelho, para o servidor não precisar
// reconhecer ninguém.

import { getLang } from '../i18n.js';
import { estiloSalvo } from '../ui/config.js';
import { EVENTOS } from './eventos.js';

const ESCOLHA = 'contagem', HOJE = 'uso-dia', ESPERA = 3000;
const dia = () => new Date().toISOString().slice(0, 10); // em UTC, como no servidor

/** Sem armazenamento não há como lembrar que a pessoa desligou: nada é contado. */
export function contagemLigada() {
  try { return localStorage.getItem(ESCOLHA) !== 'nao'; } catch { return false; }
}
export function mudarContagem(ligada) {
  try {
    if (ligada) localStorage.removeItem(ESCOLHA);
    else { localStorage.setItem(ESCOLHA, 'nao'); localStorage.removeItem(HOJE); }
  } catch { /* sem armazenamento já não conta */ }
  if (!ligada) fila.clear();
}

function contados() {
  try { const x = JSON.parse(localStorage.getItem(HOJE)); if (x.dia === dia() && Array.isArray(x.lista)) return x.lista; } catch { /* nada guardado */ }
  return [];
}
const guardar = lista => { try { localStorage.setItem(HOJE, JSON.stringify({ dia: dia(), lista })); } catch { /* cheio: pode contar de novo */ } };

const fila = new Set();
let relogio = 0;

export function contar(...eventos) {
  if (!contagemLigada()) return;
  const ja = contados();
  for (const e of eventos) if (EVENTOS.includes(e) && !ja.includes(e)) fila.add(e);
  // Junta o que vem em seguida num envio só
  if (fila.size && !relogio) relogio = setTimeout(enviar, ESPERA);
}

/** O jogo do save aberto, com o idioma, o estilo e o tipo de aparelho. */
export const contarJogo = id => contar(`jogo:${id}`, `idioma:${getLang()}`, `estilo:${estiloSalvo()}`,
  `aparelho:${matchMedia('(pointer: coarse)').matches ? 'celular' : 'computador'}`);

export async function enviar() {
  clearTimeout(relogio);
  relogio = 0;
  if (!contagemLigada()) fila.clear(); // desligada em outra aba
  const eventos = [...fila];
  fila.clear();
  if (!eventos.length) return;
  // Marca antes da resposta: a página pode fechar sem recebê-la
  guardar([...new Set([...contados(), ...eventos])]);
  let ok = false;
  try {
    // keepalive termina o envio com a página já fechada; o sendBeacon também, mas não diz se deu certo
    ok = (await fetch('/api/uso', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ eventos }) })).ok;
  } catch { /* sem internet */ }
  if (!ok && contagemLigada()) guardar(contados().filter(e => !eventos.includes(e)));
}

/** Quem fecha a página antes da espera também conta. */
export const ligarContagem = () => addEventListener('pagehide', enviar);
