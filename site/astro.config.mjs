import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import publicar from './publicar.mjs';

// O site inteiro: a tela inicial, que também é a página do save (/), e a Dex geral (/dex/).
export default defineConfig({
  outDir: '../dist',
  publicDir: '../public',
  trailingSlash: 'always',
  build: { assets: 'assets', format: 'directory' },
  prefetch: { prefetchAll: true, defaultStrategy: 'tap' },
  devToolbar: { enabled: false },
  integrations: [preact(), publicar()],
  vite: {
    server: { fs: { allow: ['..'] } },
    json: { namedExports: false }, // com eles, cada chave de uma tabela vira uma variável, e o arquivo dobra de tamanho
    build: { target: 'es2020', assetsInlineLimit: 0, modulePreload: { polyfill: false } },
  },
});
