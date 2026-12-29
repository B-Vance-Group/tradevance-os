import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/',
  build: {
    outDir: process.env.APPDEPLOY_VITE_OUT_DIR || 'dist',
    sourcemap: process.env.APPDEPLOY_VITE_SOURCEMAP === 'hidden' ? 'hidden' : false,
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      maxParallelFileOps: 128,
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          firebase: ['firebase/app', 'firebase/auth', 'firebase/firestore', 'firebase/storage', 'firebase/analytics'],
          recharts: ['recharts'],
          icons: ['lucide-react'],
          globe: ['d3-geo', 'topojson-client', 'world-atlas/countries-110m.json'],
        },
      },
    },
  },
});
