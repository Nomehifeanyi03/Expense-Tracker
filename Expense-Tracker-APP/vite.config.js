import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The app must run on port 5173, because the backend's CLIENT_URL allows only that address.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
});
