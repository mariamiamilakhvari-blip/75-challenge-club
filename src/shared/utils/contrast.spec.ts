import { describe, expect, it } from 'vitest';

import { PALETTE } from '@/shared/const/theme.const';
import { contrastRatio } from '@/shared/utils/contrast';

// mirrors the tokens in src/app/globals.css
const BUTTON_ORANGE = '#B85000';
const ERROR_RED = '#C0392B';

const AA_TEXT = 4.5;
const AA_LARGE_OR_UI = 3;

describe('contrast', () => {
  it('computes WCAG ratios', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 0);
    expect(contrastRatio('#FFFFFF', '#FFFFFF')).toBe(1);
  });

  it('keeps the palette readable (WCAG AA)', () => {
    // body and muted text on page, cards and Wing Light highlight cards
    for (const bg of [PALETTE.page, PALETTE.white, PALETTE.wingLight]) {
      expect(contrastRatio(PALETTE.text, bg)).toBeGreaterThanOrEqual(AA_TEXT);
      expect(contrastRatio(PALETTE.mutedText, bg)).toBeGreaterThanOrEqual(AA_TEXT);
      expect(contrastRatio(PALETTE.orangeText, bg)).toBeGreaterThanOrEqual(AA_TEXT);
      // Monarch Orange as icon / ring / large Day number
      expect(contrastRatio(PALETTE.monarchOrange, bg)).toBeGreaterThanOrEqual(AA_LARGE_OR_UI);
    }
    // white button text
    expect(contrastRatio(PALETTE.white, BUTTON_ORANGE)).toBeGreaterThanOrEqual(AA_TEXT);
    expect(contrastRatio(PALETTE.white, PALETTE.monarchDark)).toBeGreaterThanOrEqual(AA_TEXT);
    // errors
    expect(contrastRatio(ERROR_RED, PALETTE.white)).toBeGreaterThanOrEqual(AA_TEXT);
    // Monarch Orange alone is below AA for small white text, which is why buttons use the darker shade
    expect(contrastRatio(PALETTE.white, PALETTE.monarchOrange)).toBeLessThan(AA_TEXT);
  });
});
