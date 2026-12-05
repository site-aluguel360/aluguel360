import { listingsApi } from '../api/services';
import type { Listing } from '../api/types';
import { toNumber } from './formatters';
import { statusInfo } from './listingStatus';

export function enderecoDe(l: Listing): string {
  const a = l.property_address;
  const rua = [a.logradouro, a.numero].filter(Boolean).join(', ');
  const local = [a.bairro, [a.cidade, a.estado].filter(Boolean).join('/')].filter(Boolean).join(', ');
  return [rua, a.complemento, local].filter(Boolean).join(' – ') || 'Endereço não informado';
}

/** O que falta para publicar um anúncio já salvo (a API não confere nada). */
export function pendencias(l: Listing): string[] {
  const falta: string[] = [];
  if (!l.titulo?.trim()) falta.push('título');
  if (!(toNumber(l.aluguel) > 0)) falta.push('valor do aluguel');
  if (!l.medias.some((m) => m.tipo === 'FOTO')) falta.push('pelo menos uma foto');
  if (!l.property_address.logradouro || !l.property_address.cidade) falta.push('endereço');
  return falta;
}

/** Aluguel + condomínio e IPTU que não estejam inclusos. */
export const pacoteMensal = (l: Listing) =>
  toNumber(l.aluguel) + (l.condominio_incluido ? 0 : toNumber(l.condominio_valor)) + (l.iptu_incluido ? 0 : toNumber(l.iptu_valor));

/** Pausa ou publica, conforme a situação. Devolve a frase do aviso. */
export async function alternarStatus(l: Listing): Promise<string> {
  const { acao } = statusInfo(l.status);
  if (l.status === 'ALUGADO') return 'Imóvel com contrato ativo. Encerre o contrato para pausar.';
  if (!acao) return 'Este anúncio não pode ser alterado agora.';
  if (acao === 'Pausar') {
    await listingsApi.pause(l.id);
    return `"${l.titulo}" pausado!`;
  }
  const falta = pendencias(l);
  if (falta.length) return `Para publicar, falta: ${falta.join(', ')}.`;
  await listingsApi.publish(l.id);
  return `"${l.titulo}" ativado!`;
}
