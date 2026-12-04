import { API_URL, PROXIED_ORIGIN } from '../config/env';
import { ApiError, MSG, normalizeError } from './errors';

/**
 * Cliente HTTP ÚNICO do app (Constituição V.3/V.4). Só ele conhece:
 *  - o envelope { success, data } (desembrulhado recursivamente, até 4 níveis);
 *  - os formatos de erro (normalizados em ApiError);
 *  - os tokens e a renovação single-flight com gravação do NOVO refresh.
 * Nunca registra corpo, cabeçalhos ou tokens em log.
 */

export interface Tokens { access: string; refresh: string }

interface SessionHooks {
  save: (t: Tokens) => Promise<void>;
  clear: () => Promise<void>;
  onExpired: () => void;
}

let tokens: Tokens | null = null;
let hooks: SessionHooks = { save: async () => {}, clear: async () => {}, onExpired: () => {} };
let refreshing: Promise<boolean> | null = null;

export function configureSession(h: SessionHooks) { hooks = h; }
export function setTokens(t: Tokens | null) { tokens = t; }
export function getRefreshToken() { return tokens?.refresh ?? null; }
export function hasSession() { return !!tokens; }

export function unwrap(json: unknown): unknown {
  let d = json;
  for (let i = 0; i < 4; i++) {
    if (d && typeof d === 'object' && (d as { success?: unknown }).success === true && 'data' in d) {
      d = (d as { data: unknown }).data;
    } else break;
  }
  return d;
}

function buildUrl(path: string) {
  return /^https?:\/\//.test(path) ? path : `${API_URL}${path}`;
}

/**
 * Só no proxy de desenvolvimento: a API monta URLs absolutas com o host que recebeu
 * (localhost:8000), que o celular não alcança. Voltam a ser relativas ao servidor do app;
 * o `next` da paginação fica relativo a API_URL.
 */
export function localizeUrls(text: string, origin: string | null = PROXIED_ORIGIN): string {
  if (!origin) return text;
  return text.split(`"${origin}/api/v1/`).join('"/').split(`"${origin}/media/`).join('"/media/');
}

function parseJson(text: string): unknown {
  if (!text) return undefined;
  try { return JSON.parse(localizeUrls(text)); } catch { return undefined; }
}

async function parseBody(res: Response): Promise<unknown> {
  if (res.status === 204) return undefined;
  return parseJson(await res.text());
}

async function doRefresh(): Promise<boolean> {
  const refresh = tokens?.refresh;
  if (!refresh) return false;
  try {
    const res = await fetchWithTimeout(buildUrl('/auth/token/refresh/'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ refresh }),
    }, 15000);
    if (!res.ok) return false;
    const data = unwrap(await parseBody(res)) as { access?: string; refresh?: string };
    if (!data?.access) return false;
    // ROTATE_REFRESH_TOKENS + BLACKLIST: o refresh antigo morre; grava o novo SEMPRE.
    tokens = { access: data.access, refresh: data.refresh ?? refresh };
    await hooks.save(tokens);
    return true;
  } catch {
    return false;
  }
}

/** Várias requisições com 401 simultâneas compartilham UMA renovação. */
function refreshOnce(): Promise<boolean> {
  if (!refreshing) refreshing = doRefresh().finally(() => { refreshing = null; });
  return refreshing;
}

let expiring = false;
async function expireSession() {
  tokens = null;
  await hooks.clear();
  if (!expiring) {
    expiring = true;
    hooks.onExpired();
    setTimeout(() => { expiring = false; }, 1000);
  }
}

/** Trata 401: renova (ou reaproveita renovação já feita) e diz se vale repetir a chamada. */
async function recoverFrom401(accessUsed: string | undefined): Promise<boolean> {
  if (tokens?.access && tokens.access !== accessUsed) return true; // outra chamada já renovou
  if (await refreshOnce()) return true;
  await expireSession();
  return false;
}

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs: number, signal?: AbortSignal) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort('timeout'), timeoutMs);
  const onAbort = () => ctrl.abort('canceled');
  signal?.addEventListener('abort', onAbort);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal });
  } catch {
    if (ctrl.signal.reason === 'timeout') throw new ApiError(0, MSG.timeout, {}, 'timeout');
    if (ctrl.signal.reason === 'canceled') throw new ApiError(0, MSG.canceled, {}, 'canceled');
    throw new ApiError(0, MSG.network, {}, 'network');
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  auth?: boolean;
  signal?: AbortSignal;
  timeoutMs?: number;
}

export async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = true, signal, timeoutMs = 20000 } = opts;
  for (let attempt = 0; attempt < 2; attempt++) {
    const accessUsed = tokens?.access;
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (auth && accessUsed) headers.Authorization = `Bearer ${accessUsed}`;

    const res = await fetchWithTimeout(buildUrl(path), {
      method, headers, body: body === undefined ? undefined : JSON.stringify(body),
    }, timeoutMs, signal);
    const json = await parseBody(res);

    if (res.status === 401 && auth && attempt === 0 && tokens) {
      if (await recoverFrom401(accessUsed)) continue;
      throw new ApiError(401, MSG.expired);
    }
    if (!res.ok) throw normalizeError(res.status, json);
    return unwrap(json) as T;
  }
  throw new ApiError(401, MSG.expired);
}

/** Upload multipart com progresso (XHR). Content-Type nunca é definido à mão. */
export async function upload<T>(
  path: string,
  form: FormData,
  onProgress: (fraction: number) => void,
  signal?: AbortSignal,
): Promise<T> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const accessUsed = tokens?.access;
    const { status, json } = await new Promise<{ status: number; json: unknown }>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', buildUrl(path));
      xhr.setRequestHeader('Accept', 'application/json');
      if (accessUsed) xhr.setRequestHeader('Authorization', `Bearer ${accessUsed}`);
      xhr.timeout = 10 * 60 * 1000;
      xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(e.loaded / e.total); };
      xhr.onload = () => resolve({ status: xhr.status, json: parseJson(xhr.responseText) });
      xhr.onerror = () => reject(new ApiError(0, MSG.network, {}, 'network'));
      xhr.ontimeout = () => reject(new ApiError(0, MSG.timeout, {}, 'timeout'));
      xhr.onabort = () => reject(new ApiError(0, MSG.canceled, {}, 'canceled'));
      signal?.addEventListener('abort', () => xhr.abort());
      xhr.send(form);
    });
    if (status === 401 && attempt === 0 && tokens) {
      if (await recoverFrom401(accessUsed)) continue;
      throw new ApiError(401, MSG.expired);
    }
    if (status < 200 || status >= 300) throw normalizeError(status, json);
    return unwrap(json) as T;
  }
  throw new ApiError(401, MSG.expired);
}

/** Só para testes. */
export function __resetClientForTests() { tokens = null; refreshing = null; expiring = false; }
