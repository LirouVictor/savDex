import { Fragment } from 'preact';
import { useMemo } from 'preact/hooks';
import { useGeracaoDaLista, useLista } from './estado.js';
import { FiltroGeracao, Tipo, Icone, GradeTipos, Atalho, Falha, MostrarMais, Nada, useAosPoucos, useFiltros, semAcento, link } from './pecas.jsx';
import { MARCA } from '../geracoes.js';

const STATS = [['0', 'HP'], ['1', 'Atk'], ['2', 'Def'], ['3', 'SpA'], ['4', 'SpD'], ['5', 'Spe']];
// Na geração 1, Sp. Atk e Sp. Def são um stat só: conta uma vez
const soma = (v, g) => v.reduce((a, b, i) => (g === 1 && i === 4 ? a : a + b), 0);
// [filtro, nome, gerações em que aparece]
const ATALHOS = [['lendario', 'Lendários'], ['evolui', 'Ainda evolui'], ['mega', 'Mega', [6, 7, 9]], ['gmax', 'Gigantamax', [8]], ['jogos', 'Disponível', [8, 9]]];
const VAZIO = { q: '', tipo: '', tipo2: '', ant: '', so: '', ordem: 'dex' };

export default function ListaPokemon({ inicio, total }) {
  const { g, so } = useGeracaoDaLista();
  const { dados, erro, repetir } = useLista(`g${g}-pokemon`);
  const [f, mudar] = useFiltros(VAZIO);
  const base = dados || (so == null ? inicio : null);

  // Forma regional que surgiu na geração, de um Pokémon mais antigo: vai para o fim, depois dos novos
  const desde = useMemo(() => { const m = new Map(); for (const l of base ? base.linhas : []) m.set(l[5], Math.min(l[8], m.get(l[5]) ?? 9)); return m; }, [base]);
  const antigo = l => so && !f.ant && desde.get(l[5]) < so;

  const linhas = useMemo(() => {
    if (!base) return [];
    // Mega e Gigantamax são da geração mesmo quando o Pokémon é mais antigo
    const soDela = so && !f.ant && f.so !== 'mega' && f.so !== 'gmax';
    const termos = semAcento(f.q).split(/\s+/).filter(Boolean);
    const out = base.linhas.filter(l => {
      const [, nome, forma, , , nat, tipos, , ger, marcas, habs] = l;
      if (f.tipo && !tipos.includes(f.tipo)) return false;
      if (f.tipo2 && !tipos.includes(f.tipo2)) return false;
      if (soDela && ger !== so) return false;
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
  }, [base, f, g, so]);

  const filtrando = Object.keys(VAZIO).some(k => k !== 'ordem' && k !== 'ant' && f[k]);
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
    <section class="win" aria-labelledby="lista-h">
      <div class="win-title"><h1 id="lista-h">Pokédex</h1><small>{quantos} Pokémon e formas</small></div>
      <FiltroGeracao so={so} ant={f.ant} mudarAnt={ant => mudar({ ant })} />
      <div class="search-form">
        <label class="sr" for="busca">Pokémon ou habilidade</label>
        <input id="busca" type="search" placeholder="Pokémon ou habilidade" autocomplete="off" enterkeyhint="search" value={f.q} onInput={e => mudar({ q: e.currentTarget.value })} />
        <div class="pdx-quick">
          {ATALHOS.filter(([k, , gs]) => (k === 'jogos' ? gs.includes(g) && (!so || f.ant) : !so || !gs || gs.includes(so))).map(([k, nome]) => <Atalho key={k} ligado={f.so === k} onClick={() => mudar({ so: f.so === k ? '' : k })}>{k === 'jogos' ? `${nome} na geração ${g}` : nome}</Atalho>)}
        </div>
        <details class="dex-filtros">
          <summary>Tipo e ordem{f.tipo || f.ordem !== 'dex' ? ' (em uso)' : ''}</summary>
          <GradeTipos valores={[f.tipo, f.tipo2]} tocar={tocarTipo} g={g} rotulo="Tipo, até dois" />
            <label class="sr" for="ordem">Ordem</label>
            <select id="ordem" value={f.ordem} onChange={e => mudar({ ordem: e.currentTarget.value })}>
              <option value="dex">Nº da Pokédex</option><option value="nome">Nome</option><option value="bst">Total dos stats</option>
              {STATS.map(([k, nome]) => <option key={k} value={k}>{nome} base</option>)}
            </select>
        </details>
      </div>
      {filtrando ? <p class="pdx-count hint" role="status">{linhas.length} {linhas.length === 1 ? 'resultado' : 'resultados'} <button type="button" class="pdx-fchip pdx-fclear" onClick={() => mudar({ ...VAZIO, ant: f.ant })}>Limpar</button></p> : null}
      {erro ? <Falha repetir={repetir} /> : null}
      {!base && !erro ? <p class="hint" role="status">Carregando a lista…</p> : null}
      <ul class="results">
        {linhas.slice(0, n).map((l, i) => {
          const [url, nome, forma, sprite, icone, nat, tipos, stats, , marcas] = l;
          const anterior = i ? linhas[i - 1] : null;
          const sub = forma && anterior && anterior[5] === nat;
          const separa = f.ordem === 'dex' && f.so !== 'mega' && f.so !== 'gmax' && antigo(l) && !(anterior && antigo(anterior));
          return (<Fragment key={url}>
            {separa ? <li class="dex-sep"><h2>Formas novas de Pokémon antigos</h2></li> : null}
            <li><a class={`result pdx-row${sub ? ' pdx-form' : ''}`} href={link('pokemon', url)}>
              <Icone sprite={sprite} icone={icone} ajustar />
              <span class="r-main">{!sub ? <span class="pdx-no">#{String(nat).padStart(4, '0')}</span> : null}
                <b>{sub ? <><span class="sr">{nome} </span>{forma}</> : nome}</b>{!sub && forma ? <span class="form"> ({forma})</span> : null}
                <span class="r-sub pdx-sub">{tipos.map(t => <Tipo key={t} t={t} />)}{marcas & MARCA.mega ? <span class="dex-m">Mega</span> : null}{marcas & MARCA.gmax ? <span class="dex-m">Gmax</span> : null}</span></span>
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
