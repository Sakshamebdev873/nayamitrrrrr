import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  // Proxy to whatever port the API server uses: read PORT from the project's
  // root .env (the server's own file), with the server's default as fallback.
  const serverEnv = loadEnv(mode, fileURLToPath(new URL('..', import.meta.url)), '');
  const apiPort = serverEnv.PORT || 5200;

  return {
    plugins: [tailwindcss(), react()],
    resolve: {
      alias: {
        // Import from src/ without relative chains: '@/components/ui/Field'.
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      proxy: {
        '/api': {
          target: `http://localhost:${apiPort}/api`,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    },
  };
});
