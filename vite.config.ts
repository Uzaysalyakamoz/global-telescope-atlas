import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'geo-vendor': ['d3-geo', 'topojson-client', 'world-atlas/countries-110m.json'],
          'icons-vendor': ['lucide-react'],
        },
      },
    },
  },
});
