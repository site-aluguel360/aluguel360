import type { FeatureKey, Features, Garantia, Listing, ListingInput, PropertyInput, PropertyType, RoomType } from '../../api/types';
import { decimalToInput, maskCep, onlyDigits, parseBRL, toNumber } from '../../domain/formatters';
import { FEATURES, ROOM_TYPES } from '../../domain/labels';
import { isCep, isUF } from '../../domain/validators';

/** Dados do "+ Anunciar" do mockup (6 etapas), mapeados para Property, Media e Listing. */

export const ETAPAS = ['Tipo e Endereço', 'Medidas e Cômodos', 'Comodidades e Regras', 'Fotos Obrigatórias e Vídeo', 'Título e Descrição', 'Valores e Garantia'];
export const ULTIMA = ETAPAS.length;
export const MAX_COMODOS = 10;
export const DESCRICAO_MINIMA = 100;

export type Tipo = 'apartamento' | 'casa' | 'kitnet' | 'condominio' | 'outro';
/** "Condomínio" é CASA com a característica `condominio`: a API não tem esse tipo. */
export const TIPOS: { id: Tipo; rotulo: string; api: PropertyType }[] = [
  { id: 'apartamento', rotulo: 'Apartamento', api: 'APARTAMENTO' },
  { id: 'casa', rotulo: 'Casa', api: 'CASA' },
  { id: 'kitnet', rotulo: 'Kitnet', api: 'KITNET' },
  { id: 'condominio', rotulo: 'Condomínio', api: 'CASA' },
  { id: 'outro', rotulo: 'Outro', api: 'OUTRO' },
];

export interface Anuncio {
  tipo: Tipo; cep: string; estado: string; cidade: string; bairro: string; logradouro: string; numero: string; complemento: string; referencia: string;
  area: string; comodos: Record<RoomType, number>;
  comodidades: Partial<Record<FeatureKey, boolean>>; extraInfo: string;
  titulo: string; descricao: string;
  aluguel: string; negociavel: boolean; condominio: string; condominioIncluso: boolean; iptu: string; iptuIncluso: boolean;
  outrasTaxas: string; garantia: Garantia;
}

const comodosDe = (qtd: (t: (typeof ROOM_TYPES)[number]) => number) =>
  Object.fromEntries(ROOM_TYPES.map((t) => [t.value, qtd(t)])) as Record<RoomType, number>;

export const novoAnuncio = (): Anuncio => ({
  tipo: 'apartamento', cep: '', estado: '', cidade: '', bairro: '', logradouro: '', numero: '', complemento: '', referencia: '',
  area: '', comodos: comodosDe((t) => t.padrao), comodidades: { area_servico: true }, extraInfo: '', titulo: '', descricao: '',
  aluguel: '', negociavel: false, condominio: '', condominioIncluso: true, iptu: '', iptuIncluso: true, outrasTaxas: '', garantia: 'SEM_GARANTIA',
});

export interface Slot { id: string; rotulo: string }
export const CAPA = 'capa';

/** Regra do mockup: 1 foto de capa + 1 por unidade de cômodo informado. */
export const slotsDeFoto = (comodos: Record<RoomType, number>): Slot[] => [
  { id: CAPA, rotulo: 'Foto de Capa (Destaque)' },
  ...ROOM_TYPES.flatMap((t) => Array.from({ length: comodos[t.value] ?? 0 }, (_, i) => ({ id: `${t.value}_${i + 1}`, rotulo: `${t.singular} ${i + 1}` }))),
];

export function sugerirTitulo(a: Anuncio): string {
  const q = a.comodos.quartos;
  const tipo = TIPOS.find((t) => t.id === a.tipo)!.rotulo;
  const local = a.bairro.trim() || a.cidade.trim();
  return `${tipo}${q > 0 ? ` ${q} Quarto${q > 1 ? 's' : ''}` : ''}${local ? ` – ${local}` : ''}`;
}

const numero = (v: string) => Number(parseBRL(v) ?? 0);

export const pacoteEstimado = (a: Anuncio) =>
  numero(a.aluguel) + (a.condominioIncluso ? 0 : numero(a.condominio)) + (a.iptuIncluso ? 0 : numero(a.iptu));

export function imovelDaApi(a: Anuncio): PropertyInput {
  const features: Features = Object.fromEntries(FEATURES.map((f) => [f.value, !!a.comodidades[f.value]]));
  if (a.tipo === 'condominio') features.condominio = true;
  return {
    tipo: TIPOS.find((t) => t.id === a.tipo)!.api,
    cep: onlyDigits(a.cep), estado: a.estado.trim().toUpperCase(), cidade: a.cidade.trim(), bairro: a.bairro.trim(),
    logradouro: a.logradouro.trim(), numero: a.numero.trim(), complemento: a.complemento.trim(), referencia: a.referencia.trim(),
    area_m2: numero(a.area),
    rooms: ROOM_TYPES.filter((t) => a.comodos[t.value] > 0).map((t) => ({ tipo: t.value, quantidade: a.comodos[t.value] })),
    features,
  };
}

export const anuncioDaApi = (a: Anuncio): ListingInput => ({
  titulo: a.titulo.trim() || sugerirTitulo(a),
  descricao: a.descricao.trim(),
  extra_info: a.extraInfo.trim(),
  aluguel: parseBRL(a.aluguel) ?? '0.00',
  negociavel: a.negociavel,
  condominio_incluido: a.condominioIncluso,
  condominio_valor: a.condominioIncluso ? null : parseBRL(a.condominio),
  iptu_incluido: a.iptuIncluso,
  iptu_valor: a.iptuIncluso ? null : parseBRL(a.iptu),
  outras_taxas: a.outrasTaxas.trim(),
  garantia: a.garantia,
});

export type Erros = Partial<Record<'cep' | 'estado' | 'cidade' | 'bairro' | 'logradouro' | 'numero' | 'fotos' | 'descricao' | 'aluguel', string>>;

/** A API aceita qualquer coisa; o mínimo para publicar é conferido aqui. */
export function validar(etapa: number, a: Anuncio, fotosFaltando: number): Erros {
  const e: Erros = {};
  if (etapa === 1) {
    if (!isCep(a.cep)) e.cep = 'CEP com 8 números.';
    if (!isUF(a.estado)) e.estado = 'UF inválida.';
    if (!a.cidade.trim()) e.cidade = 'Informe a cidade.';
    if (!a.bairro.trim()) e.bairro = 'Informe o bairro.';
    if (!a.logradouro.trim()) e.logradouro = 'Informe o logradouro.';
    if (!a.numero.trim()) e.numero = 'Use "s/n" se não houver.';
  }
  if (etapa === 4 && fotosFaltando > 0) e.fotos = `Faltam ${fotosFaltando} foto(s).`;
  if (etapa === 5 && a.descricao.trim().length < DESCRICAO_MINIMA) {
    e.descricao = `Descreva o imóvel com pelo menos ${DESCRICAO_MINIMA} caracteres.`;
  }
  if (etapa === ULTIMA && !(numero(a.aluguel) > 0)) e.aluguel = 'Informe o valor do aluguel.';
  return e;
}

/** O anúncio salvo, de volta para os campos do formulário (usado na edição). */
export function doListing(l: Listing): Anuncio {
  const p = l.property_address;
  const tipo: Tipo = l.property_features?.condominio && p.tipo === 'CASA' ? 'condominio' : TIPOS.find((t) => t.api === p.tipo)?.id ?? 'outro';
  return {
    tipo,
    cep: maskCep(p.cep ?? ''), estado: p.estado ?? '', cidade: p.cidade ?? '', bairro: p.bairro ?? '', logradouro: p.logradouro ?? '',
    numero: p.numero ?? '', complemento: p.complemento ?? '', referencia: p.referencia ?? '',
    area: toNumber(p.area_m2) > 0 ? decimalToInput(p.area_m2) : '',
    comodos: comodosDe((t) => l.property_rooms.find((r) => r.tipo === t.value)?.quantidade ?? 0),
    comodidades: Object.fromEntries(FEATURES.map((f) => [f.value, !!l.property_features?.[f.value]])),
    extraInfo: l.extra_info ?? '',
    titulo: l.titulo ?? '',
    descricao: l.descricao ?? '',
    aluguel: toNumber(l.aluguel) > 0 ? decimalToInput(l.aluguel) : '',
    negociavel: l.negociavel,
    condominio: decimalToInput(l.condominio_valor), condominioIncluso: l.condominio_incluido,
    iptu: decimalToInput(l.iptu_valor), iptuIncluso: l.iptu_incluido,
    outrasTaxas: l.outras_taxas ?? '', garantia: l.garantia,
  };
}

/** "Duplicar dados de imóvel já cadastrado": tudo menos complemento e mídias, que mudam por unidade. */
export function duplicar(base: Anuncio, l: Listing): Anuncio {
  const copia = doListing(l);
  return { ...copia, complemento: '', titulo: `${(copia.titulo.trim() || sugerirTitulo(base)).slice(0, 285)} (Unidade 02)` };
}
