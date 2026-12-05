import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { colors, contrast } from './tokens';

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

describe('tokens', () => {
  it('nenhuma cor hexadecimal fora de tokens.ts', () => {
    const offenders = files('src')
      .filter((f) => /\.(tsx?|css)$/.test(f) && !/tokens(\.test)?\.ts$/.test(f))
      .filter((f) => /#[0-9a-fA-F]{3,8}\b/.test(readFileSync(f, 'utf8')));
    expect(offenders).toEqual([]);
  });

  it('pares de texto/fundo atingem contraste AA (4,5:1)', () => {
    const pairs: [string, string][] = [
      [colors.textPrimary, colors.background], [colors.textPrimary, colors.surface],
      [colors.textSecondary, colors.surface], [colors.textSecondary, colors.background],
      [colors.onDark, colors.primary], [colors.warning, colors.warningBg], [colors.danger, colors.dangerBg],
      [colors.textPrimary, colors.successBg], [colors.textPrimary, colors.neutralBg], [colors.primary, colors.surface],
      [colors.textPrimary, colors.actionSoft], [colors.textSecondary, colors.actionSoft], [colors.actionDark, colors.actionSoft], [colors.actionDark, colors.surface], [colors.textPrimary, colors.highlight], [colors.textPrimary, colors.muted], [colors.danger, colors.surface], [colors.primary, colors.successBg],
      [colors.onDark, colors.dangerSolid], [colors.onDark, colors.whatsapp], [colors.textPrimary, colors.iceCyan], [colors.primary, colors.iceCyan], [colors.onDark, colors.actionDark],
    ];
    for (const [fg, bg] of pairs) expect(contrast(fg, bg), `${fg} sobre ${bg}`).toBeGreaterThanOrEqual(4.5);
  });

  it('botão principal (texto grande e negrito) atinge 3:1', () => {
    expect(contrast(colors.onDark, colors.action)).toBeGreaterThanOrEqual(4.5);
  });
});
