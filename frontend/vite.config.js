import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    // Development-only proxy: forwards /api/* to the Node.js SDK backend.
    // This eliminates browser CORS errors during local development.
    // The target is read from VITE_API_BASE_URL (.env); defaulting to
    // localhost:3000 which matches the documented Ubuntu VM port-forward rule.
    // This proxy has NO effect on `npm run build` production output.
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});

