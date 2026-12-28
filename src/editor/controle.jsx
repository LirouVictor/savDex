// O caminho da edição: cada "Pronto" junta uma mudança, a página passa a mostrar o save com elas, e nada chega ao arquivo
// antes de "Salvar no jogo". Carregado ao tocar no lápis, ou ao abrir um save que tem cópia do original guardada.

import { h } from 'preact';
import { t } from '../i18n.js';
import { montar } from '../pecas/montar.js';
import { downloadBlob } from '../ui/io.js';
import { apagarOriginal, guardarOriginal, lerOriginal } from '../ui/store.js';
import { comSufixo, escolherDeNovo, gravar, mesmosBytes } from './gravar.js';
import { editorDe } from './jogos.js';
import { comDinheiro, comPokemon, resumoDe } from './mudancas.js';
import { Aviso, EditarDinheiro, EditarPokemon, Faixa, Gravado, Original, Revisar } from './Telas.jsx';

const baixarBytes = (nome, bytes) => downloadBlob(nome, new Blob([bytes], { type: 'application/octet-stream' }));

/**
 * @param {{ estado: () => object, T: () => object, abrirJanela: (dlg: HTMLElement, quem: HTMLElement) => void, mostrar: (mudancas: object|null, bytes: Uint8Array|null) => Promise<void>,
 *   baixarDex: () => Promise, chaveDe: (bytes: ArrayBuffer) => Promise<string|null>, usou: () => void }} app
 *   `estado()` tem, além do save na tela: `buffer` (o arquivo aberto), `original` (o save lido dele), `mudancas`, `editado` e
 *   `arquivo` (o que main.js oferece: `ref`, `escolhe`, `escolher`, `trocar`, `atualizar` e `adotar`; null no save de exemplo)
 */
export function ligarEdicao(app) {
  const dlg = document.getElementById('edicao');
  const abrir = (peca, quem) => { montar(dlg, peca); if (!dlg.open) app.abrirJanela(dlg, quem); dlg.scrollTop = 0; };
  const fechar = () => dlg.close();
  const resumo = () => { const s = app.estado(); return resumoDe(s.original, s.mudancas, app.T()); };

  /** O navegador não acha mais o arquivo: a pessoa aponta para ele de novo, e a gravação segue de onde parou. */
  const apontar = () => {
    const s = app.estado();
    return escolherDeNovo({ chave: s.key, chaveDe: app.chaveDe, escolher: s.arquivo.escolher, trocar: s.arquivo.trocar });
  };

  /** Uma edição que o save não aceita (dados corrompidos, por exemplo) vira aviso, e não tela quebrada. */
  function editado(mudancas, quem) {
    try { return editorDe(app.T()).editar(new Uint8Array(app.estado().buffer), mudancas || {}, app.T()); } catch (e) {
      if (e.name !== 'SaveError') console.error(e);
      abrir(h(Aviso, { titulo: t('Editar save'), texto: e.name === 'SaveError' ? e.message : t('Não consegui editar este save.'), fechar }), quem);
      return null;
    }
  }
  async function juntar(mudancas, quem) {
    const bytes = editado(mudancas, quem);
    if (!bytes) return;
    fechar();
    const detalhe = document.getElementById('detail');
    if (detalhe.open) detalhe.close();
    await app.mostrar(mudancas, mudancas ? bytes : null);
  }

  function editarPokemon(m, quem) {
    if (!editado(null, quem)) return;
    const s = app.estado(), slot = m.slot, de = d => d.party.find(x => x.slot === slot);
    abrir(h(EditarPokemon, {
      original: de(s.original), atual: de(s.data), T: app.T(), janela: dlg, baixarDex: app.baixarDex, fechar,
      pronto: mudanca => juntar(comPokemon(s.mudancas, slot, mudanca), quem),
    }), quem);
  }
  function editarDinheiro(quem) {
    if (!editado(null, quem)) return;
    const s = app.estado(), original = s.original.summary.money.value;
    abrir(h(EditarDinheiro, { original, atual: s.data.summary.money.value, fechar, pronto: v => juntar(comDinheiro(s.mudancas, original, v), quem) }), quem);
  }

  function revisar(quem) {
    const s = app.estado(), { arquivo } = s, nome = s.fileName;
    const ref = () => arquivo && arquivo.ref();
    let ocupado = false, erro = null;
    const salvar = async () => {
      if (ocupado) return;
      ocupado = true; erro = null;
      desenhar();
      const feito = resumo(), antes = await lerOriginal(s.key);
      try {
        await gravar(ref(), {
          esperado: s.buffer, novo: s.editado,
          guardar: original => guardarOriginal(s.key, { name: nome, original, editado: s.editado.buffer, gravado: true, savedAt: Date.now() }),
        });
      } catch (e) {
        console.error(e);
        // Nada foi gravado: vale a cópia que já havia
        if (e.codigo !== 'estragou') await (antes ? guardarOriginal(s.key, antes) : apagarOriginal(s.key));
        ocupado = false; erro = e.codigo || 'outro';
        desenhar();
        return;
      }
      app.usou();
      s.mudancas = null;
      await arquivo.adotar(s.editado.buffer, nome);
      mostrarGravado(feito, quem);
    };
    const desenhar = () => abrir(h(Revisar, {
      resumo: resumo(), arquivo: nome, modo: !arquivo ? 'exemplo' : ref() ? 'grava' : 'baixa', podeEscolher: !!arquivo && arquivo.escolhe, baixado: !!s.baixado, erro, ocupado, fechar,
      salvar,
      escolher: arquivo && arquivo.escolhe ? async () => {
        const r = await apontar();
        if (r === null) return salvar();
        if (r) { erro = r; desenhar(); }
      } : null,
      baixar: async () => {
        const antes = await lerOriginal(s.key);
        // Baixar não mexe no arquivo: não troca a cópia de uma edição gravada nele
        if (!antes || !antes.gravado) await guardarOriginal(s.key, { name: nome, original: s.buffer, editado: s.editado.buffer, gravado: false, savedAt: Date.now() });
        baixarBytes(comSufixo(nome, 'editado'), s.editado);
        s.baixado = true;
        app.usou();
        desenhar();
      },
      descartar: async () => {
        if (!confirm(t('Descartar todas as mudanças?'))) return;
        fechar();
        await app.mostrar(null, null);
      },
      reabrir: () => { s.mudancas = null; fechar(); arquivo.atualizar(); },
      baixarOriginal: () => baixarOriginal(s.key),
    }), quem);
    desenhar();
  }

  const baixarOriginal = async key => { const c = await lerOriginal(key); if (c) baixarBytes(comSufixo(c.name, 'original'), c.original); };

  /** Devolve o original ao arquivo. @returns {Promise<string|null>} o código do erro; '' = a pessoa desistiu */
  async function desfazer() {
    const s = app.estado(), c = await lerOriginal(s.key), ref = s.arquivo.ref();
    if (!c) return 'outro';
    if (!ref) return 'sumiu';
    if (s.mudancas && !confirm(t('As mudanças que você ainda não salvou serão descartadas. Continuar?'))) return '';
    let atual, jogou = false;
    try {
      try { atual = await gravar(ref, { esperado: c.editado, novo: c.original }); } catch (e) {
        if (e.codigo !== 'mudou') throw e;
        if (!confirm(t('O arquivo mudou depois da edição, talvez porque você jogou. Desfazer volta ao save de antes e tira esse progresso dele. O savDex guarda a versão de agora, para você poder voltar. Continuar?'))) return '';
        jogou = true;
        atual = await gravar(ref, {
          esperado: c.editado, novo: c.original, mesmoMudado: true,
          guardar: agora => guardarOriginal(s.key, { name: c.name, original: agora, editado: c.original, gravado: true, savedAt: Date.now() }),
        });
      }
    } catch (e) {
      console.error(e);
      if (jogou && e.codigo !== 'estragou') await guardarOriginal(s.key, c);
      return e.codigo || 'outro';
    }
    if (!jogou && atual) await apagarOriginal(s.key);
    s.mudancas = null;
    await s.arquivo.adotar(c.original, s.fileName);
    return null;
  }
  /** Aponta para o arquivo e desfaz nele. */
  async function escolherEDesfazer() {
    const r = await apontar();
    return r === null ? desfazer() : r;
  }
  const desfeito = quem => abrir(h(Aviso, { titulo: t('Desfazer'), texto: t('Pronto: o arquivo voltou a ser o de antes da edição.'), fechar }), quem);

  function mostrarGravado(feito, quem, erro = null, ocupado = false) {
    const tentar = faz => async () => {
      mostrarGravado(feito, quem, null, true);
      const r = await faz();
      if (r === null) desfeito(quem); else mostrarGravado(feito, quem, r || null);
    };
    abrir(h(Gravado, {
      resumo: feito, erro, ocupado, fechar, baixarOriginal: () => baixarOriginal(app.estado().key),
      desfazer: tentar(desfazer), escolher: tentar(escolherEDesfazer),
    }), quem);
  }

  /** A faixa "Revisar" e o cartão com a cópia do original, na página. */
  async function mostrarNaPagina() {
    const s = app.estado(), faixa = document.getElementById('edicao-faixa');
    montar(faixa, s.mudancas ? h(Faixa, { n: resumo().n, revisar }) : null);
    document.body.classList.toggle('com-mudancas', !!s.mudancas);
    if (!s.arquivo) return;
    const c = await lerOriginal(s.key);
    if (app.estado() !== s) return;
    const el = document.getElementById('original-slot');
    if (!c || mesmosBytes(c.original, s.buffer)) { montar(el, null); return; } // o arquivo já é o de antes: nada a desfazer
    const tentar = async (quem, faz) => {
      desenhar(null, true);
      const r = await faz();
      if (r === null) desfeito(quem); else desenhar(r || null);
    };
    const desenhar = (erro = null, ocupado = false) => montar(el, h(Original, {
      copia: c, erro, ocupado, podeDesfazer: !!c.gravado && (!!s.arquivo.ref() || s.arquivo.escolhe), baixar: () => baixarOriginal(s.key),
      desfazer: e => { if (confirm(t('Voltar o arquivo ao que era antes da edição?'))) tentar(e.currentTarget, desfazer); },
      escolher: e => tentar(e.currentTarget, escolherEDesfazer),
      apagar: async () => {
        if (!confirm(t('Apagar a cópia do original? Depois disso não dá para desfazer a edição.'))) return;
        await apagarOriginal(s.key);
        montar(el, null);
      },
    }));
    desenhar();
  }

  return { editarPokemon, editarDinheiro, mostrarNaPagina };
}
