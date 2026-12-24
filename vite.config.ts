import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    port: 5173,
    host: '127.0.0.1',
  },
  build: {
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three') || id.includes('node_modules\\three')) {
            return 'three-vendor';
          }
          if (id.includes('node_modules')) {
            return 'vendor';
          }
          if (id.includes('/src/i18n/') || id.includes('\\src\\i18n\\')) {
            return 'i18n-en';
          }
          if (
            id.includes('aiCorePart') ||
            id.includes('aiLldPart') ||
            id.includes('aiSystemDesignPart')
          ) {
            return 'data-ai';
          }
          if (
            id.includes('dsaProblems') ||
            id.includes('lldProblems') ||
            id.includes('systemDesignProblems') ||
            id.includes('patternAtlas')
          ) {
            return 'data-swe';
          }
          return undefined;
        },
      },
    },
  },
});
