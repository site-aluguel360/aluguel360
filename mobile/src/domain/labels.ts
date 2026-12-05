import type { FeatureKey, Garantia, RoomType } from '../api/types';

export const ROOM_TYPES: { value: RoomType; label: string; singular: string; padrao: number }[] = [
  { value: 'quartos', label: 'Quartos', singular: 'Quarto', padrao: 2 },
  { value: 'suites', label: 'Suítes', singular: 'Suíte', padrao: 0 },
  { value: 'banheiros', label: 'Banheiros', singular: 'Banheiro', padrao: 1 },
  { value: 'salas', label: 'Salas', singular: 'Sala', padrao: 1 },
  { value: 'garagem', label: 'Garagem', singular: 'Vaga de Garagem', padrao: 1 },
  { value: 'varandas', label: 'Varandas', singular: 'Varanda', padrao: 0 },
  { value: 'outros', label: 'Outros', singular: 'Cômodo Extra', padrao: 0 },
];

export const FEATURES: { value: FeatureKey; label: string }[] = [
  { value: 'mobiliado', label: 'Mobiliado' },
  { value: 'pets', label: 'Aceita Pets' },
  { value: 'portaria', label: 'Portaria 24h' },
  { value: 'area_servico', label: 'Área de Serviço' },
  { value: 'ar_condicionado', label: 'Ar-Condicionado' },
  { value: 'quintal', label: 'Quintal' },
  { value: 'armarios', label: 'Armários Embutidos' },
  { value: 'wifi', label: 'Wi-Fi Incluso' },
];

export const GARANTIAS: { value: Garantia; label: string }[] = [
  { value: 'SEM_GARANTIA', label: 'Sem garantia' },
  { value: 'CAUCAO', label: 'Caução' },
  { value: 'FIADOR', label: 'Fiador' },
  { value: 'SEGURO_FIANCADO', label: 'Seguro Fiançado' },
];

export const UFS = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];

export const labelOf = <T extends string>(list: { value: T; label: string }[], v: T | string | null | undefined) =>
  list.find((i) => i.value === v)?.label ?? '—';
