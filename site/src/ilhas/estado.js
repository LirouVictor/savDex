// O que as partes interativas da página dividem: a geração escolhida, que fica só no aparelho, e as listas baixadas.

import { useEffect, useMemo, useState } from 'preact/hooks';
import { ATUAL, GERACOES } from '../geracoes.js';
import { COM_TEXTO } from '../chave.js';
import { raiz } from '../../../src/ui/raiz.js';

// A geração dos valores nas páginas e a que filtra as listas. Só a escolha na lista muda as duas: ver o Charizard na
// geração 1 não pode deixar a lista filtrada na volta.
const CHAVE = 'dex-geracao', CHAVE_LISTA = 'dex-lista';
let geracao = null, daLista = null;
const ouvintes = new Set();
const valida = g => GERACOES.some(x => x.g === g);
const avisar = () => ouvintes.forEach(f => f());
const guardar = (k, g) => { try { if (g) localStorage.setItem(k, String(g)); else localStorage.removeItem(k); } catch { /* armazenamento indisponível */ } };
const ler = k => { try { const g = Number(localStorage.getItem(k)); return valida(g) ? g : null; } catch { return null; } };

let comecou = false;
function comecar() {
  if (comecou) return;
  comecou = true;
  // O link pode trazer a geração (?geracao=3); sem ela, vale a última escolhida neste aparelho
  const g = Number(new URLSearchParams(location.search).get('geracao'));
  if (valida(g)) { guardar(CHAVE, g); guardar(CHAVE_LISTA, g); }
  geracao = ler(CHAVE) || (valida(g) ? g : null);
  daLista = ler(CHAVE_LISTA) || (valida(g) ? g : null);
}
function useOuvir(valor) {
  const [v, set] = useState(null);
  useEffect(() => { comecar(); const f = () => set(valor()); f(); ouvintes.add(f); return () => { ouvintes.delete(f); }; }, []);
  return v;
}

/**
 * A geração dos valores numa página, entre as que têm dados nela. O HTML gerado mostra sempre a mais recente, e a do
 * aparelho entra depois que a página fica pronta.
 * @param {number[]} disponiveis da mais nova para a mais velha
 * @returns {{ g: number, pedida: number|null }} `pedida` = a escolhida que não tem dados aqui
 */
export function useGeracao(disponiveis) {
  const escolhida = useOuvir(() => geracao);
  const ok = escolhida != null && disponiveis.includes(escolhida);
  return { g: ok ? escolhida : disponiveis[0] ?? ATUAL, pedida: escolhida != null && !ok ? escolhida : null };
}
/** A geração que filtra as listas. `so` = null é "Todas", com os valores da mais recente. */
export function useGeracaoDaLista() {
  const so = useOuvir(() => daLista);
  return { g: so ?? ATUAL, so };
}
function limparEndereco() {
  const u = new URL(location.href);
  if (u.searchParams.has('geracao')) { u.searchParams.delete('geracao'); history.replaceState(history.state, '', u); }
}
export function escolherGeracao(g) {
  geracao = g; guardar(CHAVE, g); limparEndereco(); avisar();
}
/** @param {number|null} g null = todas */
export function escolherGeracaoDaLista(g) {
  daLista = g; guardar(CHAVE_LISTA, g); escolherGeracao(g);
}

/** Os dados da página chegam como texto: em listas grandes, o formato do Astro ocuparia o triplo. */
export const useDados = json => useMemo(() => JSON.parse(json), [json]);

/** Guarda a ordem da lista em que a pessoa tocou, para o anterior e o próximo seguirem os filtros dela. Cada item é o endereço; nos Pokémon, "endereço~sprite~número". */
export function guardarOrdem(tipo, urls) {
  try { sessionStorage.setItem(`dex-ordem-${tipo}`, urls.join(' ')); } catch { /* armazenamento indisponível */ }
}
/** @returns {[string|null, string|null, number, number]} anterior, próximo (como guardarOrdem recebeu), posição e total */
export function useVizinhos(tipo, url, daPagina) {
  const [v, setV] = useState(daPagina);
  useEffect(() => {
    let l = [];
    try { l = (sessionStorage.getItem(`dex-ordem-${tipo}`) || '').split(' '); } catch { /* armazenamento indisponível */ }
    const i = l.findIndex(x => x.split('~')[0] === url);
    if (i >= 0) setV([l[i - 1] || null, l[i + 1] || null, i + 1, l.length]);
  }, []);
  return v;
}

const listas = new Map();
/** Uma lista ("g3-golpes", "nomes"), baixada uma vez por página. */
function baixar(nome) {
  if (!listas.has(nome)) listas.set(nome, fetch(`${COM_TEXTO.test(nome) ? raiz() : raiz('pt')}dados/${nome}.json`)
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
