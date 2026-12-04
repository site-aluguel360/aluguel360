const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 0, maximumFractionDigits: 2 });

export function toNumber(v: string | number | null | undefined): number {
  if (v === null || v === undefined || v === '') return 0;
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

/** "1500.00" → "R$ 1.500" */
export function formatBRL(v: string | number | null | undefined): string {
  return brl.format(toNumber(v)).replace(/\u00a0/g, ' ');
}

/** Entrada do usuário em BRL ("1.234,56", "1500") → "1234.56"; vazio → null. Nunca envia texto formatado. */
export function parseBRL(input: string): string | null {
  const s = input.replace(/[^\d,.-]/g, '').trim();
  if (!s) return null;
  const normalized = s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/\.(?=\d{3}(\D|$))/g, '');
  const n = Number(normalized);
  return Number.isFinite(n) ? n.toFixed(2) : null;
}

/** "1234.56" → "1.234,56" para preencher campo de edição. */
export function decimalToInput(v: string | number | null | undefined): string {
  if (v === null || v === undefined || v === '') return '';
  const n = toNumber(v);
  return n.toLocaleString('pt-BR', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
}

export const onlyDigits = (s: string) => s.replace(/\D/g, '');

export function maskCep(s: string): string {
  const d = onlyDigits(s).slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
}

export function maskPhone(s: string): string {
  const d = onlyDigits(s).slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
}

export function todayLong(now = new Date()): string {
  const s = now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function relativeTime(iso: string, now = new Date()): string {
  const diff = (now.getTime() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return 'agora';
  if (diff < 3600) return `há ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `há ${Math.floor(diff / 3600)} h`;
  if (diff < 7 * 86400) { const d = Math.floor(diff / 86400); return `há ${d} dia${d > 1 ? 's' : ''}`; }
  return formatDate(iso);
}

export const firstName = (nome: string | null | undefined) => (nome ?? '').trim().split(/\s+/)[0] || '';

export function initials(nome: string | null | undefined): string {
  const parts = (nome ?? '').trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase() || '?';
}

/** "Bairro, Cidade – UF" com o que houver. */
export function shortAddress(a: { bairro?: string; cidade?: string; estado?: string }): string {
  const city = [a.cidade, a.estado].filter(Boolean).join(' – ');
  return [a.bairro, city].filter(Boolean).join(', ') || 'Endereço não informado';
}
