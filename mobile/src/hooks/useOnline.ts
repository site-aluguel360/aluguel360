import { useSyncExternalStore } from 'react';

const subscribe = (cb: () => void) => {
  window.addEventListener('online', cb);
  window.addEventListener('offline', cb);
  return () => { window.removeEventListener('online', cb); window.removeEventListener('offline', cb); };
};

/** Conexão do aparelho. Offline: leitura mostra cache, escrita fica desabilitada com explicação. */
export function useOnline(): boolean {
  return useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
}

export const OFFLINE_ACTION_HINT = 'Sem conexão. Conecte-se à internet para fazer esta ação.';
