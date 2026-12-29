import { Fragment } from 'preact';
import { useMemo, useState } from 'preact/hooks';
import { danoRecebido, tiposEm } from '../dados/dano.js';
import { guardarOrdem, useGeracaoDaLista, useLista } from './estado.js';
import { LinhaPokemon } from '../../../src/pecas/Linhas.jsx';
import { nome, nomeForma, nomesDaBusca, porNome, t } from '../../../src/i18n.js';
import { FiltroGeracao, GradeTipos, Menu, MenuDaFila, BotaoFiltros, Busca, Contagem, Atalho, Falha, MostrarMais, Nada, maiuscula, tocarTipo, useAosPoucos, useFiltros, semAcento, link, soma, srcDe, BotaoVersus } from './pecas.jsx';
import { vizinhoDaLista } from '../chave.js';
import { MARCA } from '../geracoes.js';

const STATS = [['0', 'HP'], ['1', 'Atk'], ['2', 'Def'], ['3', 'SpA'], ['4', 'SpD'], ['5', 'Spe']];
// [filtro, nome, gerações em que aparece]
const ATALHOS = [['lendario', 'Lendários'], ['evolui', 'Ainda evolui'], ['mega', 'Mega', [6, 7, 9]], ['gmax', 'Gigantamax', [8]], ['jogos']];
const CATEGORIAS = [['regional', 'Só formas regionais'], ['base', 'Sem formas'], ['comum', 'Sem lendários'], ['final', 'Não evolui mais']];
const VAZIO = { q: '', tipo: '', tipo2: '', um: '', cat: '', golpe: '', resiste: '', stat: 'bst', min: '', so: '', ordem: 'dex' };
const NA_GAVETA = ['tipo', 'um', 'cat', 'golpe', 'resiste', 'min'];
const REGIONAL = /^(Alola|Galar|Hisui|Paldea)/;
const naCategoria = (cat, forma, marcas) => (cat === 'regional' ? REGIONAL.test(forma || '') : cat === 'base' ? !forma : cat === 'comum' ? !(marcas & MARCA.lendario) : !(marcas & MARCA.evolui));
/** Quem aprende todos os golpes escritos ("Surf, Ice Beam"): o nome exato, se houver, ou os que contêm o texto. */
function quemAprende(texto, aprende) {
  const partes = semAcento(texto).split(',').map(x => x.trim()).filter(Boolean);
  if (!partes.length || !aprende) return null;
  return partes.map(p => {
    const exato = aprende.filter(x => semAcento(x[0]) === p || semAcento(nome(x[0])) === p);
    return new Set((exato.length ? exato : aprende.filter(x => semAcento(nomesDaBusca(x[0])).includes(p))).flatMap(x => x[1].split(' ').map(n => parseInt(n, 36))));
  });
}


export default function ListaPokemon({ inicio, total }) {
  const { g, so } = useGeracaoDaLista();
  const { dados, erro, repetir } = useLista(`g${g}-pokemon`);
  const [f, mudar] = useFiltros(VAZIO);
  const [aberto, setAberto] = useState(false);
  const base = dados || (so == null ? inicio : null);
  const listaGolpes = useLista(`g${g}-aprende`, !!f.golpe.trim());
  const sabem = useMemo(() => quemAprende(f.golpe, listaGolpes.dados), [f.golpe, listaGolpes.dados]);
  const esperando = !!f.golpe.trim() && !listaGolpes.dados && !listaGolpes.erro;

  // Forma regional que surgiu na geração, de um Pokémon mais antigo: vai para o fim, depois dos novos
  const desde = useMemo(() => { const m = new Map(); for (const l of base ? base.linhas : []) m.set(l[5], Math.min(l[8], m.get(l[5]) ?? 9)); return m; }, [base]);
  const antigo = l => so && desde.get(l[5]) < so;

  const linhas = useMemo(() => {
    if (!base) return [];
    // Mega e Gigantamax são da geração mesmo quando o Pokémon é mais antigo
    const soDela = so && f.so !== 'mega' && f.so !== 'gmax';
    const min = Number(f.min) || 0;
    // Muitos Pokémon têm os mesmos tipos: a conta é feita uma vez por par
    const contas = new Map();
    const resiste = tipos => {
      const k = tipos.join();
      if (!contas.has(k)) contas.set(k, danoRecebido(tipos, null, g)[''].some(([x, l]) => x < 1 && l.includes(f.resiste)));
      return contas.get(k);
    };
    const termos = semAcento(f.q).split(/\s+/).filter(Boolean);
    const out = base.linhas.filter(l => {
      const [, nome, forma, , , nat, tipos, stats, ger, marcas, habs, pos] = l;
      if (f.tipo && !tipos.includes(f.tipo)) return false;
      if (f.tipo2 && !tipos.includes(f.tipo2)) return false;
      if (f.um && tipos.length > 1) return false;
      if (f.cat && !naCategoria(f.cat, forma, marcas)) return false;
      if (min && (f.stat === 'bst' ? soma(stats, g) : stats[+f.stat]) < min) return false;
      if (f.resiste && !resiste(tipos)) return false;
      if (sabem && !sabem.every(s => s.has(pos))) return false;
      if (soDela && ger !== so) return false;
      if (so && f.so === 'mega' && marcas & MARCA.fora) return false;
      if (f.so && !(f.so === 'jogos' ? !(marcas & MARCA.fora) : marcas & MARCA[f.so])) return false;
      if (termos.length) {
        const texto = semAcento([nomesDaBusca(nome), forma, nomeForma(forma), nat, ...habs.map(h => nomesDaBusca(base.habs[h]))].join(' '));
        if (!termos.every(x => texto.includes(x))) return false;
      }
      return true;
    });
    if (f.ordem === 'nome') out.sort((a, b) => porNome(a[1], b[1]));
    else if (f.ordem === 'bst') out.sort((a, b) => soma(b[7], g) - soma(a[7], g));
    else if (f.ordem !== 'dex') out.sort((a, b) => b[7][+f.ordem] - a[7][+f.ordem]);
    else if (soDela) out.sort((a, b) => antigo(a) - antigo(b));
    return out;
  }, [base, f, g, so, sabem]);

  const filtrando = Object.keys(VAZIO).some(k => k !== 'ordem' && k !== 'stat' && f[k]);
  const [n, mais] = useAosPoucos(linhas.length, `${so}|${JSON.stringify(f)}`);
  const quantos = dados ? linhas.length : total;

  return (
    <section class="win solta" aria-labelledby="lista-h">
      <div class="win-title"><h1 id="lista-h">Pokédex</h1><small>{t('{n} Pokémon e formas', { n: quantos })}</small></div>
      <div class="search-form">
        <div class="dex-busca">
          <Busca rotulo={t('Pokémon ou habilidade')} valor={f.q} mudar={q => mudar({ q })} />
          <BotaoVersus />
        </div>
        <div class="pdx-quick dex-fila">
          <BotaoFiltros aberto={aberto} emUso={NA_GAVETA.some(k => f[k])} tocar={() => setAberto(!aberto)} />
          <FiltroGeracao so={so} />
          <MenuDaFila aria-label={t('Tipo')} valor={f.tipo} mudar={tipo => mudar({ tipo, tipo2: '' })} opcoes={[['', t('Tipos')], ...tiposEm(g).map(k => [k, maiuscula(k)])]} />
          <MenuDaFila id="ordem" aria-label={t('Ordem')} neutro="dex" valor={f.ordem} mudar={ordem => mudar({ ordem })}
            opcoes={[['dex', t('Ordem: nº')], ['nome', t('Ordem: nome')], ['bst', t('Ordem: total')], ...STATS.map(([k, stat]) => [k, t('Ordem: {s}', { s: stat })])]} />
          {ATALHOS.filter(([k, , gs]) => (k === 'jogos' ? !so : !so || !gs || gs.includes(so))).map(([k, nome]) => <Atalho key={k} ligado={f.so === k} onClick={() => mudar({ so: f.so === k ? '' : k })}>{k === 'jogos' ? t('Disponível na geração {g}', { g }) : t(nome)}</Atalho>)}
        </div>
        <div class="dex-gaveta" id="filtros" hidden={!aberto}>
          <GradeTipos valores={[f.tipo, f.tipo2]} tocar={k => mudar(tocarTipo(f, k))} g={g} rotulo={t('Tipo, até dois')} />
          <div class="pdx-quick"><Atalho ligado={f.um} onClick={() => mudar({ um: f.um ? '' : '1' })}>{t('Só um tipo')}</Atalho></div>
          <div class="dex-campos">
            <label>{t('Aprende o golpe')}<input type="search" placeholder="Surf, Ice Beam" autocomplete="off" value={f.golpe} onInput={e => mudar({ golpe: e.currentTarget.value })} /></label>
            <label>{t('Resiste a')}<Menu valor={f.resiste} mudar={resiste => mudar({ resiste })} opcoes={[['', t('Qualquer tipo')], ...tiposEm(g).map(k => [k, maiuscula(k)])]} /></label>
            <label>{t('Categoria')}<Menu valor={f.cat} mudar={cat => mudar({ cat })} opcoes={[['', t('Todas')], ...CATEGORIAS.map(([k, nome]) => [k, t(nome)])]} /></label>
            <div class="dex-min"><label>Stat<Menu valor={f.stat} mudar={stat => mudar({ stat })} opcoes={[['bst', t('Total')], ...STATS]} /></label>
              <label>{t('Mínimo')}<input type="number" inputmode="numeric" min="0" max="999" placeholder="0" value={f.min} onInput={e => mudar({ min: e.currentTarget.value })} /></label></div>
          </div>
        </div>
      </div>
      {filtrando ? <Contagem n={linhas.length} limpar={() => mudar(VAZIO)} /> : null}
      {erro ? <Falha repetir={repetir} /> : null}
      {f.golpe.trim() && listaGolpes.erro ? <Falha repetir={listaGolpes.repetir} /> : null}
      {esperando ? <p class="hint" role="status">{t('Carregando os golpes…')}</p> : null}
      {!base && !erro ? <p class="hint" role="status">{t('Carregando a lista…')}</p> : null}
      <ul class="results" onClick={() => guardarOrdem('pokemon', linhas.map(l => vizinhoDaLista(l[0], l[3], l[5], l[9] & MARCA.mega ? l[2] : null)))}>
        {linhas.slice(0, n).map((l, i) => {
          const [url, nome, forma, sprite, , nat, tipos, stats, , marcas] = l;
          const anterior = i ? linhas[i - 1] : null;
          const sub = forma && anterior && anterior[5] === nat;
          const separa = f.ordem === 'dex' && f.so !== 'mega' && f.so !== 'gmax' && antigo(l) && !(anterior && antigo(anterior));
          return (<Fragment key={url}>
            {separa ? <li class="dex-sep"><h2>{t('Formas novas de Pokémon antigos')}</h2></li> : null}
            <li><LinhaPokemon abre={{ href: link('pokemon', url) }} src={srcDe(sprite)} nome={nome} forma={forma} num={nat} sub={sub} tipos={tipos} bst={soma(stats, g)}
              etiqueta={marcas & MARCA.gmax ? <span class="dex-m">Gmax</span> : null} /></li></Fragment>
          );
        })}
      </ul>
      {dados && !linhas.length ? <Nada texto={t('Nenhum Pokémon com esses filtros.')} so={so} /> : null}
      <MostrarMais n={n} total={linhas.length} mais={mais} />
    </section>
  );
}
