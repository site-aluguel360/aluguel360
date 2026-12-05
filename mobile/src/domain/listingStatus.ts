import type { ListingStatus } from '../api/types';

/** Rótulo do mockup e a ação de um toque ("Pausar" / "Ativar") para cada situação da API. */
export interface StatusInfo { label: string; acao: '' | 'Pausar' | 'Ativar' | 'Publicar' }

const MAP: Record<ListingStatus, StatusInfo> = {
  PUBLICADO: { label: 'Ativo', acao: 'Pausar' },
  PAUSADO: { label: 'Pausado', acao: 'Ativar' },
  ALUGADO: { label: 'Alugado', acao: '' },
  RASCUNHO: { label: 'Rascunho', acao: 'Publicar' },
  EXPIRADO: { label: 'Expirado', acao: 'Ativar' },
};

export const statusInfo = (status: string | null | undefined): StatusInfo =>
  (status && MAP[status as ListingStatus]) || { label: 'Indisponível', acao: '' };
