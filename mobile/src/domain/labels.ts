import type { FeatureKey, Garantia, PropertyType, RoomType } from '../api/types';

export const PROPERTY_TYPES: { value: PropertyType; label: string }[] = [
  { value: 'CASA', label: 'Casa' },
  { value: 'APARTAMENTO', label: 'Apartamento' },
  { value: 'KITNET', label: 'Kitnet' },
  { value: 'COMODO', label: 'Cômodo' },
  { value: 'OUTRO', label: 'Outro' },
];

export const ROOM_TYPES: { value: Exclude<RoomType, 'outros'>; label: string; singular: string }[] = [
  { value: 'quartos', label: 'Quartos', singular: 'Quarto' },
  { value: 'suites', label: 'Suítes', singular: 'Suíte' },
  { value: 'banheiros', label: 'Banheiros', singular: 'Banheiro' },
  { value: 'salas', label: 'Salas', singular: 'Sala' },
  { value: 'garagem', label: 'Vagas de garagem', singular: 'Garagem' },
  { value: 'varandas', label: 'Varandas', singular: 'Varanda' },
];

export const FEATURES: { value: FeatureKey; label: string }[] = [
  { value: 'pets', label: 'Aceita pets' },
  { value: 'mobiliado', label: 'Mobiliado' },
  { value: 'suite', label: 'Tem suíte' },
  { value: 'condominio', label: 'Em condomínio' },
  { value: 'portaria', label: 'Portaria' },
  { value: 'iptu', label: 'IPTU incluso' },
  { value: 'escolas', label: 'Próximo a escolas' },
  { value: 'transporte', label: 'Próximo a transporte público' },
];

export const GARANTIAS: { value: Garantia; label: string }[] = [
  { value: 'SEM_GARANTIA', label: 'Sem garantia' },
  { value: 'CAUCAO', label: 'Caução' },
  { value: 'FIADOR', label: 'Fiador' },
  { value: 'SEGURO_FIANCADO', label: 'Seguro fiança' },
];

export const UFS = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];

export const labelOf = <T extends string>(list: { value: T; label: string }[], v: T | string | null | undefined) =>
  list.find((i) => i.value === v)?.label ?? '—';
