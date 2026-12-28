// "Seu save funciona?": confere um save ou uma ROM no aparelho e, se o jogo ainda não abre, manda um pedido de suporte só
// com os dados que aparecem na tela. Quem recebe é functions/api/pedidos.js. Carregada ao abrir (src/main.js).

import { useEffect, useRef, useState } from 'preact/hooks';
import { t, getLang, num } from '../i18n.js';
import { Desenho } from '../pecas/base.jsx';
import { COMECO, MAX_SAVE, MAX_SHA, chaveDoJogo, compactado, consoleDoSave, jaAbre, lerRom, palpite, pareceSave, sha1 } from './arquivo.js';

const FEITOS = 'pedidos-feitos';
const feitos = () => { try { return JSON.parse(localStorage.getItem(FEITOS)) || []; } catch { return []; } };
const anotar = chave => { try { localStorage.setItem(FEITOS, JSON.stringify([...new Set([...feitos(), chave])].slice(-100))); } catch { /* sem armazenamento */ } };

/** O que se sabe do arquivo: { nome, tamanho, rom } ou { nome, tamanho, save | erro }. */
export async function examinar(file, conferirSave) {
  const base = { file, nome: file.name, tamanho: file.size };
  const comeco = new Uint8Array(await file.slice(0, COMECO).arrayBuffer());
  if (compactado(comeco)) return { ...base, recusado: t('Este arquivo está compactado. Extraia o save ou a ROM de dentro dele e escolha de novo.') };
  const rom = lerRom(comeco, file.size);
  if (rom) return { ...base, rom: { ...rom, sha1: file.size <= MAX_SHA ? await sha1(await file.arrayBuffer()) : '' } };
  if (file.size > MAX_SAVE) return { ...base, recusado: t('Este arquivo é grande demais para um save, e não reconheci uma ROM nele.') };
  try {
    return { ...base, save: await conferirSave(await file.arrayBuffer()) };
  } catch (e) {
    if (e?.name !== 'SaveError') console.error(e);
    if (!pareceSave(file.size)) return { ...base, recusado: t('Este arquivo não parece um save nem uma ROM de GBA, DS ou Game Boy.') };
    return { ...base, erro: e?.desconhecido ? t('Este save não é de um jogo suportado.') : e?.name === 'SaveError' ? e.message : t('Não consegui ler este save.') };
  }
}

/** O que vai no pedido: só o que a tela mostra. O nome do arquivo fica de fora. */
export const montarPedido = ({ jogo, versao, pagina }, { save, rom }) => ({
  jogo: jogo.trim(), versao: versao.trim(), pagina: pagina.trim(), idioma: getLang(),
  ...(rom ? { console: rom.rom.console, tamanho: rom.tamanho, codigo: rom.rom.codigo, base: rom.rom.base, titulo: rom.rom.titulo, sha1: rom.rom.sha1 }
    : save ? { console: consoleDoSave(save.tamanho), tamanho: save.tamanho } : {}),
});

const ERROS = {
  muitos: () => t('Já recebemos muitos pedidos daqui hoje. Tente de novo amanhã.'),
  jogo: () => t('Escreva o nome do jogo.'),
  rede: () => t('Não deu para enviar. Confira a internet e tente de novo.'),
  outro: () => t('Os pedidos estão fora do ar agora. Tente de novo mais tarde.'),
};
async function enviar(pedido) {
  let r;
  try { r = await fetch('/api/pedidos', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(pedido) }); } catch { return 'rede'; }
  // A página inicial pode responder no lugar da função (servidor local): só vale o "ok" dela
  const j = await r.json().catch(() => null);
  return r.ok && j?.ok ? null : ERROS[j?.erro] ? j.erro : 'outro';
}

const Resultado = ({ icone, classe = '', titulo, children }) => <div class={`f-res ${classe}`}><Desenho id={icone} px={32} /><h2 class="pixel">{titulo}</h2><p>{children}</p></div>;
const Dado = ({ k, todo, children }) => (children ? <div class={todo ? 'f-todo' : undefined}><dt>{k}</dt><dd>{children}</dd></div> : null);
const Campo = ({ nome, nota, valor, mudar, ...resto }) => <label class="f-campo"><span>{nome}{nota ? <> <small>{nota}</small></> : null}</span><input value={valor} onInput={e => mudar(e.currentTarget.value)} autocomplete="off" {...resto} /></label>;

/** Os dados tirados do arquivo, que vão junto com o pedido. */
const Dados = ({ save, rom }) => (rom ? (
  <dl class="facts-grid f-dados">
    <Dado k={t('Console')}>{rom.rom.console}</Dado><Dado k={t('Base')}>{rom.rom.base}</Dado>
    <Dado k={t('Código do jogo')}>{rom.rom.codigo}</Dado><Dado k={t('Título na ROM')}>{rom.rom.titulo}</Dado>
    <Dado k={t('Tamanho')} todo>{t('{n} bytes', { n: num(rom.tamanho) })}</Dado>
    <Dado k="SHA-1" todo>{rom.rom.sha1}</Dado>
  </dl>
) : save ? (
  <dl class="facts-grid f-dados">
    <Dado k={t('Tamanho')}>{t('{n} bytes', { n: num(save.tamanho) })}</Dado><Dado k={t('Console, pelo tamanho')}>{consoleDoSave(save.tamanho)}</Dado>
  </dl>
) : null);

export function Formulario({ save, rom, inicial, escolher, aoEnviar }) {
  const [campos, setCampos] = useState({ jogo: '', versao: '', pagina: '', ...inicial }), [estado, setEstado] = useState(null);
  const site = useRef(null), mudar = k => v => setCampos(c => ({ ...c, [k]: v }));
  // A ROM que chega depois do save completa o que ficou em branco, sem apagar o que a pessoa escreveu
  useEffect(() => { setCampos(c => ({ ...c, jogo: c.jogo || inicial.jogo, versao: c.versao || inicial.versao })); }, [inicial.jogo, inicial.versao]);
  const mandar = async e => {
    e.preventDefault();
    const chave = chaveDoJogo(campos.jogo);
    if (chave.length < 2) return setEstado('jogo');
    if (feitos().includes(chave)) return aoEnviar(campos, true);
    setEstado('enviando');
    const erro = await enviar({ ...montarPedido(campos, { save, rom }), site: site.current.value });
    if (erro) return setEstado(erro);
    anotar(chave);
    aoEnviar(campos, false);
  };
  return (
    <form class="f-form" onSubmit={mandar}>
      <div class="f-dois"><Campo nome={t('Jogo')} valor={campos.jogo} mudar={mudar('jogo')} maxlength="60" required /><Campo nome={t('Versão')} valor={campos.versao} mudar={mudar('versao')} maxlength="30" /></div>
      {inicial.jogo ? <p class="hint">{t('Tirado do nome do arquivo. Confira antes de enviar.')}</p> : null}
      <Campo nome={t('Página do hack')} nota={t('(opcional)')} valor={campos.pagina} mudar={mudar('pagina')} maxlength="200" type="url" inputmode="url" placeholder="https://" />
      <Dados save={save} rom={rom} />
      <label class="f-site" aria-hidden="true">Site<input ref={site} name="site" tabindex="-1" autocomplete="off" /></label>
      {ERROS[estado] ? <p class="error" role="alert">{ERROS[estado]()}</p> : null}
      <button class="btn f-toda" type="submit" disabled={estado === 'enviando'}>{estado === 'enviando' ? t('Enviando…') : t('Pedir suporte')}</button>
      {rom ? null : <button class="btn btn-ghost f-toda" type="button" onClick={escolher}>{t('Completar com a ROM')}</button>}
      <p class="hint">{t('Vão só os dados desta tela e o idioma do site. O save e a ROM ficam no seu aparelho.')}</p>
    </form>
  );
}

/** O que foi achado no arquivo, e o pedido quando o jogo não abre. */
export function Achado({ save, rom, pedindo, pedir, escolher, abrirSave, aoEnviar }) {
  const p = palpite((save || rom).nome), daRom = rom ? palpite(rom.nome) : p;
  const formulario = <Formulario save={save} rom={rom} inicial={{ jogo: p.jogo || daRom.jogo, versao: p.versao || daRom.versao }} escolher={escolher} aoEnviar={aoEnviar} />;
  if (save?.save) return (
    <section class="win">
      <Resultado icone="check" titulo={save.save.hack ? t('Funciona') : t('Abre como {jogo}', { jogo: save.save.jogo })}>{t(save.save.equipe === 1 ? '{jogo}, com 1 Pokémon na equipe.' : '{jogo}, com {n} Pokémon na equipe.', { jogo: save.save.jogo, n: save.save.equipe })}</Resultado>
      <button class="btn f-toda" type="button" onClick={() => abrirSave(save.file)}>{t('Abrir este save')}</button>
      {pedindo ? formulario : <p class="hint">{save.save.hack ? t('É de outro hack, e os nomes saem errados?') : t('Se for um hack, os nomes podem sair errados.')} <button type="button" class="f-link" onClick={pedir}>{t('Peça o jogo')}</button></p>}
    </section>
  );
  if (save) return <section class="win"><Resultado icone="aviso" classe="f-nao" titulo={t('Ainda não abre')}>{save.erro}</Resultado>{formulario}</section>;
  const hack = jaAbre(rom.rom.titulo, rom.nome);
  return (
    <section class="win">
      <Resultado icone="folder" classe="f-rom" titulo={t('Isto é uma ROM')}>{hack ? t('Parece o {jogo}, que o savDex já abre. Escolha o save para ter certeza.', { jogo: hack }) : t('Ela não diz se o save abre. Escolha o save para saber ou peça o jogo.')}</Resultado>
      <button class={`btn f-toda${hack ? '' : ' btn-ghost'}`} type="button" onClick={escolher}>{t('Escolher o save')}</button>
      {hack && !pedindo ? <p class="hint">{t('É outro jogo?')} <button type="button" class="f-link" onClick={pedir}>{t('Peça o jogo')}</button></p> : formulario}
    </section>
  );
}

export function Funciona({ arquivo, conferirSave, abrirSave, receber, volta = '#' }) {
  const [s, setS] = useState({}), entrada = useRef(null), vez = useRef(0);
  const escolher = () => entrada.current.click();
  const conferir = async file => {
    const minha = ++vez.current;
    setS(a => ({ ...a, conferindo: true, recusado: null }));
    const r = await examinar(file, conferirSave).catch(e => { console.error(e); return { recusado: t('Não consegui ler este arquivo.') }; });
    if (minha !== vez.current) return; // outro arquivo foi escolhido enquanto este era lido
    // O save e a ROM do mesmo pedido se somam; depois de enviado, começa outro
    setS(a => { const antes = a.enviado ? {} : a; return r.recusado ? { ...antes, conferindo: false, recusado: r.recusado } : { save: antes.save, rom: antes.rom, [r.rom ? 'rom' : 'save']: r }; });
  };
  useEffect(() => { receber(conferir); if (arquivo) conferir(arquivo); }, []);
  const tem = s.save || s.rom;
  return (<>
    <div class="f-topo">
      <a class="f-volta" href={volta}><Desenho id="esq" />{t('Voltar')}</a>
      <h1 class="pixel">{t('Seu save funciona?')}</h1>
      <p>{t('Escolha o save ou a ROM e veja na hora. Se o jogo ainda não abrir, dá para pedir.')}</p>
    </div>
    <input type="file" ref={entrada} aria-label={t('Escolher arquivo')} tabindex="-1" onChange={e => { const f = e.currentTarget.files[0]; if (f) conferir(f); e.currentTarget.value = ''; }} />
    {s.recusado ? <p class="error" role="alert">{s.recusado}</p> : null}
    {s.enviado ? (
      <section class="win">
        <Resultado icone="check" titulo={s.repetido ? t('Você já pediu este jogo') : t('Pedido enviado')}>{[s.enviado.jogo, s.enviado.versao].filter(Boolean).join(' ')}</Resultado>
        <p class="hint">{t('Os jogos mais pedidos são vistos primeiro. Quando um novo entrar, ele aparece nas Novidades.')}</p>
      </section>
    ) : tem ? <Achado save={s.save} rom={s.rom} pedindo={s.pedindo} pedir={() => setS(a => ({ ...a, pedindo: true }))} escolher={escolher} abrirSave={abrirSave} aoEnviar={(enviado, repetido) => { setS({ enviado, repetido }); scrollTo(0, 0); }} /> : null}
    {tem || s.enviado ? <button class="btn btn-ghost f-toda" type="button" disabled={s.conferindo} onClick={() => { vez.current++; setS({}); }}>{t('Conferir outro arquivo')}</button> : (
      <section class="win"><div class="f-solte">
        <Desenho id="folder" px={32} />
        <button class="btn btn-big" type="button" disabled={s.conferindo} onClick={escolher}>{s.conferindo ? t('Conferindo…') : t('Escolher arquivo')}</button>
        <p class="hint">{t('Save ou ROM. O arquivo é conferido aqui no aparelho e não é enviado.')}</p>
      </div></section>
    )}
  </>);
}
