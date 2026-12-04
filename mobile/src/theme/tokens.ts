/**
 * Design tokens — ÚNICA fonte de cores e tipografia do app (Constituição, Art. VI.1/VI.2).
 * Nenhum outro arquivo pode conter cor hexadecimal (verificado em tokens.test.ts).
 */
export const colors = {
  // Paleta do site (src/index.css do web), aplicada a pedido do responsável em 04/12/2026.
  primary: '#1A535C',
  action: '#2C7E7B',
  actionDark: '#1A535C',
  highlight: '#4ECDC4',
  background: '#F9FAFB',
  surface: '#FFFFFF',
  textPrimary: '#2D2D2D',
  textSecondary: '#64748B',
  border: '#E2E8F0',
  muted: '#F0F4F8',
  warning: '#8A5A00',
  warningBg: '#FFF3D6',
  // O vermelho do site (#FF6B6B) tem 2,8:1 sobre branco; em texto usamos um tom legível (AA).
  danger: '#C53030',
  dangerBg: '#FFF5F5',
  successBg: '#CAEBEC',
  neutralBg: '#E2E8F0',
  onDark: '#FFFFFF',
  actionSoft: '#F4FBFA',
  segPaused: '#E3B566',
  segDraft: '#B7C4C2',
} as const;

export const typography = {
  family: "'Outfit', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  // Escala única (rem para respeitar o tamanho de fonte do sistema).
  size: { xs: '0.75rem', sm: '0.875rem', md: '1rem', lg: '1.125rem', xl: '1.375rem', xxl: '1.75rem' },
  weight: { regular: '400', semibold: '600', bold: '700' },
} as const;

export const spacing = { xs: '4px', sm: '8px', md: '16px', lg: '24px', xl: '32px' } as const;
export const radius = { sm: '8px', md: '12px', lg: '16px', pill: '999px' } as const;
export const touchTarget = '48px';

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function shade(hex: string, factor: number): string {
  const [r, g, b] = hexToRgb(hex).map((c) => Math.round(c * factor));
  return `rgb(${r}, ${g}, ${b})`;
}

function tint(hex: string, factor: number): string {
  const [r, g, b] = hexToRgb(hex).map((c) => Math.round(c + (255 - c) * factor));
  return `rgb(${r}, ${g}, ${b})`;
}

/** Luminância relativa (WCAG 2.x). */
export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

/** Publica os tokens como variáveis CSS (--a-*) e alimenta as cores do Ionic. */
export function applyTheme(root: HTMLElement = document.documentElement): void {
  const set = (k: string, v: string) => root.style.setProperty(k, v);
  for (const [k, v] of Object.entries(colors)) set(`--a-${k}`, v);
  for (const [k, v] of Object.entries(typography.size)) set(`--a-font-${k}`, v);
  for (const [k, v] of Object.entries(spacing)) set(`--a-space-${k}`, v);
  for (const [k, v] of Object.entries(radius)) set(`--a-radius-${k}`, v);
  set('--a-touch', touchTarget);
  set('--ion-font-family', typography.family);
  set('--ion-background-color', colors.background);
  set('--ion-text-color', colors.textPrimary);
  set('--ion-border-color', colors.border);
  set('--ion-item-background', colors.surface);
  set('--ion-toolbar-background', colors.surface);
  set('--ion-tab-bar-background', colors.surface);
  set('--ion-tab-bar-color', colors.textSecondary);
  set('--ion-tab-bar-color-selected', colors.primary);

  const ionColor = (name: string, base: string, contrastColor: string) => {
    set(`--ion-color-${name}`, base);
    set(`--ion-color-${name}-rgb`, hexToRgb(base).join(', '));
    set(`--ion-color-${name}-contrast`, contrastColor);
    set(`--ion-color-${name}-contrast-rgb`, hexToRgb(contrastColor).join(', '));
    set(`--ion-color-${name}-shade`, shade(base, 0.88));
    set(`--ion-color-${name}-tint`, tint(base, 0.1));
  };
  ionColor('primary', colors.action, colors.onDark);
  ionColor('secondary', colors.primary, colors.onDark);
  ionColor('success', colors.highlight, colors.textPrimary);
  ionColor('warning', colors.warning, colors.onDark);
  ionColor('danger', colors.danger, colors.onDark);
  ionColor('medium', colors.textSecondary, colors.onDark);
  ionColor('light', colors.background, colors.textPrimary);
  // Estado pressionado do botão principal usa actionDark (Art. VI.1).
  set('--ion-color-primary-shade', colors.actionDark);
}
