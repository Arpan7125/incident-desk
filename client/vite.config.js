import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // The browser talks to one origin in development; Vite passes API calls on.
    proxy: { '/api': 'http://localhost:5000' },
  },
});
