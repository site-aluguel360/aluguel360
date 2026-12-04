import { parseBRL } from './formatters';
import { isCep, isUF } from './validators';
import type { WizardForm } from '../state/wizardForm';

/**
 * A API não valida completude (F-06): o app valida antes de publicar (Constituição V.6).
 * Cada pendência aponta a etapa onde é resolvida.
 */
export interface Missing { step: number; label: string }

export function missingForPublish(f: WizardForm, filledSlots: Set<string>, requiredSlots: string[]): Missing[] {
  const m: Missing[] = [];
  if (!(f.area_m2 > 0)) m.push({ step: 1, label: 'Área do imóvel' });
  if (!isCep(f.cep)) m.push({ step: 3, label: 'CEP' });
  if (!f.logradouro.trim()) m.push({ step: 3, label: 'Rua' });
  if (!f.numero.trim()) m.push({ step: 3, label: 'Número' });
  if (!f.bairro.trim()) m.push({ step: 3, label: 'Bairro' });
  if (!f.cidade.trim()) m.push({ step: 3, label: 'Cidade' });
  if (!isUF(f.estado)) m.push({ step: 3, label: 'Estado (UF)' });
  const missingPhotos = requiredSlots.filter((s) => !filledSlots.has(s));
  if (missingPhotos.length) m.push({ step: 4, label: `Fotos obrigatórias (${missingPhotos.length} faltando)` });
  if (!(Number(parseBRL(f.aluguel) ?? 0) > 0)) m.push({ step: 5, label: 'Valor do aluguel' });
  if (!f.titulo.trim()) m.push({ step: 6, label: 'Título do anúncio' });
  if (!f.descricao.trim()) m.push({ step: 6, label: 'Descrição' });
  return m;
}

/** Primeira etapa incompleta — usada para "Continuar cadastro" (a API não guarda etapa atual). */
export function firstPendingStep(missing: Missing[]): number {
  return missing.length ? Math.min(...missing.map((x) => x.step)) : 7;
}
