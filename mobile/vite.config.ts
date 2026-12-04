import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // Em desenvolvimento o app chama /api/v1 no próprio servidor do Vite, que repassa ao Django.
  // Assim funciona no PC e no celular da mesma rede sem fixar IP e sem mudar o backend:
  // changeOrigin envia Host=localhost:8000 (aceito por ALLOWED_HOSTS).
  const proxy = { target: env.API_PROXY_TARGET || 'http://localhost:8000', changeOrigin: true };
  return {
    plugins: [react()],
    define: { __PROXY_TARGET__: JSON.stringify(proxy.target) },
    server: { proxy: { '/api/v1': proxy, '/media': proxy } },
    build: { outDir: 'dist', sourcemap: false },
    test: { environment: 'node', include: ['src/**/*.test.ts'] },
  } as never;
});
