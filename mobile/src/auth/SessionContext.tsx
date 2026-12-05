import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { configureSession, getRefreshToken, setTokens } from '../api/client';
import { ApiError } from '../api/errors';
import { authApi, healthApi, usersApi } from '../api/services';
import type { Me } from '../api/types';
import { listingsStore } from '../state/listingsStore';
import { vinculos } from '../features/anunciar/vinculos';
import { leadsStore } from '../state/leadsStore';
import { tokenStore } from './tokenStore';

export type SessionStatus = 'starting' | 'unreachable' | 'anonymous' | 'authenticated' | 'expired';

interface SessionValue {
  status: SessionStatus;
  user: Me | null;
  startupError: string | null;
  bootstrap: () => Promise<void>;
  login: (email: string, senha: string) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (u: Me) => void;
  /** Limpa a sessão local sem chamar a API (ex.: após excluir a conta). */
  clearLocal: () => Promise<void>;
}

const Ctx = createContext<SessionValue | null>(null);

/** Art. VII.9: ao sair, limpar tokens, caches de consulta e dados locais. */
async function wipeLocal() {
  setTokens(null);
  await tokenStore.clear();
  listingsStore.reset();
  leadsStore.reset();
  vinculos.limpar();
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SessionStatus>('starting');
  const [user, setUser] = useState<Me | null>(null);
  const [startupError, setStartupError] = useState<string | null>(null);

  useEffect(() => {
    configureSession({
      save: tokenStore.save,
      clear: async () => { await wipeLocal(); },
      onExpired: () => { setUser(null); setStatus('expired'); },
    });
  }, []);

  /**
   * Splash: acorda a API e então decide Início ou Login. Sem loop.
   * O warm-up vale também para quem ainda não entrou: assim a espera pela instância suspensa
   * acontece na splash, com o vídeo da marca, e não no primeiro toque em "Entrar".
   */
  const bootstrap = useCallback(async () => {
    setStatus('starting');
    setStartupError(null);
    const tokens = await tokenStore.load();
    try {
      await healthApi.warmup();
    } catch (e) {
      // Resposta de erro ainda significa servidor de pé; só a falha de rede impede seguir.
      if (e instanceof ApiError && e.status === 0) {
        setStartupError(e.message);
        setStatus('unreachable');
        return;
      }
    }
    if (!tokens) { setStatus('anonymous'); return; }
    setTokens(tokens);
    try {
      setUser(await usersApi.me());
      setStatus('authenticated');
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return; // onExpired já tratou
      if (e instanceof ApiError && e.status === 0) {
        setStartupError(e.message);
        setStatus('unreachable');
        return;
      }
      await wipeLocal();
      setStatus('anonymous');
    }
  }, []);

  const login = useCallback(async (email: string, senha: string) => {
    const res = await authApi.login(email.trim(), senha);
    const tokens = { access: res.access_token, refresh: res.refresh_token };
    setTokens(tokens);
    await tokenStore.save(tokens);
    try {
      setUser(await usersApi.me());
    } catch {
      setUser({ ...res.user, telefone: null, data_nascimento: null, email_verificado: false, created_at: '', addresses: [] });
    }
    setStatus('authenticated');
  }, []);

  const logout = useCallback(async () => {
    const refresh = getRefreshToken();
    if (refresh) await authApi.logout(refresh).catch(() => undefined); // falhou? limpa local mesmo assim
    await wipeLocal();
    setUser(null);
    setStatus('anonymous');
  }, []);

  const clearLocal = useCallback(async () => { await wipeLocal(); setUser(null); setStatus('anonymous'); }, []);

  const value = useMemo(
    () => ({ status, user, startupError, bootstrap, login, logout, setUser, clearLocal }),
    [status, user, startupError, bootstrap, login, logout, clearLocal],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSession(): SessionValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useSession fora do SessionProvider');
  return v;
}
