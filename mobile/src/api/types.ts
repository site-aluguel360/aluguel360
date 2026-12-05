/**
 * DTOs conforme os serializers do backend (verificados no código em 04/12/2026).
 * Nenhum campo aqui é inventado: cada um existe no serializer citado.
 */

export type Decimal = string; // DRF DecimalField serializa como string

/** authentication/views.py token_response */
export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  user: { id: string; nome: string; email: string; role: string; avatar_url: string | null };
}

/** users/serializers.py AddressSerializer */
export interface Address {
  id: string; cep: string; logradouro: string; numero: string; bairro: string;
  cidade: string; estado: string; complemento: string; is_primary: boolean; created_at: string;
}
export type AddressInput = Omit<Address, 'id' | 'created_at'>;

/** users/serializers.py UserMeSerializer */
export interface Me {
  id: string; nome: string; email: string; telefone: string | null; data_nascimento: string | null;
  avatar_url: string | null; role: string; email_verificado: boolean; created_at: string; addresses: Address[];
}

/** GET /users/me/stats/ — números consolidados da carteira, calculados pelo servidor. */
export interface UserStats {
  imoveis_cadastrados: number; imoveis_publicados: number; imoveis_alugados: number;
  imoveis_rascunho: number; anuncios_ativos: number; total_visualizacoes: number;
  total_favoritos: number; quality_score_medio: number;
}

/** users/serializers.py SessionSerializer */
export interface UserSession {
  id: string; device_name: string | null; device_info: string | null; ip_address: string | null;
  is_active: boolean; created_at: string; last_seen_at: string | null;
}

export type PropertyType = 'CASA' | 'APARTAMENTO' | 'KITNET' | 'COMODO' | 'OUTRO';
export type RoomType = 'quartos' | 'suites' | 'banheiros' | 'salas' | 'garagem' | 'varandas' | 'outros';
export interface Room { tipo: RoomType; quantidade: number }
export type FeatureKey = 'pets' | 'condominio' | 'mobiliado' | 'portaria' | 'area_servico' | 'ar_condicionado' | 'quintal' | 'armarios' | 'wifi';
/**
 * Canais de atendimento do anúncio (etapa 4 do mockup). A API não tem campos próprios para eles,
 * então viajam dentro do JSON `features` do imóvel — único campo livre dos serializers.
 */
export type ChannelKey = 'canal_whatsapp' | 'canal_chat' | 'canal_email';
export type Features = Partial<Record<FeatureKey | ChannelKey, boolean>>;

/** properties/serializers.py PropertySerializer (status é read-only) */
export interface PropertyInput {
  tipo?: PropertyType; area_m2?: number; cep?: string; logradouro?: string; numero?: string; bairro?: string;
  cidade?: string; estado?: string; complemento?: string; referencia?: string; features?: Features; rooms?: Room[];
}
export interface Property extends Required<Omit<PropertyInput, 'rooms'>> {
  id: string; status: string; rooms: (Room & { id: string })[]; created_at: string; updated_at: string;
}

export type ListingStatus = 'RASCUNHO' | 'PUBLICADO' | 'PAUSADO' | 'EXPIRADO' | 'ALUGADO';
export type Garantia = 'CAUCAO' | 'FIADOR' | 'SEM_GARANTIA' | 'SEGURO_FIANCADO';

/** listings/serializers.py ListingWriteSerializer */
export interface ListingInput {
  property?: string; titulo?: string; descricao?: string; extra_info?: string; aluguel?: Decimal | number;
  negociavel?: boolean; condominio_valor?: Decimal | number | null; condominio_incluido?: boolean;
  iptu_valor?: Decimal | number | null; iptu_incluido?: boolean; outras_taxas?: string; garantia?: Garantia;
}

/** listings/serializers.py MediaThumbnailSerializer */
export interface MediaThumb { id: string; thumbnail_url: string | null; url_optimized: string | null; tipo: 'FOTO' | 'VIDEO'; is_highlight: boolean }

/** listings/serializers.py ListingDetailSerializer (usado também por /listings/mine/) */
export interface Listing {
  id: string; titulo: string; descricao: string; extra_info: string; aluguel: Decimal; negociavel: boolean;
  condominio_valor: Decimal | null; condominio_incluido: boolean; iptu_valor: Decimal | null; iptu_incluido: boolean;
  outras_taxas: string; garantia: Garantia; status: ListingStatus; views_count: number; favorites_count: number;
  quality_score: number | null; published_at: string | null; expires_at: string | null;
  property_rooms: Room[]; property_features: Features; property_location: { latitude: number; longitude: number } | null;
  property_address: {
    cep: string; logradouro: string; numero: string; bairro: string; cidade: string; estado: string;
    complemento: string; referencia: string; tipo: PropertyType; area_m2: number;
  };
  medias: MediaThumb[]; created_at: string;
}

/** media/serializers.py MediaSerializer */
export interface Media {
  id: string; property: string | null; listing: string | null; tipo: 'FOTO' | 'VIDEO'; url: string;
  url_optimized: string | null; thumbnail_url: string | null; nome: string; tamanho_mb: number;
  is_highlight: boolean; ordem: number; created_at: string;
}

/** media/serializers.py StorageQuotaSerializer */
export interface Quota {
  fotos_count: number; videos_count: number; total_mb_used: number; total_mb_limit: number;
  usage_percent: number; available_mb: number;
}

/** notifications/serializers.py NotificationSerializer */
export interface AppNotification {
  id: string; tipo: string; titulo: string; mensagem: string; data: Record<string, unknown> | null; lida: boolean; created_at: string;
}

/** common/pagination.py MobileCursorPagination (já desembrulhado pelo cliente) */
export interface CursorPage<T> { results: T[]; next: string | null; previous: string | null; count: null }
