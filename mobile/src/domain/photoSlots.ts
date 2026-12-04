import type { PropertyType, Room } from '../api/types';
import { ROOM_TYPES } from './labels';

/**
 * Slots de foto obrigatórios (D-05, regra do web em src/pages/CadastroImovel.jsx):
 * Capa; Casa/Kitnet → Fachada; Apartamento → Fachada do Prédio + Entrada / Portaria;
 * + 1 foto por unidade de cada cômodo declarado ("Quarto 1", "Quarto 2"...).
 * O rótulo do slot vai no campo `nome` da mídia (a API não tem campo de cômodo — F-13).
 */
export function requiredPhotoSlots(tipo: PropertyType | undefined, rooms: Room[]): string[] {
  const slots = ['Capa'];
  if (tipo === 'APARTAMENTO') slots.push('Fachada do Prédio', 'Entrada / Portaria');
  else if (tipo === 'CASA' || tipo === 'KITNET') slots.push('Fachada');
  for (const rt of ROOM_TYPES) {
    const q = rooms.find((r) => r.tipo === rt.value)?.quantidade ?? 0;
    for (let i = 1; i <= q; i++) slots.push(`${rt.singular} ${i}`);
  }
  return slots;
}

export const COVER_SLOT = 'Capa';
export const VIDEO_SLOT = 'Vídeo do imóvel';
