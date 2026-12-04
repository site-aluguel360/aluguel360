import type { Features, Garantia, Listing, ListingInput, PropertyInput, PropertyType, Room } from '../api/types';
import { decimalToInput, maskCep, onlyDigits, parseBRL, toNumber } from '../domain/formatters';
import { ROOM_TYPES } from '../domain/labels';

/** Estado do assistente. Campos de dinheiro ficam como texto digitado; viram decimal só no payload. */
export interface WizardForm {
  tipo: PropertyType;
  area_m2: number;
  rooms: Room[];
  features: Features;
  cep: string; logradouro: string; numero: string; bairro: string; cidade: string; estado: string;
  complemento: string; referencia: string;
  aluguel: string; negociavel: boolean;
  condominio_valor: string; condominio_incluido: boolean;
  iptu_valor: string; iptu_incluido: boolean;
  outras_taxas: string; garantia: Garantia;
  titulo: string; descricao: string; extra_info: string;
}

export const emptyForm = (): WizardForm => ({
  tipo: 'CASA', area_m2: 0, rooms: ROOM_TYPES.map((r) => ({ tipo: r.value, quantidade: 0 })), features: {},
  cep: '', logradouro: '', numero: '', bairro: '', cidade: '', estado: '', complemento: '', referencia: '',
  aluguel: '', negociavel: false, condominio_valor: '', condominio_incluido: false, iptu_valor: '', iptu_incluido: false,
  outras_taxas: '', garantia: 'SEM_GARANTIA', titulo: '', descricao: '', extra_info: '',
});

export function formFromListing(l: Listing): WizardForm {
  const a = l.property_address;
  const base = emptyForm();
  return {
    ...base,
    tipo: a.tipo, area_m2: toNumber(a.area_m2),
    rooms: base.rooms.map((r) => ({ tipo: r.tipo, quantidade: l.property_rooms.find((x) => x.tipo === r.tipo)?.quantidade ?? 0 })),
    features: { ...(l.property_features ?? {}) },
    cep: maskCep(a.cep ?? ''), logradouro: a.logradouro ?? '', numero: a.numero ?? '', bairro: a.bairro ?? '',
    cidade: a.cidade ?? '', estado: a.estado ?? '', complemento: a.complemento ?? '', referencia: a.referencia ?? '',
    aluguel: toNumber(l.aluguel) > 0 ? decimalToInput(l.aluguel) : '', negociavel: l.negociavel,
    condominio_valor: decimalToInput(l.condominio_valor), condominio_incluido: l.condominio_incluido,
    iptu_valor: decimalToInput(l.iptu_valor), iptu_incluido: l.iptu_incluido,
    outras_taxas: l.outras_taxas ?? '', garantia: l.garantia,
    titulo: l.titulo ?? '', descricao: l.descricao ?? '', extra_info: l.extra_info ?? '',
  };
}

/** Somente campos do PropertySerializer. `rooms` vai sempre completo (a API substitui todos). */
export function propertyPayload(f: WizardForm, step: 1 | 2 | 3): PropertyInput {
  if (step === 1) return { tipo: f.tipo, area_m2: f.area_m2 };
  if (step === 2) return { features: f.features, rooms: f.rooms.filter((r) => r.quantidade > 0) };
  return {
    cep: onlyDigits(f.cep), logradouro: f.logradouro.trim(), numero: f.numero.trim(), bairro: f.bairro.trim(),
    cidade: f.cidade.trim(), estado: f.estado.trim().toUpperCase(), complemento: f.complemento.trim(), referencia: f.referencia.trim(),
  };
}

/** Somente campos do ListingWriteSerializer. */
export function listingPayload(f: WizardForm, step: 5 | 6): ListingInput {
  if (step === 5) {
    return {
      aluguel: parseBRL(f.aluguel) ?? '0.00', negociavel: f.negociavel,
      condominio_valor: parseBRL(f.condominio_valor), condominio_incluido: f.condominio_incluido,
      iptu_valor: parseBRL(f.iptu_valor), iptu_incluido: f.iptu_incluido,
      outras_taxas: f.outras_taxas.trim(), garantia: f.garantia,
    };
  }
  return { titulo: f.titulo.trim(), descricao: f.descricao.trim(), extra_info: f.extra_info.trim() };
}
