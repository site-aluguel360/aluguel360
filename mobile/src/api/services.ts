import { request, upload } from './client';
import type {
  Address, AddressInput, AppNotification, CursorPage, Listing, ListingInput, LoginResponse, Me, Media,
  Property, PropertyInput, Quota, UserSession, UserStats,
} from './types';

/**
 * Um método por endpoint USADO pelo app (Matriz A.2). Nenhuma tela chama fetch diretamente.
 * Não usados de propósito: GET /listings/{id}/ (só acha PUBLICADO e infla views — F-04),
 * /auth/register/ (D-10), /auth/devices/* (push bloqueado — D-09).
 */

export const authApi = {
  login: (email: string, senha: string) =>
    request<LoginResponse>('/auth/login/', { method: 'POST', body: { email, senha }, auth: false }),
  logout: (refresh_token: string) =>
    request<{ message: string }>('/auth/logout/', { method: 'POST', body: { refresh_token }, timeoutMs: 8000 }),
  forgotPassword: (email: string) =>
    request<{ message: string }>('/auth/forgot-password/', { method: 'POST', body: { email }, auth: false }),
  verifyOtp: (email: string, codigo: string) =>
    request<{ message: string }>('/auth/verify-otp/', { method: 'POST', body: { email, codigo }, auth: false }),
  resetPassword: (email: string, codigo: string, nova_senha: string, confirmar_nova_senha: string) =>
    request<{ message: string }>('/auth/reset-password/', {
      method: 'POST', body: { email, codigo, nova_senha, confirmar_nova_senha }, auth: false,
    }),
};

export const healthApi = {
  /**
   * Acorda a API e confirma que ela responde. A hospedagem suspende instâncias ociosas e o
   * primeiro acesso pode levar perto de um minuto — daí o tempo limite bem maior que o padrão.
   */
  warmup: (signal?: AbortSignal) =>
    request<unknown>('/listings/?page_size=1', { auth: false, signal, timeoutMs: 90000 }),
};

export const usersApi = {
  me: () => request<Me>('/users/me/'),
  stats: () => request<UserStats>('/users/me/stats/'),
  updateMe: (data: Partial<Pick<Me, 'nome' | 'telefone' | 'data_nascimento'>>) =>
    request<Me>('/users/me/', { method: 'PATCH', body: data }),
  deleteMe: () => request<void>('/users/me/', { method: 'DELETE' }),
  createAddress: (data: AddressInput) => request<Address>('/users/me/addresses/', { method: 'POST', body: data }),
  updateAddress: (id: string, data: Partial<AddressInput>) =>
    request<Address>(`/users/me/addresses/${id}/`, { method: 'PATCH', body: data }),
  deleteAddress: (id: string) => request<void>(`/users/me/addresses/${id}/`, { method: 'DELETE' }),
  sessions: () => request<CursorPage<UserSession>>('/users/me/sessions/?page_size=50'),
  endSession: (id: string) => request<void>(`/users/me/sessions/${id}/`, { method: 'DELETE' }),
};

export const listingsApi = {
  /** Segue o `next` devolvido pelo servidor; nunca monta cursor (V.8). */
  mine: (next?: string | null) => request<CursorPage<Listing>>(next ?? '/listings/mine/?page_size=50'),
  update: (id: string, data: ListingInput) => request<Listing>(`/listings/${id}/`, { method: 'PATCH', body: data }),
  publish: (id: string) => request<{ message: string }>(`/listings/${id}/publish/`, { method: 'POST' }),
  pause: (id: string) => request<{ message: string }>(`/listings/${id}/pause/`, { method: 'POST' }),
  /** Soft delete: o anúncio vira EXPIRADO ("Encerrar anúncio"). */
  end: (id: string) => request<void>(`/listings/${id}/`, { method: 'DELETE' }),
};

export const propertiesApi = {
  /** Só os imóveis do próprio usuário. */
  list: (next?: string | null) => request<CursorPage<Property>>(next ?? '/properties/?page_size=50'),
  update: (id: string, data: PropertyInput) => request<Property>(`/properties/${id}/`, { method: 'PATCH', body: data }),
  remove: (id: string) => request<void>(`/properties/${id}/`, { method: 'DELETE' }),
};

export const mediaApi = {
  list: (next?: string | null) => request<CursorPage<Media>>(next ?? '/media/?page_size=50'),
  quota: () => request<Quota>('/media/quota/'),
  upload: (
    file: Blob, fileName: string, tipo: 'FOTO' | 'VIDEO',
    ids: { property?: string | null; listing: string }, nome: string,
    onProgress: (f: number) => void, signal?: AbortSignal,
  ) => {
    const form = new FormData();
    form.append('file', file, fileName);
    form.append('tipo', tipo);
    if (ids.property) form.append('property', ids.property);
    form.append('listing', ids.listing);
    form.append('nome', nome);
    return upload<Media>('/media/', form, onProgress, signal);
  },
  setHighlight: (id: string) => request<Media>(`/media/${id}/set_highlight/`, { method: 'POST' }),
  remove: (id: string) => request<void>(`/media/${id}/`, { method: 'DELETE' }),
};

export const notificationsApi = {
  list: (next?: string | null) => request<CursorPage<AppNotification>>(next ?? '/notifications/?page_size=20'),
  read: (id: string) => request<AppNotification>(`/notifications/${id}/read/`, { method: 'PATCH' }),
  readAll: () => request<{ updated: number }>('/notifications/read-all/', { method: 'POST' }),
};

/** ViaCEP é consultado no cliente (como no web, src/lib/viacep.js); falha nunca bloqueia o preenchimento. */
export async function lookupCep(cep: string, signal?: AbortSignal) {
  const digits = cep.replace(/\D/g, '');
  if (digits.length !== 8) return null;
  const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`, { signal });
  if (!res.ok) throw new Error('cep');
  const d = (await res.json()) as { erro?: boolean; logradouro?: string; bairro?: string; localidade?: string; uf?: string };
  if (d.erro) return null;
  return { logradouro: d.logradouro ?? '', bairro: d.bairro ?? '', cidade: d.localidade ?? '', estado: d.uf ?? '' };
}
