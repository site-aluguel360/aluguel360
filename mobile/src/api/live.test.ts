import { beforeAll, describe, expect, it } from 'vitest';
import { __resetClientForTests, getRefreshToken, setTokens } from './client';
import { authApi, healthApi, usersApi } from './services';

/**
 * Fumaça contra a API de verdade: confere o contrato (envelope, nomes de campos, renovação)
 * que os testes de unidade não alcançam. Depende de rede, então só roda sob demanda:
 *
 *   LIVE_EMAIL=... LIVE_SENHA=... VITE_API_URL=https://.../api/v1 npx vitest run live
 */
const email = process.env.LIVE_EMAIL;
const senha = process.env.LIVE_SENHA;
const run = email && senha ? describe : describe.skip;

run('API hospedada', () => {
  beforeAll(() => {
    __resetClientForTests();
  });

  it('acorda e responde', async () => {
    await expect(healthApi.warmup()).resolves.toBeDefined();
  }, 120_000);

  it('entra, lê o perfil, renova o token e sai', async () => {
    const res = await authApi.login(email!, senha!);
    expect(res.access_token).toBeTruthy();
    expect(res.refresh_token).toBeTruthy();
    setTokens({ access: res.access_token, refresh: res.refresh_token });

    const me = await usersApi.me();
    expect(me.email).toBe(email);
    expect(me.id).toBeTruthy();

    const stats = await usersApi.stats();
    expect(typeof stats.imoveis_cadastrados).toBe('number');
    expect(typeof stats.total_visualizacoes).toBe('number');

    // Um access inválido força o 401 e prova que a renovação acontece sozinha.
    setTokens({ access: 'invalido', refresh: res.refresh_token });
    await expect(usersApi.me()).resolves.toMatchObject({ email });

    // A renovação gira o refresh e descarta o anterior: sair exige o token atual do cliente.
    await expect(authApi.logout(getRefreshToken()!)).resolves.toBeDefined();
  }, 120_000);
});
