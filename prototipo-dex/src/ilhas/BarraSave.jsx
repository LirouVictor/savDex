import { useSave, abrirArquivo, abrirExemplo, fecharSave } from './estado.js';

/** Abrir um save é opcional: ele só acrescenta "você tem" às páginas. */
export default function BarraSave() {
  const s = useSave();
  const seletor = rotulo => (
    <label class="btn btn-small btn-ghost">
      <input type="file" onChange={e => { const a = e.currentTarget.files[0]; e.currentTarget.value = ''; if (a) abrirArquivo(a); }} />
      {rotulo}
    </label>
  );
  if (s.situacao === 'aberto') {
    return (
      <div class="dex-save aberto" role="status">
        <p><b>{s.treinador}</b> · {s.nomeJogo} · {s.mons.length} Pokémon</p>
        <button type="button" class="btn btn-small btn-ghost" onClick={fecharSave}>Fechar</button>
      </div>
    );
  }
  return (
    <div class="dex-save">
      <p role="status">{s.situacao === 'lendo' ? 'Lendo o save…' : s.situacao === 'erro' ? s.mensagem : 'Tem um save? A Dex marca o que você já tem. Ele não sai do aparelho.'}</p>
      <div class="dex-save-b">{seletor('Abrir save')}<button type="button" class="btn btn-small btn-ghost" onClick={abrirExemplo}>Usar exemplo</button></div>
    </div>
  );
}
