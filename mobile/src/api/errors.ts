/** Erro único do app. Telas nunca veem JSON, status HTTP ou UUID — só `message` e `fieldErrors`. */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fieldErrors: Record<string, string> = {},
    public kind: 'http' | 'network' | 'timeout' | 'canceled' = 'http',
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const MSG = {
  network: 'Sem conexão com o servidor. Verifique sua internet e tente novamente.',
  timeout: 'O servidor demorou para responder. Tente novamente.',
  rateLimit: 'Muitas tentativas em pouco tempo. Aguarde alguns instantes e tente de novo.',
  notFound: 'Não encontramos este item ou você não tem acesso a ele.',
  server: 'O serviço está instável no momento. Tente novamente em instantes.',
  invalid: 'Revise os dados informados.',
  fields: 'Revise os campos destacados.',
  expired: 'Sua sessão expirou. Entre novamente para continuar.',
  canceled: 'Envio cancelado.',
} as const;

type Json = Record<string, unknown>;

function firstString(v: unknown): string | undefined {
  if (typeof v === 'string') return v;
  if (Array.isArray(v)) return v.map(firstString).find(Boolean);
  if (v && typeof v === 'object') return Object.values(v as Json).map(firstString).find(Boolean);
  return undefined;
}

/** Texto do servidor só é aproveitado se for legível (não repr de Python/JSON). */
function readable(s: unknown): string | undefined {
  if (typeof s !== 'string' || !s.trim()) return undefined;
  if (/ErrorDetail|^[[{]/.test(s.trim())) return undefined;
  return s;
}

/**
 * Normaliza os 3 formatos de erro da API (Constituição V.3):
 *  (a) { success:false, error, details }  (b) { error }  (c) { detail }
 */
export function normalizeError(status: number, body: unknown): ApiError {
  const b = (body && typeof body === 'object' ? body : {}) as Json;
  const details = b.details && typeof b.details === 'object' && !Array.isArray(b.details) ? (b.details as Json) : {};

  const fieldErrors: Record<string, string> = {};
  for (const [k, v] of Object.entries(details)) {
    if (k === 'non_field_errors' || k === 'detail') continue;
    const msg = firstString(v);
    if (msg) fieldErrors[k] = msg;
  }

  if (status === 401) return new ApiError(status, MSG.expired, fieldErrors);
  if (status === 429) return new ApiError(status, MSG.rateLimit, fieldErrors);
  if (status === 403 || status === 404) return new ApiError(status, MSG.notFound, fieldErrors);
  if (status >= 500 && status !== 507) return new ApiError(status, MSG.server, fieldErrors);

  const message =
    firstString(details.non_field_errors) ??
    readable(details.detail) ??
    readable(b.error) ??
    readable(b.detail) ??
    (Array.isArray(b.details) ? firstString(b.details) : undefined) ??
    (Object.keys(fieldErrors).length ? MSG.fields : MSG.invalid);

  return new ApiError(status, message, fieldErrors);
}

export function messageOf(err: unknown): string {
  return err instanceof ApiError ? err.message : MSG.server;
}
