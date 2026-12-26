// Configurações: estilo do visual, tema e idioma. A mesma janela abre no save (src/main.js) e na Dex geral (Dex.astro),
// e a escolha fica neste aparelho. O estilo e o tema salvos entram antes da primeira pintura, pelo script do <head>.

import { t, getLang } from '../i18n.js';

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
  dispatchEvent(new Event('savdex-estilo'));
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

const opcao = (nome, valor, texto, atual, extra = '') => `<label class="cfg-op"><input type="radio" name="cfg-${nome}" value="${valor}"${valor === atual ? ' checked' : ''}>
      <span>${extra}${texto}</span></label>`;
const grupo = (titulo, itens, dica = '') => `<fieldset class="cfg"><legend>${titulo}</legend><div class="cfg-ops" style="--n:${itens.length}">${itens.join('')}</div>${dica ? `<p class="hint">${dica}</p>` : ''}</fieldset>`;

/**
 * HTML da janela.
 * @param {{ estilo: string, tema: string, idioma: string|null }} a idioma = null na Dex geral, que só existe em português
 */
export function configHtml({ estilo, tema, idioma }) {
  return `<button class="btn btn-ghost btn-icon close" type="button" data-close aria-label="${t('Fechar')}">✕</button>
    <h2 class="pixel" id="cfg-title">${t('Configurações')}</h2>
    ${grupo(t('Estilo'), [
    opcao('estilo', 'pixelado', t('Pixelado'), estilo, '<b class="cfg-am cfg-px" aria-hidden="true">Dex</b>'),
    opcao('estilo', 'redondo', t('Arredondado'), estilo, '<b class="cfg-am cfg-rd" aria-hidden="true">Dex</b>'),
  ])}
    ${grupo(t('Tema'), [opcao('tema', 'sistema', t('Do aparelho'), tema), opcao('tema', 'light', t('Claro'), tema), opcao('tema', 'dark', t('Escuro'), tema)])}
    ${idioma
    ? grupo(t('Idioma'), [opcao('idioma', 'pt', 'Português', idioma), opcao('idioma', 'en', 'English', idioma)], t('Vale para a parte do save. A Dex geral ainda só existe em português.'))
    : grupo(t('Idioma'), [], t('A Dex geral ainda só existe em português. O idioma da parte do save muda nas configurações de lá.'))}
    <p class="hint">${t('As escolhas ficam só neste aparelho.')}</p>`;
}

/** Liga o botão da engrenagem. @param {{ aoMudarIdioma?: (l: string) => void }} [op] sem ela, a janela não oferece idioma */
export function ligarConfig(botao, { aoMudarIdioma } = {}) {
  corDaBarra();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', corDaBarra);
  let dlg = null;
  botao.addEventListener('click', () => {
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.className = 'win sheet page-sheet cfg-sheet';
      dlg.setAttribute('aria-labelledby', 'cfg-title');
      document.body.append(dlg);
      dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
      dlg.addEventListener('change', e => {
        const { name, value } = e.target;
        if (name === 'cfg-estilo') mudarEstilo(value);
        else if (name === 'cfg-tema') mudarTema(value);
        else if (name === 'cfg-idioma') aoMudarIdioma(value);
      });
    }
    dlg.innerHTML = configHtml({ estilo: estiloSalvo(), tema: temaSalvo(), idioma: aoMudarIdioma ? getLang() : null });
    dlg.showModal();
  });
}
