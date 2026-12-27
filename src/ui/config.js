// As escolhas das Configurações (a janela é src/pecas/Config.jsx): estilo e tema, guardados neste aparelho. Os salvos entram
// antes da primeira pintura, pelo script do <head>.

import { trocouIdioma } from '../i18n.js';

export const ESTILOS = ['pixelado', 'redondo'];
export const TEMAS = ['sistema', 'light', 'dark'];

const ler = (k, validos) => { try { const v = localStorage.getItem(k); return validos.includes(v) ? v : validos[0]; } catch { return validos[0]; } };
// O primeiro valor é o padrão: não fica guardado
const guardar = (k, v, validos) => { try { if (v === validos[0]) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* armazenamento indisponível */ } };

export const estiloSalvo = () => ler('estilo', ESTILOS);
export const temaSalvo = () => ler('theme', TEMAS);

/** Marca a escolha no <html>, de onde o CSS lê. O padrão fica sem marca. */
function marcar(nome, v, validos, r = document.documentElement) {
  if (v === validos[0]) delete r.dataset[nome]; else r.dataset[nome] = v;
}
export function mudarEstilo(v) {
  guardar('estilo', v, ESTILOS);
  marcar('estilo', v, ESTILOS);
  corDaBarra();
}
export function mudarTema(v) {
  guardar('theme', v, TEMAS);
  marcar('theme', v, TEMAS);
  corDaBarra();
}

/** A barra do navegador acompanha a do site, que muda com o estilo e o tema. */
export function corDaBarra() {
  const cor = getComputedStyle(document.documentElement).getPropertyValue('--top-bg').trim();
  if (cor) document.querySelectorAll('meta[name="theme-color"]').forEach(m => { m.content = cor; });
}

/** Põe na página o que está guardado. */
export function reaplicar() {
  marcar('estilo', estiloSalvo(), ESTILOS);
  marcar('theme', temaSalvo(), TEMAS);
  corDaBarra();
}

/**
 * O que foi trocado em outra tela entra nesta, que o navegador pode ter guardado como estava, sem passar de novo pelo
 * script do <head>. Cada navegador avisa de um jeito: o Chrome manda `pageshow` ao voltar; os que deixam a tela anterior
 * viva por baixo, em outra aba ou outra WebView, só dizem que ela apareceu ou que o guardado mudou.
 */
export function acompanharEscolhas() {
  const conferir = () => {
    reaplicar();
    // O idioma vem no texto da página: só recarregando. Sem internet ela pode não estar guardada, e fica como estava
    if (document.visibilityState === 'visible' && trocouIdioma() && navigator.onLine !== false) location.reload();
  };
  for (const e of ['pageshow', 'focus', 'storage']) addEventListener(e, conferir);
  document.addEventListener('visibilitychange', conferir);
}
