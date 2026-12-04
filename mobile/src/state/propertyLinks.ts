/**
 * Vínculo anúncio → imóvel guardado no aparelho.
 * Motivo: a API não devolve o id do imóvel dentro do anúncio (F-02 / BR-01). O app só conhece
 * o vínculo dos imóveis que ele mesmo cadastrou. Guarda apenas ids (nenhum dado pessoal) e é
 * apagado ao sair da conta.
 */
const KEY = 'a360.propertyLinks';

function read(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, string>; } catch { return {}; }
}

export const propertyLinks = {
  get: (listingId: string): string | null => read()[listingId] ?? null,
  set: (listingId: string, propertyId: string) => localStorage.setItem(KEY, JSON.stringify({ ...read(), [listingId]: propertyId })),
  clear: () => localStorage.removeItem(KEY),
};
