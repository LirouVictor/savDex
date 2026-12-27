import { Fragment } from 'preact';
import { useMemo, useState } from 'preact/hooks';
import { danoRecebido, tiposEm } from '../dados/dano.js';
import { escolherGeracaoDaLista, guardarOrdem, useGeracaoDaLista, useLista } from './estado.js';
import { Tipo, Icone, GradeTipos, Atalho, Falha, MostrarMais, Nada, useAosPoucos, useFiltros, semAcento, link, soma, BotaoVersus } from './pecas.jsx';
import { vizinhoDaLista } from '../chave.js';
import { GERACOES, MARCA } from '../geracoes.js';

const STATS = [['0', 'HP'], ['1', 'Atk'], ['2', 'Def'], ['3', 'SpA'], ['4', 'SpD'], ['5', 'Spe']];
// [filtro, nome, gerações em que aparece]
const ATALHOS = [['lendario', 'Lendários'], ['evolui', 'Ainda evolui'], ['mega', 'Mega', [6, 7, 9]], ['gmax', 'Gigantamax', [8]], ['jogos', 'Disponível']];
const CATEGORIAS = [['regional', 'Só formas regionais'], ['base', 'Sem formas'], ['comum', 'Sem lendários'], ['final', 'Não evolui mais']];
const VAZIO = { q: '', tipo: '', tipo2: '', um: '', cat: '', golpe: '', resiste: '', stat: 'bst', min: '', so: '', ordem: 'dex' };
const NA_GAVETA = ['tipo', 'um', 'cat', 'golpe', 'resiste', 'min'];
const maiuscula = t => t[0].toUpperCase() + t.slice(1);
const REGIONAL = /^(Alola|Galar|Hisui|Paldea)/;
const naCategoria = (cat, forma, marcas) => (cat === 'regional' ? REGIONAL.test(forma || '') : cat === 'base' ? !forma : cat === 'comum' ? !(marcas & MARCA.lendario) : !(marcas & MARCA.evolui));
/** Quem aprende todos os golpes escritos ("Surf, Ice Beam"): o nome exato, se houver, ou os que contêm o texto. */
function quemAprende(texto, aprende) {
  const partes = semAcento(texto).split(',').map(x => x.trim()).filter(Boolean);
  if (!partes.length || !aprende) return null;
  return partes.map(p => {
    const exato = aprende.filter(x => semAcento(x[0]) === p);
    return new Set((exato.length ? exato : aprende.filter(x => semAcento(x[0]).includes(p))).flatMap(x => x[1].split(' ').map(n => parseInt(n, 36))));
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
        const texto = semAcento([nome, forma, nat, ...habs.map(h => base.habs[h])].join(' '));
        if (!termos.every(t => texto.includes(t))) return false;
      }
      return true;
    });
    if (f.ordem === 'nome') out.sort((a, b) => a[1].localeCompare(b[1]));
    else if (f.ordem === 'bst') out.sort((a, b) => soma(b[7], g) - soma(a[7], g));
    else if (f.ordem !== 'dex') out.sort((a, b) => b[7][+f.ordem] - a[7][+f.ordem]);
    else if (soDela) out.sort((a, b) => antigo(a) - antigo(b));
    return out;
  }, [base, f, g, so, sabem]);

  const filtrando = Object.keys(VAZIO).some(k => k !== 'ordem' && k !== 'stat' && f[k]);
  const [n, mais] = useAosPoucos(linhas.length, `${so}|${JSON.stringify(f)}`);
  // Dois tipos no máximo: o terceiro toque troca o segundo
  const tocarTipo = t => {
    if (f.tipo === t) mudar({ tipo: f.tipo2, tipo2: '' });
    else if (f.tipo2 === t) mudar({ tipo2: '' });
    else if (!f.tipo) mudar({ tipo: t });
    else mudar({ tipo2: t });
  };
  const quantos = dados ? linhas.length : total;

  return (
    <section class="win solta" aria-labelledby="lista-h">
      <div class="win-title"><h1 id="lista-h">Pokédex</h1><small>{quantos} Pokémon e formas</small></div>
      <div class="search-form">
        <div class="dex-busca">
          <label class="sr" for="busca">Pokémon ou habilidade</label>
          <input id="busca" type="search" placeholder="Pokémon ou habilidade" autocomplete="off" enterkeyhint="search" value={f.q} onInput={e => mudar({ q: e.currentTarget.value })} />
          <BotaoVersus />
        </div>
        <div class="pdx-quick dex-fila">
          <button type="button" class="pdx-qchip" aria-expanded={String(aberto)} aria-controls="filtros" onClick={() => setAberto(!aberto)}>Filtros{NA_GAVETA.some(k => f[k]) ? ' (em uso)' : ''}</button>
          <select id="geracao" class="pdx-qchip" aria-label="Geração" data-on={so ? '' : undefined} value={String(so ?? '')} onChange={e => escolherGeracaoDaLista(Number(e.currentTarget.value) || null)}>
            <option value="">Gerações</option>
            {[...GERACOES].reverse().map(x => <option key={x.g} value={String(x.g)}>Geração {x.g}</option>)}
          </select>
          <select class="pdx-qchip" aria-label="Tipo" data-on={f.tipo ? '' : undefined} value={f.tipo} onChange={e => mudar({ tipo: e.currentTarget.value, tipo2: '' })}>
            <option value="">Tipos</option>{tiposEm(g).map(t => <option key={t} value={t}>{maiuscula(t)}</option>)}
          </select>
          <select id="ordem" class="pdx-qchip" aria-label="Ordem" data-on={f.ordem !== 'dex' ? '' : undefined} value={f.ordem} onChange={e => mudar({ ordem: e.currentTarget.value })}>
            <option value="dex">Ordem: nº</option><option value="nome">Ordem: nome</option><option value="bst">Ordem: total</option>
            {STATS.map(([k, nome]) => <option key={k} value={k}>Ordem: {nome}</option>)}
          </select>
          {ATALHOS.filter(([k, , gs]) => (k === 'jogos' ? !so : !so || !gs || gs.includes(so))).map(([k, nome]) => <Atalho key={k} ligado={f.so === k} onClick={() => mudar({ so: f.so === k ? '' : k })}>{k === 'jogos' ? `${nome} na geração ${g}` : nome}</Atalho>)}
        </div>
        <div class="dex-gaveta" id="filtros" hidden={!aberto}>
          <GradeTipos valores={[f.tipo, f.tipo2]} tocar={tocarTipo} g={g} rotulo="Tipo, até dois" />
          <div class="pdx-quick"><Atalho ligado={f.um} onClick={() => mudar({ um: f.um ? '' : '1' })}>Só um tipo</Atalho></div>
          <div class="dex-campos">
            <label>Aprende o golpe<input type="search" placeholder="Surf, Ice Beam" autocomplete="off" value={f.golpe} onInput={e => mudar({ golpe: e.currentTarget.value })} /></label>
            <label>Resiste a<select value={f.resiste} onChange={e => mudar({ resiste: e.currentTarget.value })}><option value="">Qualquer tipo</option>{tiposEm(g).map(t => <option key={t} value={t}>{maiuscula(t)}</option>)}</select></label>
            <label>Categoria<select value={f.cat} onChange={e => mudar({ cat: e.currentTarget.value })}><option value="">Todas</option>{CATEGORIAS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
            <div class="dex-min"><label>Stat<select value={f.stat} onChange={e => mudar({ stat: e.currentTarget.value })}><option value="bst">Total</option>{STATS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
              <label>Mínimo<input type="number" inputmode="numeric" min="0" max="999" placeholder="0" value={f.min} onInput={e => mudar({ min: e.currentTarget.value })} /></label></div>
          </div>
        </div>
      </div>
      {filtrando ? <p class="pdx-count hint" role="status">{linhas.length} {linhas.length === 1 ? 'resultado' : 'resultados'} <button type="button" class="pdx-fchip pdx-fclear" onClick={() => mudar(VAZIO)}>Limpar</button></p> : null}
      {erro ? <Falha repetir={repetir} /> : null}
      {f.golpe.trim() && listaGolpes.erro ? <Falha repetir={listaGolpes.repetir} /> : null}
      {esperando ? <p class="hint" role="status">Carregando os golpes…</p> : null}
      {!base && !erro ? <p class="hint" role="status">Carregando a lista…</p> : null}
      <ul class="results" onClick={() => guardarOrdem('pokemon', linhas.map(l => vizinhoDaLista(l[0], l[3], l[5], l[9] & MARCA.mega ? l[2] : null)))}>
        {linhas.slice(0, n).map((l, i) => {
          const [url, nome, forma, sprite, , nat, tipos, stats, , marcas] = l;
          const anterior = i ? linhas[i - 1] : null;
          const sub = forma && anterior && anterior[5] === nat;
          const separa = f.ordem === 'dex' && f.so !== 'mega' && f.so !== 'gmax' && antigo(l) && !(anterior && antigo(anterior));
          return (<Fragment key={url}>
            {separa ? <li class="dex-sep"><h2>Formas novas de Pokémon antigos</h2></li> : null}
            <li><a class={`result pdx-row${sub ? ' pdx-form' : ''} t-${tipos[0]}`} href={link('pokemon', url)}>
              <Icone sprite={sprite} ajustar />
              <span class="r-main">{!sub ? <span class="pdx-no">#{String(nat).padStart(4, '0')}</span> : null}
                <b>{sub ? <><span class="sr">{nome} </span>{forma}</> : nome}</b>{!sub && forma ? <span class="form"> ({forma})</span> : null}
                <span class="r-sub pdx-sub">{tipos.map(t => <Tipo key={t} t={t} />)}{marcas & MARCA.gmax ? <span class="dex-m">Gmax</span> : null}</span></span>
              <span class="pdx-bst" title="Total dos stats base">{soma(stats, g)}<small>BST</small></span>
            </a></li></Fragment>
          );
        })}
      </ul>
      {dados && !linhas.length ? <Nada texto="Nenhum Pokémon com esses filtros." so={so} /> : null}
      <MostrarMais n={n} total={linhas.length} mais={mais} />
    </section>
  );
}
