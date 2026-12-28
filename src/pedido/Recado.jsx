// "Relatar um bug" (#bug) e "Sugerir um recurso" (#ideia): a pessoa escreve e manda ao autor, sem conta e sem o save. No bug
// vai junto o que ajuda a repetir o erro, sempre à vista. Quem recebe é functions/api/recados.js. Quem abre é src/main.js.

import { useRef, useState } from 'preact/hooks';
import { t, getLang } from '../i18n.js';
import { estiloSalvo, temaSalvo } from '../ui/config.js';
import { Campo, Dado, Enviar, Escondido, Resultado, Topo, enviar } from './pecas.jsx';
import { MAX, MINIMO } from './limites.js';

const SISTEMAS = [[/Android/, 'Android'], [/iPhone|iPod/, 'iPhone'], [/iPad/, 'iPad'], [/Windows/, 'Windows'], [/CrOS/, 'ChromeOS'], [/Mac OS X|Macintosh/, 'Mac'], [/Linux/, 'Linux']];
// A ordem importa: quase todo navegador também se diz Chrome ou Safari
const NAVEGADORES = [[/(?:Edg|EdgA|EdgiOS)\/(\d+)/, 'Edge'], [/(?:OPR|OPT)\/(\d+)/, 'Opera'], [/SamsungBrowser\/(\d+)/, 'Samsung Internet'],
  [/(?:Firefox|FxiOS)\/(\d+)/, 'Firefox'], [/(?:Chrome|CriOS)\/(\d+)/, 'Chrome'], [/Version\/(\d+)\S* .*Safari/, 'Safari']];

/** "Chrome 143, Android", ou só o que der para reconhecer. */
export function navegador(ua) {
  const nome = NAVEGADORES.map(([r, n]) => (r.exec(ua) ? `${n} ${r.exec(ua)[1]}` : '')).find(Boolean), sistema = SISTEMAS.find(([r]) => r.test(ua))?.[1];
  return [nome, sistema].filter(Boolean).join(', ');
}

const NA_DEX = {
  '#dex': () => t('Pokédex do jogo'), '#dex-golpes': () => t('Golpes'), '#dex-habilidades': () => t('Habilidades'), '#dex-montar': () => t('Montar equipe'), '#dex-falta': () => t('O que falta'),
};
/** O nome do lugar para a pessoa: a página do save, uma parte da Dex do jogo ou o endereço na Dex geral. */
export const nomeDoLugar = l => (!l ? '' : l === 'save' ? t('Página do save') : NA_DEX[l] ? NA_DEX[l]() : l);

/** O que vai: só o que a tela mostra, e o idioma. */
export const montarRecado = (tipo, { texto, repetir, jogo }, dados) => ({
  tipo, texto: texto.trim(), jogo: jogo.trim(), idioma: getLang(), ...(tipo === 'bug' && { repetir: repetir.trim(), ...dados }),
});

const temaEscuro = () => { const x = temaSalvo(); return x === 'sistema' ? matchMedia('(prefers-color-scheme: dark)').matches : x === 'dark'; };

const ERROS = {
  curto: () => t('Escreva um pouco mais, para dar para entender.'),
  muitos: () => t('Já recebemos muitas mensagens daqui hoje. Tente de novo amanhã.'),
  outro: () => t('O envio está fora do ar agora. Tente de novo mais tarde.'),
};

/** @param {{ tipo: 'bug'|'ideia', jogo?: string, lugar?: string|null, volta: string }} p `jogo` e `lugar`: o que estava aberto */
export function Recado({ tipo, jogo = '', lugar = null, volta }) {
  const bug = tipo === 'bug', vazio = { texto: '', repetir: '', jogo };
  const [campos, setCampos] = useState(vazio), [estado, setEstado] = useState(null), [foi, setFoi] = useState(false);
  const [aparelho] = useState(() => (bug ? {
    lugar, navegador: navegador(navigator.userAgent),
    tela: `${document.documentElement.clientWidth} × ${innerHeight}`,
  } : null));
  const site = useRef(null), mudar = k => v => setCampos(c => ({ ...c, [k]: v }));
  const estilo = estiloSalvo() === 'redondo' ? t('Arredondado') : t('Pixelado'), escuro = temaEscuro();
  const mandar = async e => {
    e.preventDefault();
    if (campos.texto.trim().length < MINIMO) return setEstado('curto');
    setEstado('enviando');
    const dados = bug ? { ...aparelho, tela: [aparelho.tela, estiloSalvo(), escuro ? 'escuro' : 'claro'].join(', ') } : null;
    const erro = await enviar('/api/recados', { ...montarRecado(tipo, campos, dados), site: site.current.value });
    if (erro) return setEstado(erro);
    setEstado(null);
    setFoi(true);
    scrollTo(0, 0);
  };
  const topo = bug ? <Topo volta={volta} titulo={t('Relatar um bug')}>{t('Conte o que deu errado. Não precisa de conta.')}</Topo>
    : <Topo volta={volta} titulo={t('Sugerir um recurso')}>{t('O que faria o savDex ser mais útil para você?')}</Topo>;
  if (foi) return (<>
    {topo}
    <section class="win"><Resultado icone="check" titulo={t('Recebido, obrigado')}>{bug ? t('Não dá para responder por aqui. O que for corrigido aparece nas Novidades.') : t('Não dá para responder por aqui. O que for feito aparece nas Novidades.')}</Resultado></section>
    <button class="btn btn-ghost f-toda" type="button" onClick={() => { setCampos(vazio); setFoi(false); }}>{bug ? t('Relatar outro') : t('Mandar outra ideia')}</button>
  </>);
  return (<>
    {topo}
    <section class="win"><form class="f-form" onSubmit={mandar}>
      <Campo nome={bug ? t('O que aconteceu?') : t('Sua ideia')} linhas={5} valor={campos.texto} mudar={mudar('texto')} maxlength={MAX.texto} required />
      {bug ? <Campo nome={t('Como repetir')} nota={t('(opcional)')} linhas={3} valor={campos.repetir} mudar={mudar('repetir')} maxlength={MAX.repetir} placeholder={t('O que você tocou antes de dar errado')} /> : null}
      <Campo nome={t('Qual jogo?')} nota={t('(opcional)')} valor={campos.jogo} mudar={mudar('jogo')} maxlength={MAX.jogo} />
      {bug ? <dl class="facts-grid">
        <Dado k={t('Onde')}>{nomeDoLugar(aparelho.lugar)}</Dado>
        <Dado k={t('Navegador')}>{aparelho.navegador}</Dado>
        <Dado k={t('Tela e estilo')}>{[aparelho.tela, estilo, escuro ? t('Escuro') : t('Claro')].join(', ')}</Dado>
      </dl> : null}
      <Escondido campo={site} />
      <Enviar estado={estado} erros={ERROS}>{t('Enviar')}</Enviar>
      <p class="hint">{t('Vão só os dados desta tela e o idioma do site. O save fica no seu aparelho.')} {t('Não escreva senhas nem dados pessoais.')}</p>
    </form></section>
  </>);
}
