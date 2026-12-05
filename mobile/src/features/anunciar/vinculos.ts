/**
 * Vínculo anúncio → imóvel guardado no aparelho: a API não devolve o id do imóvel dentro do
 * anúncio. Guarda só ids e é apagado ao sair da conta.
 */
const KEY = 'a360.propertyLinks';

function ler(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, string>; } catch { return {}; }
}

export const vinculos = {
  imovelDe: (anuncioId: string): string | null => ler()[anuncioId] ?? null,
  guardar: (anuncioId: string, imovelId: string) =>
    localStorage.setItem(KEY, JSON.stringify({ ...ler(), [anuncioId]: imovelId })),
  limpar: () => localStorage.removeItem(KEY),
};
