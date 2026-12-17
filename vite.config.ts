/// <reference types="vitest/config" />
import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 5173,
    // Dev-only: forward /api to the optional MongoDB service. The client must work without it.
    proxy: { '/api': 'http://localhost:8787' },
  },
  worker: { format: 'es' },
  // three.js alone is ~600 KB minified (~160 KB gzip); revisit with code-splitting in Phase 2.
  build: { target: 'es2022', sourcemap: true, chunkSizeWarningLimit: 800 },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
    testTimeout: 60_000,
  },
});
