import { useSyncExternalStore } from 'react';
import { listingsApi } from '../api/services';
import type { Listing } from '../api/types';
import { excluidos } from './excluidos';

/**
 * Carteira do proprietário (/listings/mine/), compartilhada por Início, Imóveis e Detalhe.
 * Uma única fonte evita chamadas repetidas. Fica só em memória e é limpa ao sair.
 * Detalhe usa estes dados porque GET /listings/{id}/ não encontra rascunho/pausado (F-04).
 */
export interface ListingsState {
  items: Listing[];
  next: string | null;
  status: 'idle' | 'loading' | 'ready' | 'error';
  loadingMore: boolean;
  error: string | null;
  moreError: string | null;
  loadedAt: number | null;
}

const initial: ListingsState = { items: [], next: null, status: 'idle', loadingMore: false, error: null, moreError: null, loadedAt: null };
let state = initial;
const listeners = new Set<() => void>();
const emit = (patch: Partial<ListingsState>) => { state = { ...state, ...patch }; listeners.forEach((l) => l()); };

let inflight: Promise<void> | null = null;

export const listingsStore = {
  get: () => state,
  subscribe: (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; },

  /** Recarrega a primeira página. Mantém os dados antigos visíveis em caso de falha (offline). */
  refresh(): Promise<void> {
    if (inflight) return inflight;
    emit({ status: state.items.length ? state.status : 'loading', error: null });
    inflight = listingsApi.mine()
      .then((page) => emit({ items: excluidos.filtrar(page.results), next: page.next, status: 'ready', loadedAt: Date.now(), moreError: null }))
      .catch((e: Error) => emit({ status: 'error', error: e.message }))
      .finally(() => { inflight = null; });
    return inflight;
  },

  /** Garante dados carregados; se já há carregamento em curso, espera por ele. */
  ensureLoaded(): Promise<void> {
    if (inflight) return inflight;
    return state.status === 'idle' ? listingsStore.refresh() : Promise.resolve();
  },

  async loadMore() {
    if (!state.next || state.loadingMore) return;
    emit({ loadingMore: true, moreError: null });
    try {
      const page = await listingsApi.mine(state.next);
      const known = new Set(state.items.map((i) => i.id));
      emit({ items: [...state.items, ...excluidos.filtrar(page.results).filter((i) => !known.has(i.id))], next: page.next, loadingMore: false });
    } catch (e) {
      emit({ loadingMore: false, moreError: (e as Error).message });
    }
  },

  find: (id: string) => state.items.find((i) => i.id === id) ?? null,
  reset: () => emit(initial),
};

export function useListings(): ListingsState {
  return useSyncExternalStore(listingsStore.subscribe, listingsStore.get);
}
