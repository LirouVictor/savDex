// `npm run test:jogo`: a edição conferida no próprio jogo. Fora do `npm test` e do CI porque precisa da ROM.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { include: ['test-jogo/**/*.test.js'], testTimeout: 60000, maxConcurrency: 4 },
});
