// O contorno da página enquanto ela é montada no aparelho. As medidas são as da página pronta, para nada pular quando ela chega.

import { t } from '../../../src/i18n.js';

/** @param {{ pokemon?: boolean, sprite?: string, tipo?: string }} p `sprite` e `tipo` de quem foi tocado, se já se sabe */
export const Espera = ({ pokemon = true, sprite = '', tipo = '' }) => (
  <div class="espera">
    <p class="sr" role="status">{t('Carregando…')}</p>
    <div class={`mon-hero dex-palco${tipo ? ` t-${tipo}` : ''}`} hidden={!pokemon} aria-hidden="true">
      <div class="dex-roda"><i class="esp-lado" /><div class="dex-foto"><img data-sprite="1" data-centro="" src={sprite || undefined} hidden={!sprite} width="192" height="192" alt="" crossorigin="anonymous" /></div><i class="esp-lado" /></div>
      <i class="esp-t" /><i class="esp-t esp-c" /><i class="esp-t esp-l" />
    </div>
    <div class="esp-cards" aria-hidden="true"><i class="esp-b" /><i class="esp-k" /><i class="esp-k" /><i class="esp-k" /></div>
  </div>
);
