import type { CapacitorConfig } from '@capacitor/cli';
import { loadEnv } from 'vite';

// A URL da API vem do .env. Tráfego HTTP em claro (ex.: http://10.0.2.2:8000)
// só é liberado quando a URL configurada é http:// — ou seja, em desenvolvimento.
// Build de produção recusa http:// (ver src/config/env.ts).
const env = loadEnv(process.env.MODE ?? 'development', process.cwd(), '');
const devHttp = (env.VITE_API_URL ?? '').startsWith('http://');

const config: CapacitorConfig = {
  appId: 'br.com.aluguel360.proprietario',
  appName: 'Aluguel360 Proprietário',
  webDir: 'dist',
  server: devHttp ? { cleartext: true } : undefined,
  android: { allowMixedContent: devHttp },
};

export default config;
