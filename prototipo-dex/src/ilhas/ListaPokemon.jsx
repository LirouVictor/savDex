import { useMemo } from 'preact/hooks';
import { useGeracao, useLista } from './estado.js';
import { EscolhaGeracao, Tipo, Icone, GradeTipos, Atalho, Falha, useAosPoucos, useFiltros, semAcento, link } from './pecas.jsx';
import { MARCA } from '../geracoes.js';

const STATS = [['0', 'HP'], ['1', 'Atk'], ['2', 'Def'], ['3', 'SpA'], ['4', 'SpD'], ['5', 'Spe']];
// Na geração 1, Sp. Atk e Sp. Def são um stat só: conta uma vez
const soma = (v, g) => v.reduce((a, b, i) => (g === 1 && i === 4 ? a : a + b), 0);
// [filtro, nome, da geração, até a geração]
const ATALHOS = [['lendario', 'Lendários', 1, 9], ['evolui', 'Ainda evolui', 1, 9], ['mega', 'Mega', 6, 9], ['gmax', 'Gigantamax', 8, 8], ['jogos', 'Nos jogos', 8, 9]];
const VAZIO = { q: '', tipo: '', tipo2: '', ger: '', so: '', ordem: 'dex' };

export default function ListaPokemon({ inicio, total }) {
  const { g } = useGeracao();
  const { dados, erro, repetir } = useLista(`g${g}-pokemon`);
  const [f, mudar] = useFiltros(VAZIO);
  const base = dados || (inicio.g === g ? inicio : null);

  const linhas = useMemo(() => {
    if (!base) return [];
    const termos = semAcento(f.q).split(/\s+/).filter(Boolean);
    const out = base.linhas.filter(l => {
      const [, nome, forma, , , nat, tipos, , ger, marcas, habs] = l;
      if (f.tipo && !tipos.includes(f.tipo)) return false;
      if (f.tipo2 && !tipos.includes(f.tipo2)) return false;
      if (f.ger && String(ger) !== f.ger) return false;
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
    return out;
  }, [base, f, g]);

  const filtrando = Object.keys(VAZIO).some(k => k !== 'ordem' && f[k]);
  const [n, mais] = useAosPoucos(linhas.length, `${g}|${JSON.stringify(f)}`);
  const geracoes = useMemo(() => [...new Set((base ? base.linhas : []).map(l => l[8]))].sort((a, b) => a - b), [base]);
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
      <EscolhaGeracao g={g} />
      <div class="search-form">
        <label class="sr" for="busca">Pokémon ou habilidade</label>
        <input id="busca" type="search" placeholder="Pokémon ou habilidade" autocomplete="off" enterkeyhint="search" value={f.q} onInput={e => mudar({ q: e.currentTarget.value })} />
        <div class="pdx-quick">
          {ATALHOS.filter(([, , de, ate]) => g >= de && g <= ate && !(de === 6 && g === 8)).map(([k, nome]) => <Atalho key={k} ligado={f.so === k} onClick={() => mudar({ so: f.so === k ? '' : k })}>{nome === 'Nos jogos' ? `Nos jogos da geração ${g}` : nome}</Atalho>)}
        </div>
        <details class="dex-filtros">
          <summary>Tipo, origem e ordem{f.tipo || f.ger || f.ordem !== 'dex' ? ' (em uso)' : ''}</summary>
          <GradeTipos valores={[f.tipo, f.tipo2]} tocar={tocarTipo} g={g} rotulo="Tipo, até dois" />
          <div class="search-row">
            <label class="sr" for="ger">Geração de origem</label>
            <select id="ger" value={f.ger} onChange={e => mudar({ ger: e.currentTarget.value })}>
              <option value="">Surgiu em qualquer geração</option>
              {geracoes.map(x => <option key={x} value={String(x)}>{`Surgiu na geração ${x}`}</option>)}
            </select>
            <label class="sr" for="ordem">Ordem</label>
            <select id="ordem" value={f.ordem} onChange={e => mudar({ ordem: e.currentTarget.value })}>
              <option value="dex">Nº da Pokédex</option><option value="nome">Nome</option><option value="bst">Total dos stats</option>
              {STATS.map(([k, nome]) => <option key={k} value={k}>{nome} base</option>)}
            </select>
          </div>
        </details>
      </div>
      {filtrando ? <p class="pdx-count hint" role="status">{linhas.length} {linhas.length === 1 ? 'resultado' : 'resultados'} <button type="button" class="pdx-fchip pdx-fclear" onClick={() => mudar(VAZIO)}>Limpar</button></p> : null}
      {erro ? <Falha repetir={repetir} /> : null}
      {!base && !erro ? <p class="hint" role="status">Carregando a lista…</p> : null}
      <ul class="results">
        {linhas.slice(0, n).map((l, i) => {
          const [url, nome, forma, sprite, icone, nat, tipos, stats, , marcas] = l;
          const anterior = i ? linhas[i - 1] : null;
          const sub = forma && anterior && anterior[5] === nat;
          return (
            <li key={url}><a class={`result pdx-row${sub ? ' pdx-form' : ''}`} href={link('pokemon', url)}>
              <Icone sprite={sprite} icone={icone} ajustar />
              <span class="r-main">{!sub ? <span class="pdx-no">#{String(nat).padStart(4, '0')}</span> : null}
                <b>{sub ? <><span class="sr">{nome} </span>{forma}</> : nome}</b>{!sub && forma ? <span class="form"> ({forma})</span> : null}
                <span class="r-sub pdx-sub">{tipos.map(t => <Tipo key={t} t={t} />)}{marcas & MARCA.mega ? <span class="dex-m">Mega</span> : null}{marcas & MARCA.gmax ? <span class="dex-m">Gmax</span> : null}</span></span>
              <span class="pdx-bst" title="Total dos stats base">{soma(stats, g)}<small>BST</small></span>
            </a></li>
          );
        })}
      </ul>
      {dados && !linhas.length ? <p class="hint">Nenhum Pokémon com esses filtros.</p> : null}
      {mais ? <button type="button" class="btn btn-ghost dex-mais" onClick={mais}>Mostrar mais ({linhas.length - n})</button> : null}
    </section>
  );
}
