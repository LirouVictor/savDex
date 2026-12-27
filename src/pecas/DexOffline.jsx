import { useEffect, useState } from 'preact/hooks';
import { t, num } from '../i18n.js';
import { apagar, daParaGuardar, guardar, situacao } from '../ui/dex-offline.js';

/** Guardar a Dex geral inteira para usar sem internet: nas Configurações e na página "Mais" da Dex. */
export function DexOffline() {
  const [s, setS] = useState(null), [parte, setParte] = useState(null), [falhou, setFalhou] = useState(false);
  const ver = () => situacao().then(setS, () => setS({ guardada: false, mb: null }));
  useEffect(() => { if (daParaGuardar()) ver(); }, []);
  const comecar = async () => {
    setFalhou(false); setParte(0);
    try { await guardar(setParte); } catch (e) { console.error(e); setFalhou(true); }
    setParte(null);
    ver();
  };
  if (!s) return <p class="hint">{t('Este navegador não deixa guardar a Dex, ou ainda está conferindo.')}</p>;
  if (parte !== null) return <div class="off"><progress class="off-barra" value={parte} aria-label={t('Guardando a Dex')} /><p class="hint" role="status">{t('Guardando a Dex: {n}%', { n: Math.round(parte * 100) })}</p></div>;
  return (
    <div class="off">
      <p class="hint" role="status">{s.guardada ? t('A Dex geral está guardada neste aparelho e abre sem internet. Ela se atualiza sozinha.')
        : t('Sem internet, a Dex geral abre só as páginas que você já viu. Guarde todas para abrir qualquer uma.')}</p>
      {s.faltam ? <><p class="hint">{t('Faltam {n} imagens dos Pokémon.', { n: num(s.faltam) })}</p><button type="button" class="btn btn-ghost" onClick={comecar}>{t('Baixar as que faltam')}</button></> : null}
      {s.guardada ? <button type="button" class="btn btn-ghost btn-danger" onClick={async () => { await apagar(); ver(); }}>{t('Apagar a Dex guardada')}</button>
        : <button type="button" class="btn btn-ghost" onClick={comecar}>{s.mb ? t('Guardar a Dex ({n} MB)', { n: num(s.mb) }) : t('Guardar a Dex')}</button>}
      {falhou ? <p class="error" role="alert">{t('Não consegui guardar a Dex inteira. Confira a conexão e tente de novo.')}</p> : null}
    </div>
  );
}
