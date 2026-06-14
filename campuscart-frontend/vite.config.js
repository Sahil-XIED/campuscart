// campuscart-frontend/vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles:  './src/tests/setup.js',
    globals:     true,
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target:       'http://localhost:5000',
        changeOrigin: true,
        secure:       false,
      },
    },
  },
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react':    ['react', 'react-dom'],
          'vendor-router':   ['react-router-dom'],
          'vendor-motion':   ['framer-motion'],
          'vendor-three':    ['three', '@react-three/fiber', '@react-three/drei'],
          'vendor-forms':    ['react-hook-form'],
          'vendor-http':     ['axios'],
          'vendor-socket':   ['socket.io-client'],
        },
      },
    },
  },
});