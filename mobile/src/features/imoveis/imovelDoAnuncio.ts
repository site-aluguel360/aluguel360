import { propertiesApi } from '../../api/services';
import type { Listing, Property } from '../../api/types';
import { onlyDigits, toNumber } from '../../domain/formatters';
import { vinculos } from '../anunciar/vinculos';

/** Tudo o que o anúncio informa sobre o imóvel, em forma comparável. */
function assinatura(
  e: { tipo?: string; area_m2?: number; cep?: string; logradouro?: string; numero?: string; bairro?: string; cidade?: string; estado?: string; complemento?: string; referencia?: string },
  comodos: { tipo: string; quantidade: number }[], features: object,
): string {
  return JSON.stringify([
    e.tipo, toNumber(e.area_m2), onlyDigits(e.cep ?? ''), e.logradouro, e.numero, e.bairro, e.cidade, e.estado, e.complemento, e.referencia,
    comodos.map((c) => `${c.tipo}:${c.quantidade}`).sort(),
    Object.entries(features ?? {}).map(([k, v]) => `${k}:${String(v)}`).sort(),
  ]);
}

export const assinaturaDoAnuncio = (l: Listing) => assinatura(l.property_address, l.property_rooms, l.property_features);
const assinaturaDoImovel = (p: Property) => assinatura(p, p.rooms, p.features);

/** O único imóvel idêntico ao do anúncio; null se não houver ou se houver mais de um. */
export function correspondente(l: Listing, imoveis: Property[]): string | null {
  const alvo = assinaturaDoAnuncio(l);
  const iguais = imoveis.filter((p) => assinaturaDoImovel(p) === alvo);
  return iguais.length === 1 ? iguais[0].id : null;
}

/**
 * A API não devolve o id do imóvel dentro do anúncio. Usa o vínculo salvo no aparelho; sem ele,
 * procura em /properties/ e só aceita uma correspondência exata e única, para nunca editar o
 * imóvel errado.
 */
export async function imovelDoAnuncio(l: Listing): Promise<string | null> {
  const salvo = vinculos.imovelDe(l.id);
  if (salvo) return salvo;
  const todos: Property[] = [];
  let next: string | null = null;
  do {
    const pagina: Awaited<ReturnType<typeof propertiesApi.list>> = await propertiesApi.list(next);
    todos.push(...pagina.results);
    next = pagina.next;
  } while (next && todos.length < 500);
  const id = correspondente(l, todos);
  if (id) vinculos.guardar(l.id, id);
  return id;
}
