import { defineConfig } from 'vitest/config';

export default defineConfig({
  oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } }, // peças em Preact
  test: {
    include: ['test/**/*.test.js'],
  },
});
