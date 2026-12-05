import { useMemo, useSyncExternalStore } from 'react';
import type { Listing } from '../api/types';
import { mockLeads, type Lead, type LeadMessage } from '../mocks/engagement';

/**
 * Lidos, respostas e réplicas de avaliação feitos nesta sessão, sobre os dados SIMULADOS de
 * mocks/engagement.ts (a API não tem esses domínios). Compartilhado para o selo da aba,
 * a Início e a lista mostrarem o mesmo número.
 */
interface Estado { lidos: string[]; enviadas: Record<string, LeadMessage[]>; replicas: Record<string, string> }

const vazio: Estado = { lidos: [], enviadas: {}, replicas: {} };
let estado = vazio;
const ouvintes = new Set<() => void>();
const mudar = (parte: Partial<Estado>) => { estado = { ...estado, ...parte }; ouvintes.forEach((o) => o()); };

export const leadsStore = {
  get: () => estado,
  subscribe: (o: () => void) => { ouvintes.add(o); return () => { ouvintes.delete(o); }; },
  ler: (id: string) => { if (!estado.lidos.includes(id)) mudar({ lidos: [...estado.lidos, id] }); },
  enviar: (id: string, texto: string) => {
    const antes = estado.enviadas[id] ?? [];
    mudar({ enviadas: { ...estado.enviadas, [id]: [...antes, { id: `${id}-r${antes.length}`, autor: 'proprietario', texto, quando: 'Agora' }] } });
  },
  replicar: (id: string, texto: string) => mudar({ replicas: { ...estado.replicas, [id]: texto } }),
  reset: () => mudar(vazio),
};

export const useSessaoLeads = () => useSyncExternalStore(leadsStore.subscribe, leadsStore.get);

export function useLeads(listings: Listing[]): Lead[] {
  const { lidos, enviadas } = useSessaoLeads();
  return useMemo(() => mockLeads(listings).map((l) => ({
    ...l,
    naoLido: l.naoLido && !lidos.includes(l.id) && !enviadas[l.id],
    quando: enviadas[l.id] ? 'Agora' : l.quando,
    mensagens: [...l.mensagens, ...(enviadas[l.id] ?? [])],
  })), [listings, lidos, enviadas]);
}
