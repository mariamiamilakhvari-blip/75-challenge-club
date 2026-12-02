import { describe, expect, it } from 'vitest';

import { PALETTE } from '@/shared/const/theme.const';
import { contrastRatio } from '@/shared/utils/contrast';

const AA_TEXT = 4.5;
const AA_LARGE_OR_UI = 3;

describe('contrast', () => {
  it('computes WCAG ratios', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 0);
    expect(contrastRatio('#FFFFFF', '#FFFFFF')).toBe(1);
  });

  it('keeps text readable on every surface (WCAG AA)', () => {
    for (const bg of [PALETTE.white, PALETTE.orangeTint, PALETTE.veilTint]) {
      expect(contrastRatio(PALETTE.text, bg)).toBeGreaterThanOrEqual(AA_TEXT);
      expect(contrastRatio(PALETTE.mutedText, bg)).toBeGreaterThanOrEqual(AA_TEXT);
      // small orange text, links and error messages
      expect(contrastRatio(PALETTE.monarchDark, bg)).toBeGreaterThanOrEqual(AA_TEXT);
      // Monarch Orange as icon / ring / large Day number
      expect(contrastRatio(PALETTE.monarchOrange, bg)).toBeGreaterThanOrEqual(AA_LARGE_OR_UI);
    }
  });

  it('keeps buttons and completion states readable', () => {
    expect(contrastRatio(PALETTE.white, PALETTE.buttonOrange)).toBeGreaterThanOrEqual(AA_TEXT);
    expect(contrastRatio(PALETTE.white, PALETTE.monarchDark)).toBeGreaterThanOrEqual(AA_TEXT);
    // Monarch Orange alone is below AA for small white text, which is why buttons use the darker shade
    expect(contrastRatio(PALETTE.white, PALETTE.monarchOrange)).toBeLessThan(AA_TEXT);
    // green: white check on the done fill (graphic), green text uses the dark shade
    expect(contrastRatio(PALETTE.white, PALETTE.green)).toBeGreaterThanOrEqual(AA_LARGE_OR_UI);
    expect(contrastRatio(PALETTE.greenText, PALETTE.greenSoft)).toBeGreaterThanOrEqual(AA_TEXT);
    expect(contrastRatio(PALETTE.greenText, PALETTE.white)).toBeGreaterThanOrEqual(AA_TEXT);
    // input borders
    expect(contrastRatio(PALETTE.veilStrong, PALETTE.white)).toBeGreaterThanOrEqual(AA_LARGE_OR_UI);
    // Veil Blue is decoration only, never text on white
    expect(contrastRatio(PALETTE.veilBlue, PALETTE.white)).toBeLessThan(AA_LARGE_OR_UI);
  });
});
