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
    for (const bg of [PALETTE.white, PALETTE.blueTint, PALETTE.orangeTint, PALETTE.calm]) {
      expect(contrastRatio(PALETTE.text, bg)).toBeGreaterThanOrEqual(AA_TEXT);
      expect(contrastRatio(PALETTE.mutedText, bg)).toBeGreaterThanOrEqual(AA_TEXT);
      // orange text: "See plans", bonus labels, errors
      expect(contrastRatio(PALETTE.orangeText, bg)).toBeGreaterThanOrEqual(AA_TEXT);
      // orange Day number and icons, "not yet" outlines
      expect(contrastRatio(PALETTE.orangeStrong, bg)).toBeGreaterThanOrEqual(AA_LARGE_OR_UI);
    }
    expect(contrastRatio(PALETTE.outline, PALETTE.white)).toBeGreaterThanOrEqual(AA_LARGE_OR_UI);
    // blue links on white and on the blue tint
    expect(contrastRatio(PALETTE.blue, PALETTE.white)).toBeGreaterThanOrEqual(AA_TEXT);
    expect(contrastRatio(PALETTE.blue, PALETTE.blueTint)).toBeGreaterThanOrEqual(AA_TEXT);
  });

  it('keeps buttons and completion states readable', () => {
    expect(contrastRatio(PALETTE.white, PALETTE.blue)).toBeGreaterThanOrEqual(AA_TEXT);
    expect(contrastRatio(PALETTE.white, PALETTE.blueHover)).toBeGreaterThanOrEqual(AA_TEXT);
    // the bright orange is decoration only: below 3:1 on white
    expect(contrastRatio(PALETTE.orange, PALETTE.white)).toBeLessThan(AA_LARGE_OR_UI);
    expect(contrastRatio(PALETTE.white, PALETTE.green)).toBeGreaterThanOrEqual(AA_LARGE_OR_UI);
    expect(contrastRatio(PALETTE.greenText, PALETTE.greenSoft)).toBeGreaterThanOrEqual(AA_TEXT);
    expect(contrastRatio(PALETTE.greenText, PALETTE.white)).toBeGreaterThanOrEqual(AA_TEXT);
  });
});
