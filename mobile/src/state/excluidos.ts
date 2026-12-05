import type { Listing } from '../api/types';

/**
 * A exclusão da API é lógica: o anúncio excluído continua em /listings/mine/ como EXPIRADO.
 * Guardamos os ids no aparelho para ele não voltar à carteira.
 */
const KEY = 'a360.excluidos';

function ler(): string[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') as string[]; } catch { return []; }
}

export const excluidos = {
  marcar: (id: string) => localStorage.setItem(KEY, JSON.stringify([...new Set([...ler(), id])])),
  filtrar: (lista: Listing[]) => {
    const fora = new Set(typeof localStorage === 'undefined' ? [] : ler());
    return lista.filter((l) => !fora.has(l.id));
  },
};
