import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite configuration — just the React plugin, nothing fancy needed.
export default defineConfig({
  plugins: [react()],
  server: {
    // Screen sharing (getDisplayMedia) requires a "secure context".
    // Vite's dev server on localhost already counts as secure, so no extra
    // HTTPS setup is needed for local development.
    host: true,
    port: 5173,
  },
});
