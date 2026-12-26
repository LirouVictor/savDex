import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';

// O protótipo sai dentro do dist/ do site atual, em /dex/, para abrir na mesma prévia. Mesmo endereço quer dizer mesmo
// armazenamento: o save guardado pelo app vale aqui.
export default defineConfig({
  base: '/dex',
  outDir: '../dist/dex',
  trailingSlash: 'always',
  build: { assets: 'assets', format: 'directory' },
  prefetch: { prefetchAll: true, defaultStrategy: 'tap' },
  devToolbar: { enabled: false },
  integrations: [preact()],
  vite: { server: { fs: { allow: ['..'] } }, build: { target: 'es2020', assetsInlineLimit: 0 } },
});
