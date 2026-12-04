declare const __PROXY_TARGET__: string;

const configured = (import.meta.env.VITE_API_URL as string | undefined)?.trim();

// Sem VITE_API_URL só há padrão no `npm start`: caminho relativo, atendido pelo proxy do Vite.
if (!configured && !import.meta.env.DEV) {
  throw new Error('Configuração ausente: defina VITE_API_URL para gerar o build.');
}

/** URL base da API Django, sem barra final. Configuração pública (não é segredo). */
export const API_URL = (configured || '/api/v1').replace(/\/+$/, '');

/** Endereço do Django por trás do proxy; null quando o app fala direto com a API. */
export const PROXIED_ORIGIN = API_URL.startsWith('/') ? __PROXY_TARGET__.replace(/\/+$/, '') : null;

// Art. VII.6: produção exige HTTPS.
if (import.meta.env.MODE === 'production' && !import.meta.env.DEV && !API_URL.startsWith('https://')) {
  throw new Error('Configuração inválida: em produção VITE_API_URL deve usar https://');
}
