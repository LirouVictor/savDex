// O que as partes interativas da página dividem: o jogo escolhido e o save aberto. As duas coisas ficam só no aparelho.

import { useEffect, useState } from 'preact/hooks';
import { LISTA, jogoDoSave } from '../jogos.js';
import { rememberSave, loadRememberedSave } from '../../../src/ui/store.js';

const CHAVE_JOGO = 'dex-jogo', EXEMPLO = 'dex-exemplo', FECHADO = 'dex-sem-save';
const ler = (onde, k) => { try { return window[onde].getItem(k); } catch { return null; } };
const gravar = (onde, k, v) => { try { v == null ? window[onde].removeItem(k) : window[onde].setItem(k, v); } catch { /* armazenamento indisponível */ } };

function loja(inicial) {
  let valor = inicial;
  const ouvintes = new Set();
  return {
    get: () => valor,
    set: v => { valor = v; ouvintes.forEach(f => f(v)); },
    ouvir: f => { ouvintes.add(f); return () => ouvintes.delete(f); },
  };
}
const jogo = loja(null);
/** null = ainda não se sabe; { situacao: 'nenhum' | 'lendo' | 'erro' | 'aberto', … } */
const save = loja({ situacao: 'espera' });

let comecou = false;
function comecar() {
  if (comecou) return;
  comecou = true;
  const guardado = ler('localStorage', CHAVE_JOGO);
  if (LISTA.some(j => j.id === guardado)) jogo.set(guardado);
  reabrir();
}

/** Só depois de a página ficar pronta: o HTML gerado mostra sempre o primeiro jogo, e o do aparelho entra em seguida. */
function usarLoja(l, inicial) {
  const [v, setV] = useState(inicial);
  useEffect(() => { comecar(); setV(l.get()); return l.ouvir(setV); }, []);
  return v;
}

/**
 * O jogo escolhido entre os que têm dados nesta página.
 * @param {string[]} [disponiveis]
 * @returns {{ jogo: string, pedido: string|null }} `pedido` = o escolhido que não tem dados aqui
 */
export function useJogo(disponiveis = LISTA.map(j => j.id)) {
  const escolhido = usarLoja(jogo, null);
  const ok = escolhido && disponiveis.includes(escolhido);
  return { jogo: ok ? escolhido : disponiveis[0], pedido: escolhido && !ok ? escolhido : null };
}
export function escolherJogo(id) { gravar('localStorage', CHAVE_JOGO, id); jogo.set(id); }

export const useSave = () => usarLoja(save, { situacao: 'espera' });

async function abrir(bytes, nome, guardar) {
  save.set({ situacao: 'lendo' });
  try {
    const { lerSave } = await import('./ler-save.js');
    const s = await lerSave(bytes);
    if (guardar) await rememberSave({ name: nome, bytes });
    save.set({ situacao: 'aberto', ...s, jogo: jogoDoSave(s.gameId) });
    return true;
  } catch (e) {
    console.error(e);
    save.set({ situacao: 'erro', mensagem: e && e.name === 'SaveError' ? e.message : 'Não consegui ler este save.' });
    return false;
  }
}

/** Abre um arquivo e mostra o jogo dele. */
export async function abrirArquivo(arquivo) {
  gravar('sessionStorage', EXEMPLO, null);
  gravar('sessionStorage', FECHADO, null);
  if (await abrir(await arquivo.arrayBuffer(), arquivo.name, true) && save.get().jogo) escolherJogo(save.get().jogo);
}

export async function abrirExemplo() {
  gravar('sessionStorage', EXEMPLO, '1');
  gravar('sessionStorage', FECHADO, null);
  const { saveDeExemplo } = await import('./ler-save.js');
  if (await abrir(saveDeExemplo(), 'exemplo', false) && save.get().jogo) escolherJogo(save.get().jogo);
}

/** Fecha só nesta aba: a cópia guardada pelo app continua no aparelho. */
export function fecharSave() {
  gravar('sessionStorage', EXEMPLO, null);
  gravar('sessionStorage', FECHADO, '1');
  save.set({ situacao: 'nenhum' });
}

async function reabrir() {
  if (ler('sessionStorage', FECHADO)) return save.set({ situacao: 'nenhum' });
  if (ler('sessionStorage', EXEMPLO)) {
    const { saveDeExemplo } = await import('./ler-save.js');
    return abrir(saveDeExemplo(), 'exemplo', false);
  }
  const rec = await loadRememberedSave();
  if (!rec) return save.set({ situacao: 'nenhum' });
  await abrir(rec.bytes, rec.name, false);
}

const listas = new Map();
/** Lista de um jogo ("pokemon", "golpes"…), baixada uma vez por página. */
export function baixarLista(tipo, id) {
  const k = `${id}-${tipo}`;
  if (!listas.has(k)) listas.set(k, fetch(`${import.meta.env.BASE_URL.replace(/\/?$/, '/')}dados/${k}.json`)
    .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
    .catch(e => { listas.delete(k); throw e; }));
  return listas.get(k);
}

/** @returns {{ dados: any, erro: boolean, repetir: () => void }} `ligado` = false não baixa nada */
export function useLista(tipo, id, ligado = true) {
  const [r, setR] = useState({ k: null, dados: null, erro: false });
  const [vez, setVez] = useState(0);
  const k = `${id}-${tipo}`;
  useEffect(() => {
    if (!ligado) return;
    let vale = true;
    baixarLista(tipo, id).then(dados => vale && setR({ k, dados, erro: false }), () => vale && setR({ k, dados: null, erro: true }));
    return () => { vale = false; };
  }, [k, ligado, vez]);
  return { dados: r.k === k ? r.dados : null, erro: r.k === k && r.erro, repetir: () => { setR({ k: null, dados: null, erro: false }); setVez(n => n + 1); } };
}
