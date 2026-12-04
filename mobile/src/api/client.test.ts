import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { __resetClientForTests, configureSession, localizeUrls, request, setTokens, unwrap } from './client';
import { ApiError, MSG, normalizeError } from './errors';

const json = (status: number, body: unknown) =>
  new Response(body === undefined ? null : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('unwrap (envelope)', () => {
  it('desembrulha sucesso simples', () => {
    expect(unwrap({ success: true, data: { id: 1 } })).toEqual({ id: 1 });
  });
  it('desembrulha lista paginada duplamente envolvida', () => {
    const body = { success: true, data: { success: true, data: { results: [1], next: 'n', previous: null, count: null } } };
    expect(unwrap(body)).toEqual({ results: [1], next: 'n', previous: null, count: null });
  });
  it('para em 4 níveis e não mexe em objetos sem success', () => {
    expect(unwrap({ results: [] })).toEqual({ results: [] });
    let deep: unknown = { x: 1 };
    for (let i = 0; i < 6; i++) deep = { success: true, data: deep };
    expect(unwrap(deep)).toEqual({ success: true, data: { success: true, data: { x: 1 } } });
  });
});

describe('normalizeError (3 formatos)', () => {
  it('formato do exception handler com erros de campo', () => {
    const e = normalizeError(400, { success: false, error: "{'email': [ErrorDetail(string='x')]}", details: { email: ['E-mail inválido.'] } });
    expect(e.fieldErrors).toEqual({ email: 'E-mail inválido.' });
    expect(e.message).toBe(MSG.fields);
  });
  it('non_field_errors vira mensagem (login incorreto)', () => {
    const e = normalizeError(400, { success: false, error: '[ErrorDetail]', details: { non_field_errors: ['Email ou senha incorretos.'] } });
    expect(e.message).toBe('Email ou senha incorretos.');
  });
  it('formato { error }', () => {
    expect(normalizeError(400, { error: 'Código inválido ou expirado.' }).message).toBe('Código inválido ou expirado.');
  });
  it('formato { detail }', () => {
    expect(normalizeError(400, { detail: 'Algo deu errado.' }).message).toBe('Algo deu errado.');
  });
  it('429, 404, 500 e 401 têm mensagens amigáveis', () => {
    expect(normalizeError(429, { error: 'x' }).message).toBe(MSG.rateLimit);
    expect(normalizeError(404, {}).message).toBe(MSG.notFound);
    expect(normalizeError(500, undefined).message).toBe(MSG.server);
    expect(normalizeError(401, {}).message).toBe(MSG.expired);
  });
  it('507 (quota) usa a mensagem do servidor', () => {
    expect(normalizeError(507, { error: 'Quota de armazenamento excedida.' }).message).toBe('Quota de armazenamento excedida.');
  });
});

describe('request + sessão', () => {
  const saved: { access: string; refresh: string }[] = [];
  let expired = 0;
  const fetchMock = vi.fn();

  beforeEach(() => {
    __resetClientForTests();
    saved.length = 0; expired = 0;
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    configureSession({ save: async (t) => { saved.push(t); }, clear: async () => {}, onExpired: () => { expired++; } });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('falha de rede vira ApiError de rede', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await expect(request('/x/')).rejects.toMatchObject({ kind: 'network', message: MSG.network });
  });

  it('3 requisições 401 simultâneas geram UMA renovação e gravam o NOVO refresh', async () => {
    setTokens({ access: 'old', refresh: 'r1' });
    let refreshCalls = 0;
    fetchMock.mockImplementation(async (url: string, init: RequestInit) => {
      if (url.endsWith('/auth/token/refresh/')) {
        refreshCalls++;
        await new Promise((r) => setTimeout(r, 10));
        return json(200, { success: true, data: { access: 'new', refresh: 'r2' } });
      }
      const auth = (init.headers as Record<string, string>).Authorization;
      return auth === 'Bearer new' ? json(200, { success: true, data: { ok: true } }) : json(401, { detail: 'expired' });
    });
    const res = await Promise.all([request('/a/'), request('/b/'), request('/c/')]);
    expect(res).toEqual([{ ok: true }, { ok: true }, { ok: true }]);
    expect(refreshCalls).toBe(1);
    expect(saved).toEqual([{ access: 'new', refresh: 'r2' }]);
  });

  it('duas renovações seguidas usam o refresh mais novo', async () => {
    setTokens({ access: 'a0', refresh: 'r1' });
    const sentRefresh: string[] = [];
    let current = 'a0';
    fetchMock.mockImplementation(async (url: string, init: RequestInit) => {
      if (url.endsWith('/auth/token/refresh/')) {
        const { refresh } = JSON.parse(String(init.body));
        sentRefresh.push(refresh);
        current = `a-${refresh}`;
        return json(200, { success: true, data: { access: current, refresh: `${refresh}+` } });
      }
      const auth = (init.headers as Record<string, string>).Authorization;
      return auth === `Bearer ${current}` && current !== 'a0' ? json(200, { success: true, data: 1 }) : json(401, {});
    });
    await request('/x/');
    current = 'invalidated'; // access expirou de novo
    await request('/y/');
    expect(sentRefresh).toEqual(['r1', 'r1+']);
  });

  it('refresh falho limpa a sessão uma vez e não entra em loop', async () => {
    setTokens({ access: 'a', refresh: 'r' });
    fetchMock.mockImplementation(async (url: string) =>
      url.endsWith('/auth/token/refresh/') ? json(401, { detail: 'blacklisted' }) : json(401, {}));
    await expect(request('/x/')).rejects.toBeInstanceOf(ApiError);
    expect(expired).toBe(1);
    expect(fetchMock).toHaveBeenCalledTimes(2); // 1 chamada + 1 refresh, sem repetição
  });
});

describe('localizeUrls (proxy de desenvolvimento)', () => {
  const origin = 'http://localhost:8000';
  it('torna relativas as URLs de mídia e o next da paginação', () => {
    const text = JSON.stringify({ url: `${origin}/media/a.jpg`, next: `${origin}/api/v1/listings/mine/?cursor=x` });
    expect(JSON.parse(localizeUrls(text, origin))).toEqual({ url: '/media/a.jpg', next: '/listings/mine/?cursor=x' });
  });
  it('sem proxy não altera nada', () => {
    const text = `{"url":"${origin}/media/a.jpg"}`;
    expect(localizeUrls(text, null)).toBe(text);
  });
});
