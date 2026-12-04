import { statusInfo } from '../domain/listingStatus';

/** Situação sempre com TEXTO + cor (nunca só cor). */
export function StatusChip({ status }: { status: string }) {
  const s = statusInfo(status);
  return <span className={`chip chip-${s.chip}`}>{s.label}</span>;
}
