import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 5173,
    open: false,
    watch: {
      ignored: ['**/*.crdownload', '**/*.tmp', '**/*.part', '**/public/assets/*.png'],
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
