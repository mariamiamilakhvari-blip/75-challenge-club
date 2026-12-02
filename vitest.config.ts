import path from 'path';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@messages': path.resolve(__dirname, './messages'),
      // tests run outside React Server Components; the guard itself is checked by `next build`
      'server-only': path.resolve(__dirname, './node_modules/server-only/empty.js'),
    },
  },
});
