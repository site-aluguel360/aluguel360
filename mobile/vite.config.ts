import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // Em desenvolvimento o app chama /api/v1 no próprio servidor do Vite, que repassa à API.
  // O proxy evita CORS no navegador e funciona no PC e no celular da mesma rede sem fixar IP;
  // changeOrigin envia o Host do destino, aceito por ALLOWED_HOSTS.
  const proxy = {
    target: env.API_PROXY_TARGET || 'https://aluguel360-backend.onrender.com',
    changeOrigin: true,
    secure: true,
  };
  return {
    plugins: [react(), tailwindcss()],
    define: { __PROXY_TARGET__: JSON.stringify(proxy.target) },
    server: { proxy: { '/api/v1': proxy, '/media': proxy } },
    build: { outDir: 'dist', sourcemap: false },
    test: { environment: 'node', include: ['src/**/*.test.ts'] },
  } as never;
});
