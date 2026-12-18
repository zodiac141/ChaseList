import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In dev, /api is served by server.js on port 3000.
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:3000' } },
});
