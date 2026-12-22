import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    // The first run downloads a MongoDB binary, which can take a while.
    hookTimeout: 120_000,
  },
});
