import type { ListingStatus } from '../api/types';

/**
 * Fonte ÚNICA de rótulo, estilo e ações por situação do anúncio (Mobile_tasks A.4).
 * "Em análise", "Reprovado" e "Precisa de revisão" NÃO existem na API (D-01) e não aparecem aqui.
 */
export type ListingAction = 'continuar' | 'editar' | 'pausar' | 'reativar' | 'renovar' | 'encerrar' | 'remover';

export interface StatusInfo {
  label: string;
  chip: 'published' | 'paused' | 'neutral' | 'rented';
  actions: ListingAction[];
}

const MAP: Record<ListingStatus, StatusInfo> = {
  RASCUNHO: { label: 'Rascunho', chip: 'neutral', actions: ['continuar', 'remover'] },
  PUBLICADO: { label: 'Publicado', chip: 'published', actions: ['editar', 'pausar', 'encerrar'] },
  PAUSADO: { label: 'Pausado', chip: 'paused', actions: ['editar', 'reativar', 'encerrar'] },
  EXPIRADO: { label: 'Expirado', chip: 'neutral', actions: ['renovar', 'remover'] },
  ALUGADO: { label: 'Alugado', chip: 'rented', actions: [] },
};

const UNKNOWN: StatusInfo = { label: 'Situação indisponível', chip: 'neutral', actions: [] };

export function statusInfo(status: string | null | undefined): StatusInfo {
  return (status && MAP[status as ListingStatus]) || UNKNOWN;
}

/** Ações que publicam (publish) e por isso exigem validação de completeza local (V.6). */
export const PUBLISHING_ACTIONS: ListingAction[] = ['reativar', 'renovar'];

/** Filtros oferecidos na lista: só situações reais. */
export const STATUS_FILTERS: { value: ListingStatus | 'TODOS'; label: string }[] = [
  { value: 'TODOS', label: 'Todos' },
  { value: 'PUBLICADO', label: 'Publicados' },
  { value: 'PAUSADO', label: 'Pausados' },
  { value: 'RASCUNHO', label: 'Rascunhos' },
  { value: 'EXPIRADO', label: 'Expirados' },
  { value: 'ALUGADO', label: 'Alugados' },
];
