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
        // Vite v8 requires manualChunks as a FUNCTION not an object
        manualChunks: (id) => {
          if (id.includes('node_modules')) {
            if (id.includes('react-dom') || id.includes('react/'))
              return 'vendor-react';
            if (id.includes('react-router-dom'))
              return 'vendor-router';
            if (id.includes('framer-motion'))
              return 'vendor-motion';
            if (id.includes('three') || id.includes('@react-three'))
              return 'vendor-three';
            if (id.includes('react-hook-form'))
              return 'vendor-forms';
            if (id.includes('axios'))
              return 'vendor-http';
            if (id.includes('socket.io-client'))
              return 'vendor-socket';
          }
        },
      },
    },
  },
});