import { useMemo } from 'preact/hooks';
import { useJogo, useLista, useSave } from './estado.js';
import { EscolhaJogo, Tipo, Icone, GradeTipos, Atalho, Falha, useAosPoucos, useFiltros, semAcento, nomeForma, link } from './pecas.jsx';
import { ID } from '../jogos.js';

const STATS = [['0', 'HP'], ['1', 'Atk'], ['2', 'Def'], ['3', 'SpA'], ['4', 'SpD'], ['5', 'Spe']];
const soma = v => v.reduce((a, b) => a + b, 0);
const VAZIO = { q: '', tipo: '', tipo2: '', ger: '', so: '', ordem: 'dex' };

export default function ListaPokemon({ inicio, total }) {
  const { jogo } = useJogo();
  const { dados, erro, repetir } = useLista('pokemon', jogo);
  const [f, mudar] = useFiltros(VAZIO);
  const s = useSave();
  const meu = s.situacao === 'aberto' && s.jogo === jogo ? s : null;
  const tenho = useMemo(() => new Set(meu ? meu.mons.map(m => m.id) : []), [meu]);
  const base = dados || (inicio.jogo === jogo ? inicio : null);

  const linhas = useMemo(() => {
    if (!base) return [];
    const termos = semAcento(f.q).split(/\s+/).filter(Boolean);
    const out = base.linhas.filter(l => {
      const [, nome, forma, , , nat, tipos, , ger, marcas, habs, id] = l;
      if (f.tipo && !tipos.includes(f.tipo)) return false;
      if (f.tipo2 && !tipos.includes(f.tipo2)) return false;
      if (f.ger && String(ger) !== f.ger) return false;
      if (f.so === 'lendario' && !(marcas & 1)) return false;
      if (f.so === 'evolui' && !(marcas & 2)) return false;
      if (f.so === 'falta' && meu && (meu.pegos ? nat == null || meu.pegos.has(nat) : tenho.has(id))) return false;
      if (termos.length) {
        const texto = semAcento([nome, forma, nat, ...habs.map(h => base.habs[h])].join(' '));
        if (!termos.every(t => texto.includes(t))) return false;
      }
      return true;
    });
    if (f.ordem === 'nome') out.sort((a, b) => a[1].localeCompare(b[1]));
    else if (f.ordem === 'bst') out.sort((a, b) => soma(b[7]) - soma(a[7]));
    else if (f.ordem !== 'dex') out.sort((a, b) => b[7][+f.ordem] - a[7][+f.ordem]);
    return out;
  }, [base, f, meu, tenho]);

  const filtrando = Object.keys(VAZIO).some(k => k !== 'ordem' && f[k]);
  const [n, mais] = useAosPoucos(linhas.length, `${jogo}|${JSON.stringify(f)}`);
  const geracoes = useMemo(() => [...new Set((base ? base.linhas : []).map(l => l[8]))].sort((a, b) => (a || 99) - (b || 99)), [base]);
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
      <div class="win-title"><h1 id="lista-h">Pokédex</h1><small>{quantos} espécies e formas</small></div>
      <EscolhaJogo jogo={jogo} />
      <div class="search-form">
        <label class="sr" for="busca">Pokémon ou habilidade</label>
        <input id="busca" type="search" placeholder="Pokémon ou habilidade" autocomplete="off" enterkeyhint="search" value={f.q} onInput={e => mudar({ q: e.currentTarget.value })} />
        <div class="pdx-quick">
          {meu ? <Atalho ligado={f.so === 'falta'} onClick={() => mudar({ so: f.so === 'falta' ? '' : 'falta' })}>Me faltam</Atalho> : null}
          <Atalho ligado={f.so === 'lendario'} onClick={() => mudar({ so: f.so === 'lendario' ? '' : 'lendario' })}>Lendários</Atalho>
          <Atalho ligado={f.so === 'evolui'} onClick={() => mudar({ so: f.so === 'evolui' ? '' : 'evolui' })}>Ainda evolui</Atalho>
        </div>
        <details class="dex-filtros">
          <summary>Tipo, geração e ordem{f.tipo || f.ger || f.ordem !== 'dex' ? ' (em uso)' : ''}</summary>
          <GradeTipos valores={[f.tipo, f.tipo2]} tocar={tocarTipo} semFairy={/^gen/.test(jogo)} rotulo="Tipo, até dois" />
          <div class="search-row">
            <label class="sr" for="ger">Geração</label>
            <select id="ger" value={f.ger} onChange={e => mudar({ ger: e.currentTarget.value })}>
              <option value="">Todas as gerações</option>
              {geracoes.map(g => <option key={g} value={String(g)}>{g ? `Geração ${g}` : 'Próprios do jogo'}</option>)}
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
          const [url, nome, forma, sprite, icone, nat, tipos, stats] = l;
          const anterior = i ? linhas[i - 1] : null;
          const sub = forma && anterior && nat != null && anterior[5] === nat;
          const pego = meu && (tenho.has(l[ID]) || (nat != null && meu.pegos && meu.pegos.has(nat)));
          return (
            <li key={url}><a class={`result pdx-row${sub ? ' pdx-form' : ''}`} href={link('pokemon', url)}>
              <Icone sprite={sprite} icone={icone} ajustar />
              <span class="r-main">{!sub && nat != null ? <span class="pdx-no">#{String(nat).padStart(4, '0')}</span> : null}
                <b>{sub ? <><span class="sr">{nome} </span>{nomeForma(forma)}</> : nome}</b>{!sub && forma ? <span class="form"> ({nomeForma(forma)})</span> : null}
                {pego ? <span class="pdx-got" title="Você já tem"> ✓<span class="sr"> você já tem</span></span> : null}
                <span class="r-sub pdx-sub">{tipos.map(t => <Tipo key={t} t={t} />)}</span></span>
              <span class="pdx-bst" title="Total dos stats base">{soma(stats)}<small>BST</small></span>
            </a></li>
          );
        })}
      </ul>
      {dados && !linhas.length ? <p class="hint">Nenhum Pokémon com esses filtros.</p> : null}
      {mais ? <button type="button" class="btn btn-ghost dex-mais" onClick={mais}>Mostrar mais ({linhas.length - n})</button> : null}
    </section>
  );
}
