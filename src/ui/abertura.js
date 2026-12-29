// Abrir o savDex começa sempre na tela inicial. Recarregar, voltar de uma página do site e link direto ficam onde estão.

/**
 * O navegador reabriu a aba de antes, sem a pessoa pedir esta página. Ele diz "back_forward", como no botão Voltar, mas só
 * no Voltar há uma página do site de onde se veio. Navegador sem `navigation.activation` fica como está: não dá para saber.
 * Vai também, como texto, no <head> da Dex geral (Base.astro): não pode usar nada de fora dela.
 */
export function reaberta() {
  const nav = performance.getEntriesByType('navigation')[0], ativacao = window.navigation && window.navigation.activation;
  return !!nav && nav.type === 'back_forward' && !!ativacao && !ativacao.from;
}

/** A página do save deve começar na tela inicial? As abas da Dex do jogo (#dex…) não são link direto: dependem do save guardado. */
export function comecaNoInicio({ tipo, reaberta, hash, busca }) {
  if (reaberta) return hash !== '#inicio';
  return tipo === 'navigate' && !new URLSearchParams(busca).has('shared') && (!hash || /^#dex(-|$)/.test(hash));
}

const FORA = 30 * 60e3;
/**
 * No app instalado, tocar no ícone com ele ainda na memória só mostra a tela de antes. Depois de um bom tempo fora, isso conta
 * como abrir de novo. No navegador não: ali, voltar a uma aba não é abrir o site.
 * @param {() => void} irAoInicio não é chamada com uma janela aberta nem com alguém escrevendo
 */
export function inicioDepoisDeFora(irAoInicio) {
  let saiu = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { saiu = Date.now(); return; }
    const fora = saiu && Date.now() - saiu;
    saiu = 0;
    if (fora < FORA || !matchMedia('(display-mode: standalone)').matches) return;
    if (document.querySelector('dialog[open]') || document.activeElement?.matches('input, textarea')) return;
    irAoInicio();
  });
}
