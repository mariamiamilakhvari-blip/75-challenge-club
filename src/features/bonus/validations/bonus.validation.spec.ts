import { describe, expect, it } from 'vitest';

import { BonusJournalSchema } from '@/features/bonus/validations/bonus.validation';
import { MAX_BONUS_LETTER_LENGTH, MAX_BONUS_REFLECTION_LENGTH } from '@/shared/const/bonus-limits.const';

describe('BonusJournalSchema', () => {
  it('keeps the Day 15 letter to 500 characters', () => {
    expect(MAX_BONUS_LETTER_LENGTH).toBe(500);
    expect(BonusJournalSchema.safeParse({ letter: 'a'.repeat(500) }).success).toBe(true);
    expect(BonusJournalSchema.safeParse({ letter: 'a'.repeat(501) }).success).toBe(false);
  });

  it('keeps a reflection answer short', () => {
    expect(BonusJournalSchema.safeParse({ reflection: 'a'.repeat(MAX_BONUS_REFLECTION_LENGTH + 1) }).success).toBe(false);
  });

  it('accepts an empty body (every answer is optional)', () => {
    expect(BonusJournalSchema.safeParse({}).success).toBe(true);
  });
});
