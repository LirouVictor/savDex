// O que as partes interativas da página dividem: a geração escolhida, que fica só no aparelho, e as listas baixadas.

import { useEffect, useMemo, useState } from 'preact/hooks';
import { ATUAL, GERACOES } from '../geracoes.js';

const CHAVE = 'dex-geracao';
let geracao = null;
const ouvintes = new Set();
const valida = g => GERACOES.some(x => x.g === g);
const avisar = () => ouvintes.forEach(f => f(geracao));

let comecou = false;
function comecar() {
  if (comecou) return;
  comecou = true;
  // O link pode trazer a geração (?geracao=3); sem ela, vale a última escolhida neste aparelho
  let g = Number(new URLSearchParams(location.search).get('geracao'));
  try {
    if (valida(g)) localStorage.setItem(CHAVE, String(g)); // continua valendo nas próximas páginas
    else g = Number(localStorage.getItem(CHAVE));
  } catch { /* armazenamento indisponível */ }
  if (valida(g)) geracao = g;
}

/**
 * A geração escolhida entre as que têm dados nesta página. O HTML gerado mostra sempre a mais recente, e a do aparelho
 * entra depois que a página fica pronta.
 * @param {number[]} [disponiveis] da mais nova para a mais velha
 * @returns {{ g: number, pedida: number|null }} `pedida` = a escolhida que não tem dados aqui
 */
export function useGeracao(disponiveis = GERACOES.map(x => x.g)) {
  const [escolhida, set] = useState(null);
  useEffect(() => { comecar(); set(geracao); ouvintes.add(set); return () => { ouvintes.delete(set); }; }, []);
  const ok = escolhida != null && disponiveis.includes(escolhida);
  return { g: ok ? escolhida : disponiveis[0] ?? ATUAL, pedida: escolhida != null && !ok ? escolhida : null };
}
export function escolherGeracao(g) {
  geracao = g;
  try { localStorage.setItem(CHAVE, String(g)); } catch { /* armazenamento indisponível */ }
  const u = new URL(location.href);
  if (u.searchParams.has('geracao')) { u.searchParams.delete('geracao'); history.replaceState(history.state, '', u); }
  avisar();
}

/** Os dados da página chegam como texto: em listas grandes, o formato do Astro ocuparia o triplo. */
export const useDados = json => useMemo(() => JSON.parse(json), [json]);

const listas = new Map();
/** Uma lista ("g3-golpes", "nomes"), baixada uma vez por página. */
function baixar(nome) {
  if (!listas.has(nome)) listas.set(nome, fetch(`${import.meta.env.BASE_URL.replace(/\/?$/, '/')}dados/${nome}.json`)
    .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
    .catch(e => { listas.delete(nome); throw e; }));
  return listas.get(nome);
}

/** @returns {{ dados: any, erro: boolean, repetir: () => void }} `ligado` = false não baixa nada */
export function useLista(nome, ligado = true) {
  const [r, setR] = useState({ nome: null, dados: null, erro: false });
  const [vez, setVez] = useState(0);
  useEffect(() => {
    if (!ligado) return;
    let vale = true;
    baixar(nome).then(dados => vale && setR({ nome, dados, erro: false }), () => vale && setR({ nome, dados: null, erro: true }));
    return () => { vale = false; };
  }, [nome, ligado, vez]);
  return { dados: r.nome === nome ? r.dados : null, erro: r.nome === nome && r.erro, repetir: () => { setR({ nome: null, dados: null, erro: false }); setVez(n => n + 1); } };
}
