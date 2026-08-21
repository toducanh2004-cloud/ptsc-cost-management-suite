import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // GitHub Pages serves this project at https://<user>.github.io/ptsc-cost-management-suite/
  // so all asset URLs must be prefixed with the repo name in production builds.
  base: process.env.NODE_ENV === 'production' ? '/ptsc-cost-management-suite/' : '/',
  plugins: [react()],
  server: { port: 4173, strictPort: true },
  preview: { port: 4173, strictPort: true },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          charts: ['recharts'],
          spreadsheet: ['xlsx'],
          pdf: ['jspdf'],
        },
      },
    },
  },
});
