// Entrada leve: idioma, tema, abertura de arquivo e service worker.
// O parser, as tabelas e a renderização vêm em app.js, carregado sob demanda.

import { h } from 'preact';
import { installImageFallback, installIconFit } from './ui/sprites.js';
import { rememberSave, loadRememberedSave, forgetSave } from './ui/store.js';
import { t, getLang, loadLang, saveLang, locale } from './i18n.js';
import { raiz, raizDe } from './ui/raiz.js';
import { ligarConfig } from './pecas/Config.jsx';
import { montar } from './pecas/montar.js';
import { Erro, Pagina } from './Janelas.jsx';
import { NEWS_LATEST } from './pages/latest.js';
import { desenharInicio } from './Inicio.jsx';
import { contar, contarJogo, ligarContagem } from './uso/contar.js';
import { comecaNoInicio, inicioDepoisDeFora, reaberta } from './ui/abertura.js';

const $ = s => document.querySelector(s);
const loadApp = () => import('./app.js');

installImageFallback();
installIconFit();
ligarContagem();

// Idioma: fora do português, troca os textos fixos do index.astro (marcados com data-i18n) antes de mostrar a página.
const root = document.documentElement;
const norm = s => s.trim().replace(/\s+/g, ' ');
function applyStaticTexts() {
  root.lang = getLang() === 'pt' ? 'pt-BR' : getLang();
  if (getLang() === 'pt') return;
  document.querySelectorAll('a[href^="/dex/"]').forEach(a => { a.href = a.getAttribute('href').replace('/dex/', raiz()); });
  document.querySelectorAll('[data-i18n]').forEach(el => { el.innerHTML = t(norm(el.innerHTML)); });
  document.querySelectorAll('[data-i18n-attr]').forEach(el => {
    el.dataset.i18nAttr.split(',').forEach(a => el.setAttribute(a, t(norm(el.getAttribute(a) || ''))));
  });
}
// Configurações: a troca de idioma recarrega a página (o último save reabre sozinho)
const DEMO_FLAG = 'savdex-reopen-demo';
function trocarIdioma(l) {
  if (l === getLang()) return;
  saveLang(l);
  try { if (showingDemo) sessionStorage.setItem(DEMO_FLAG, '1'); } catch { /* sem armazenamento */ }
  location.reload();
}
// Ida à Dex geral (/dex/) e volta: abre a última página vista lá, e na volta o save reabre onde estava
const LUGAR = 'savdex-lugar', INICIO = '#inicio', FUNCIONA = '#funciona';
// As telas que tomam o lugar do save ou da tela inicial (mostrarFunciona)
const RECADOS = { '#bug': 'bug', '#ideia': 'ideia' }, ehTela = h => h === FUNCIONA || h in RECADOS;
let inicio = null;
const guardado = k => { try { return sessionStorage.getItem(k); } catch { return null; } };
function guardarLugar() {
  try {
    sessionStorage.setItem(LUGAR, JSON.stringify(inicio || { hash: location.hash, y: scrollY }));
    if (showingDemo) sessionStorage.setItem(DEMO_FLAG, '1');
  } catch { /* sem armazenamento */ }
}
$('#ir-dex').addEventListener('click', e => {
  const ultima = guardado('dex-ultima');
  if (ultima && raizDe(ultima) === raiz()) e.currentTarget.href = ultima;
  guardarLugar();
});
// A tela inicial também leva à Dex geral, e pode haver um save aberto por trás dela
$('#intro').addEventListener('click', e => { if (e.target.closest('a[href^="/dex/"]')) guardarLugar(); });
$('#intro').addEventListener('submit', guardarLugar, true);
const lerLugar = () => { try { return JSON.parse(guardado(LUGAR)); } catch { return null; } };
/** Chegou pelo "Save" da Dex (#save): o lugar em que o save estava, ou nulo. */
function voltaDaDex() {
  if (location.hash !== '#save') return null;
  const lugar = lerLugar();
  history.replaceState(null, '', location.pathname + location.search + (lugar ? lugar.hash : ''));
  mostrarFunciona();
  return lugar || { y: 0 };
}
const ready = loadLang().catch(e => console.error(e)).then(() => {
  applyStaticTexts();
  desenharInicio();
  ligarConfig($('#config'), { aoMudarIdioma: trocarIdioma });
  delete root.dataset.langWait;
});
let showingDemo = false;
// Referência ao arquivo do save (seletor do sistema), para reler a versão atualizada com um toque
let savedHandle = null;

// iPhone: a página ocupa a tela inteira e o CSS desconta as bordas (--safe-*). No Android, sem viewport-fit, o próprio
// navegador deixa a página fora das barras do sistema.
if (CSS.supports('-webkit-touch-callout', 'none')) document.querySelector('meta[name="viewport"]').content += ', viewport-fit=cover';


// Abrir arquivo
function showError(msg, pedir) {
  const dlg = $('#err');
  montar(dlg, h(Erro, { texto: msg, pedir, fechar: () => dlg.close() }));
  dlg.showModal();
}

function showSavedNote(name, savedAt) {
  const when = new Date(savedAt).toLocaleString(locale(), { dateStyle: 'short', timeStyle: 'short' });
  $('#saved-text').textContent = savedHandle
    ? t('Mostrando a cópia guardada de "{name}" (aberta em {when}). Se você jogou depois disso, toque em Atualizar para ler o arquivo de novo.', { name, when })
    : t('Mostrando a cópia guardada de "{name}" (aberta em {when}). Se você jogou depois disso, abra o .sav de novo para atualizar.', { name, when });
  $('#saved-open').textContent = savedHandle ? t('Atualizar') : t('Abrir save atualizado');
  $('#forget').classList.remove('hidden');
  $('#saved-note').classList.remove('hidden');
}

function showDemoNote() {
  $('#saved-text').textContent = t('Você está vendo um save de exemplo, com Pokémon fictícios. Abra o seu .sav para ver os seus.');
  $('#saved-open').textContent = t('Abrir meu save');
  $('#forget').classList.add('hidden');
  $('#saved-note').classList.remove('hidden');
}

// O que a edição de save (src/editor/) precisa do arquivo aberto
const noArquivo = {
  ref: () => savedHandle, escolhe: typeof window.showOpenFilePicker === 'function', atualizar: () => refreshSave(),
  escolher: async () => { try { return (await window.showOpenFilePicker({ id: 'save' }))[0]; } catch { return null; } },
  trocar: handle => { savedHandle = handle; },
  /** O arquivo passou a ter estes bytes: a página e a cópia guardada acompanham. */
  adotar: async (bytes, name) => {
    await openBytes(bytes, name, { fica: true });
    await rememberSave({ name, bytes, handle: savedHandle || undefined });
  },
};

/**
 * Abre um save a partir dos bytes.
 * @param {ArrayBuffer} buf
 * @param {string} name
 * @param {{ fromCopy?: number, demo?: boolean, fica?: boolean, sozinho?: boolean }} [opts] fromCopy = data em que a cópia
 *   guardada foi feita; fica = não rola ao topo; sozinho = reaberto pelo site, sem a pessoa pedir: não sai da tela inicial
 */
async function openBytes(buf, name, opts = {}) {
  await ready;
  const app = await loadApp();
  const data = await app.openSave(buf, name, { history: !opts.demo, arquivo: opts.demo ? null : noArquivo });
  if (opts.demo) contar('funcao:exemplo'); else contarJogo(data.game.id);
  showingDemo = !!opts.demo;
  jogoAberto = data.game.name;
  // "Trocar save" na aba "Seu save funciona?" ou na tela inicial
  if (!opts.sozinho && (inicio || ehTela(location.hash))) { if (inicio) inicio = { hash: '', y: 0 }; location.hash = ''; }
  $('#intro').classList.add('hidden');
  $('#reopen').classList.remove('hidden');
  if (opts.fromCopy) showSavedNote(name, opts.fromCopy);
  else if (opts.demo) showDemoNote();
  else $('#saved-note').classList.add('hidden');
  if (!opts.fica && !(opts.sozinho && inicio)) scrollTo(0, 0); // aberto por trás da tela inicial, não tira a pessoa do lugar
}

/**
 * @param {File} file
 * @param {FileSystemFileHandle} [handle] referência ao arquivo, quando escolhido pelo seletor do sistema
 * @param {boolean} [sozinho] ver openBytes
 */
async function load(file, handle, sozinho) {
  const anterior = savedHandle;
  try {
    if (!$('#out').classList.contains('hidden') && (await loadApp()).temMudancas() && !confirm(t('As mudanças que você ainda não salvou serão descartadas. Continuar?'))) return;
    const buf = await file.arrayBuffer();
    savedHandle = handle || null; // antes de abrir: a página já mostra se dá para gravar nele
    await openBytes(buf, file.name, { sozinho });
    // Guarda uma cópia para abrir automaticamente na próxima visita (só neste aparelho)
    // e, se houver, a referência ao arquivo para reler a versão atualizada sem escolher de novo.
    rememberSave({ name: file.name, bytes: buf, handle: savedHandle || undefined });
  } catch (e) {
    savedHandle = anterior;
    console.error(e);
    contar('arquivo:nao-abriu');
    showError(e && e.name === 'SaveError'
      ? e.message
      : t('Não consegui ler este arquivo. Confira se é o .sav (ou .sps) de um jogo suportado e tente de novo.'), () => pedirJogo(file));
    if ($('#out').classList.contains('hidden')) $('#intro').classList.remove('hidden');
  }
}

// Save de exemplo: montado na hora (Pokémon fictícios); não fica guardado como "último save"
async function openDemo(volta, sozinho) {
  try {
    const app = await loadApp();
    await openBytes(await app.demoBytes(), t('exemplo-savdex.sav'), { demo: true, sozinho });
    if (volta) scrollTo(0, volta.y);
  } catch (e) {
    console.error(e);
    showError(t('Não consegui abrir o save de exemplo.'));
  }
}
$('#demo').addEventListener('click', () => openDemo());

$('#forget').addEventListener('click', async () => {
  await (await loadApp()).esquecer();
  await forgetSave();
  savedHandle = null;
  $('#saved-note').classList.add('hidden');
  $('#out').classList.add('hidden');
  montar($('#out'), null);
  $('#reopen').classList.add('hidden');
  $('#dex-open').hidden = true;
  document.body.classList.remove('dex-mode');
  $('#intro').classList.remove('hidden');
  showingDemo = false;
  scrollTo(0, 0);
});

// Save recebido pelo menu "Compartilhar" do Android (o service worker guarda; ver sw-template.js).
const SHARE_CACHE = 'qsv-share';
const SHARE_KEY = './shared-save';
async function takeSharedSave() {
  if (!new URLSearchParams(location.search).has('shared')) return null;
  history.replaceState(null, '', location.pathname);
  try {
    const cache = await caches.open(SHARE_CACHE);
    const res = await cache.match(SHARE_KEY);
    if (!res) return null;
    await cache.delete(SHARE_KEY);
    const name = decodeURIComponent(res.headers.get('x-file-name') || 'save.sav');
    return new File([await res.blob()], name);
  } catch {
    return null;
  }
}

// Abre o save compartilhado; se não houver, o exemplo (se estava aberto antes de trocar o idioma)
// ou a cópia do último save, se houver.
ready.then(takeSharedSave).then(async shared => {
  if (shared) return load(shared);
  const volta = voltaDaDex();
  let demo = false;
  try { demo = sessionStorage.getItem(DEMO_FLAG) === '1'; sessionStorage.removeItem(DEMO_FLAG); } catch { /* sem armazenamento */ }
  if (demo) return openDemo(volta, true);
  const saved = await loadRememberedSave();
  if (!saved && volta) $('#drop').scrollIntoView({ block: 'center' }); // sem save guardado: direto no botão de abrir
  if (!saved || !$('#out').classList.contains('hidden')) return;
  savedHandle = saved.handle || null;
  // Com a permissão ainda valendo (o Chrome do computador a mantém no app instalado), lê o arquivo
  // atual sozinho se ele mudou depois da cópia; sem ela, abre a cópia e o botão Atualizar relê.
  if (savedHandle) {
    try {
      if ((await savedHandle.queryPermission({ mode: 'read' })) === 'granted') {
        const file = await savedHandle.getFile();
        if (file.lastModified > saved.savedAt) return load(file, savedHandle, true);
      }
    } catch { /* arquivo movido ou sem permissão: fica a cópia */ }
  }
  openBytes(saved.bytes, saved.name, { fromCopy: saved.savedAt, sozinho: true }).then(() => { if (volta) scrollTo(0, volta.y); }).catch(() => forgetSave());
});

// Seletor do sistema (File System Access; Chrome do Android 132+ e do computador): o app guarda a
// referência ao arquivo escolhido e, nas próximas visitas, relê o .sav atualizado com um toque, sem
// procurar o arquivo de novo. Sem a API, os botões continuam abrindo o <input type="file">.
async function pickFile() {
  let handle;
  try {
    [handle] = await window.showOpenFilePicker({ id: 'save' });
  } catch (e) {
    if (e && e.name !== 'AbortError') $('#file').click();
    return;
  }
  let file;
  try { file = await handle.getFile(); } catch { return showError(t('Não consegui ler este arquivo. Confira se é o .sav (ou .sps) de um jogo suportado e tente de novo.')); }
  await load(file, handle);
}

// Relê o arquivo guardado (botão Atualizar). Pede a permissão de leitura de novo, se o navegador pedir.
async function refreshSave() {
  const handle = savedHandle;
  let file;
  try {
    if ((await handle.queryPermission({ mode: 'read' })) !== 'granted'
      && (await handle.requestPermission({ mode: 'read' })) !== 'granted') return;
    file = await handle.getFile();
  } catch {
    savedHandle = null;
    return showError(t('Não consegui ler o arquivo de novo (ele pode ter sido movido ou renomeado). Escolha o .sav outra vez.'));
  }
  await load(file, handle);
}

if (typeof window.showOpenFilePicker === 'function') {
  // Captura: roda antes do clique abrir o <input>; os outros ouvintes (fechar o aviso de erro) continuam.
  document.addEventListener('click', e => {
    const label = e.target instanceof Element && e.target.closest('label[for="file"]');
    if (!label) return;
    e.preventDefault();
    if (label.id === 'saved-open' && savedHandle && !showingDemo) refreshSave();
    else pickFile();
  }, true);
}

$('#file').addEventListener('change', e => {
  const f = e.target.files && e.target.files[0];
  if (f) load(f);
  e.target.value = '';
});

// Privacidade, Termos de uso e Novidades: janelas abertas pelos links do rodapé (#privacidade…),
// com os textos carregados só na hora. O endereço com # abre a janela direto.
const PAGES = ['privacidade', 'termos', 'novidades'];
const NEWS_SEEN = 'news-seen';
function syncNewsMark() {
  let seen = '';
  try { seen = localStorage.getItem(NEWS_SEEN) || ''; } catch { /* sem armazenamento */ }
  $('.news-link').classList.toggle('new', seen < NEWS_LATEST);
}
async function openPage(id) {
  const dlg = $('#page');
  const { page } = await import('./pages/content.js');
  const p = page(id, getLang());
  if (!p) return;
  montar(dlg, h(Pagina, { titulo: p.title, html: p.html, fechar: () => dlg.close() }));
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
  if (id === 'novidades') {
    try { localStorage.setItem(NEWS_SEEN, NEWS_LATEST); } catch { /* sem armazenamento */ }
    syncNewsMark();
  }
}
const pageFromHash = () => { const id = location.hash.slice(1); if (PAGES.includes(id)) openPage(id); };
$('#page').addEventListener('close', () => {
  if (PAGES.includes(location.hash.slice(1))) history.replaceState(null, '', location.pathname + location.search + (inicio ? INICIO : ''));
});
addEventListener('hashchange', pageFromHash);
ready.then(() => { syncNewsMark(); pageFromHash(); });

// Tela inicial (#inicio, o logo): aparece por cima do save aberto, que continua como estava. `inicio` guarda o lugar em que
// ele ficou; as janelas do rodapé e "Seu save funciona?" abrem de lá e voltam para lá.
function mostrarInicio(e) {
  const h = location.hash, fica = PAGES.includes(h.slice(1)) || ehTela(h);
  if (h === INICIO && !inicio) {
    inicio = $('#out').classList.contains('hidden') && lerLugar() || { hash: e?.oldURL ? new URL(e.oldURL).hash : '', y: scrollY };
    scrollTo(0, 0);
  } else if (h !== INICIO && !fica && inicio) {
    const { y } = inicio;
    inicio = null;
    document.body.classList.remove('inicio-mode');
    scrollTo(0, y);
  }
  document.body.classList.toggle('inicio-mode', !!inicio && !ehTela(h));
  if (inicio) $('#ir-save').removeAttribute('aria-current'); else $('#ir-save').setAttribute('aria-current', 'page');
}
// Na volta (popstate), antes de a Dex do jogo medir a rolagem; na ida, depois de ela ter fechado
addEventListener('popstate', () => { if (inicio) mostrarInicio(); });
addEventListener('hashchange', mostrarInicio);
if (comecaNoInicio({ tipo: performance.getEntriesByType('navigation')[0]?.type, reaberta: reaberta(), hash: location.hash, busca: location.search })) {
  // "Save" ainda leva à aba da Dex do jogo em que a pessoa estava
  try { sessionStorage.setItem(LUGAR, JSON.stringify({ hash: location.hash.startsWith('#dex') ? location.hash : '', y: 0 })); } catch { /* sem armazenamento */ }
  history.replaceState(null, '', location.pathname + INICIO);
}
mostrarInicio();
inicioDepoisDeFora(() => { if (!ehTela(location.hash)) location.hash = INICIO; });
$('#marca').addEventListener('click', () => { if (location.hash === INICIO) scrollTo(0, 0); });
for (const s of ['#ir-save', '#voltar-save']) $(s).addEventListener('click', e => {
  e.preventDefault();
  if (!inicio) return;
  if (inicio.hash) { location.hash = inicio.hash; return; }
  history.pushState(null, '', location.pathname + location.search); // com location.hash = '', o navegador rolaria ao topo
  mostrarInicio();
});

// "Seu save funciona?" (#funciona): confere um save ou uma ROM aqui mesmo e, se o jogo não abrir, monta o pedido de suporte.
// É um endereço com # porque o service worker responde a página inicial em toda navegação fora de /dex/.
// "Relatar um bug" (#bug) e "Sugerir um recurso" (#ideia) usam o mesmo espaço.
let arquivoDoPedido = null, soltarNoPedido = null, jogoAberto = '';
/** De onde a pessoa veio para relatar um bug: { lugar, volta }. Da tela inicial, o lugar fica vazio: o erro foi em outra parte. */
function origem(e) {
  if (e?.oldURL) {
    const h = new URL(e.oldURL).hash;
    if (inicio || $('#out').classList.contains('hidden')) return { lugar: null, volta: inicio ? INICIO : '#' };
    if (!ehTela(h) && !PAGES.includes(h.slice(1))) return { lugar: h || 'save', volta: h || '#' };
  } else {
    const pagina = guardado('bug-de');
    if (pagina && raizDe(pagina)) return { lugar: pagina.split('?')[0], volta: pagina };
  }
  return { lugar: null, volta: inicio ? INICIO : '#' };
}
async function mostrarFunciona(e) {
  const el = $('#funciona'), tela = location.hash, abrir = ehTela(tela);
  document.body.classList.toggle('funciona-mode', abrir);
  el.hidden = !abrir;
  if (!abrir) { montar(el, null); soltarNoPedido = null; return; }
  if (tela in RECADOS) {
    const { lugar, volta } = origem(e);
    soltarNoPedido = null;
    try {
      const { Recado } = await import('./pedido/Recado.jsx');
      if (location.hash !== tela) return;
      montar(el, h(Recado, { tipo: RECADOS[tela], jogo: lugar?.startsWith('/dex/') ? '' : jogoAberto, lugar, volta }));
    } catch (erro) { semTela(el, erro); }
    scrollTo(0, 0);
    return;
  }
  const arquivo = arquivoDoPedido;
  arquivoDoPedido = null;
  try {
    const { Funciona } = await import('./pedido/Tela.jsx');
    if (location.hash !== FUNCIONA) return;
    contar('funcao:funciona');
    montar(el, h(Funciona, {
      arquivo, volta: inicio ? INICIO : '#',
      conferirSave: async buf => (await loadApp()).conferirSave(buf),
      abrirSave: file => { location.hash = ''; load(file); },
      receber: f => { soltarNoPedido = f; },
    }));
  } catch (erro) { semTela(el, erro); }
  scrollTo(0, 0);
}
function semTela(el, erro) {
  console.error(erro);
  el.textContent = t('Não consegui abrir esta parte. Confira a internet e tente de novo.');
}
function pedirJogo(file) {
  arquivoDoPedido = file;
  location.hash = FUNCIONA;
}
addEventListener('hashchange', mostrarFunciona);
ready.then(() => mostrarFunciona());

const drop = $('#drop');
['dragenter', 'dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach(t => drop.addEventListener(t, () => drop.classList.remove('over')));
// Soltar o arquivo em qualquer lugar da página (inclusive na área acima) abre o save
addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', e => { e.preventDefault(); const f = e.dataTransfer && e.dataTransfer.files[0]; if (f) (soltarNoPedido || load)(f); });

// Pré-carrega o resto do app quando o navegador estiver ocioso (fica pronto e entra no cache offline).
(window.requestIdleCallback || (cb => setTimeout(cb, 1500)))(() => loadApp());

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
