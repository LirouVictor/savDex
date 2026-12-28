// O que as telas de pedir um jogo, relatar um bug e sugerir um recurso têm em comum.

import { t } from '../i18n.js';
import { Desenho } from '../pecas/base.jsx';

const ERROS = { rede: () => t('Não deu para enviar. Confira a internet e tente de novo.') };

/** Manda para a função do Cloudflare. @returns {Promise<string|null>} o nome do erro, ou nulo se foi guardado */
export async function enviar(url, dados) {
  let r;
  try { r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(dados) }); } catch { return 'rede'; }
  // A página inicial pode responder no lugar da função (servidor local): só vale o "ok" dela
  const j = await r.json().catch(() => null);
  return r.ok && j?.ok ? null : j?.erro || 'outro';
}

export const Topo = ({ volta, titulo, children }) => (
  <div class="f-topo">
    <a class="f-volta" href={volta}><Desenho id="esq" />{t('Voltar')}</a>
    <h1 class="pixel">{titulo}</h1>
    <p>{children}</p>
  </div>
);
export const Resultado = ({ icone, classe = '', titulo, children }) => <div class={`f-res ${classe}`}><Desenho id={icone} px={32} /><h2 class="pixel">{titulo}</h2><p>{children}</p></div>;
export const Dado = ({ k, todo, children }) => (children ? <div class={todo ? 'f-todo' : undefined}><dt>{k}</dt><dd>{children}</dd></div> : null);
export const Campo = ({ nome, nota, valor, mudar, linhas, ...resto }) => (
  <label class="f-campo"><span>{nome}{nota ? <> <small>{nota}</small></> : null}</span>
    {linhas ? <textarea rows={linhas} value={valor} onInput={e => mudar(e.currentTarget.value)} {...resto} />
      : <input value={valor} onInput={e => mudar(e.currentTarget.value)} autocomplete="off" {...resto} />}
  </label>
);
/** Só robô preenche. */
export const Escondido = ({ campo }) => <label class="f-site" aria-hidden="true">Site<input ref={campo} name="site" tabindex="-1" autocomplete="off" /></label>;

/** O erro do último envio e o botão. `erros` precisa ter "outro", para o que a tela não conhece. */
export function Enviar({ estado, erros, children }) {
  const todos = { ...ERROS, ...erros }, indo = estado === 'enviando';
  return (<>
    {estado && !indo ? <p class="error" role="alert">{(todos[estado] || todos.outro)()}</p> : null}
    <button class="btn f-toda" type="submit" disabled={indo}>{indo ? t('Enviando…') : children}</button>
  </>);
}
