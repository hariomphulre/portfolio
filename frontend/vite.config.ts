import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { projectImagesPlugin } from './project-images.mjs';

export default defineConfig({
  plugins: [react(), projectImagesPlugin()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
  build: {
    target: 'es2020',
    sourcemap: false,
    cssCodeSplit: true,
  },
});
