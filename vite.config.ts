import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// CRITICAL: base './' ensures relative asset resolution across GitHub Pages and local static previews.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    target: 'es2022',
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      input: {
        voyage: 'index.html',
        console: 'console/index.html',
      },
    },
  },
});
