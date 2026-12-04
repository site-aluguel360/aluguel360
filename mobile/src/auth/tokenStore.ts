import { SecureStoragePlugin } from 'capacitor-secure-storage-plugin';
import type { Tokens } from '../api/client';

/** Tokens SOMENTE no armazenamento seguro (Android Keystore). Senha nunca é guardada. */
const ACCESS = 'a360.access';
const REFRESH = 'a360.refresh';

async function getKey(key: string): Promise<string | null> {
  try { return (await SecureStoragePlugin.get({ key })).value || null; } catch { return null; }
}

export const tokenStore = {
  async load(): Promise<Tokens | null> {
    const [access, refresh] = await Promise.all([getKey(ACCESS), getKey(REFRESH)]);
    return access && refresh ? { access, refresh } : null;
  },
  async save(t: Tokens) {
    await SecureStoragePlugin.set({ key: ACCESS, value: t.access });
    await SecureStoragePlugin.set({ key: REFRESH, value: t.refresh });
  },
  async clear() {
    await Promise.all([ACCESS, REFRESH].map((key) => SecureStoragePlugin.remove({ key }).catch(() => undefined)));
  },
};
