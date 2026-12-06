import { z } from 'zod';

import {
  MAX_BONUS_COMMENT_LENGTH,
  MAX_BONUS_GOAL_LENGTH,
  MAX_BONUS_LETTER_LENGTH,
  MAX_BONUS_REFLECTION_LENGTH,
} from '@/shared/const/bonus-limits.const';

export const BonusCheckInSchema = z.object({
  comment: z.string().trim().max(MAX_BONUS_COMMENT_LENGTH, `Max ${MAX_BONUS_COMMENT_LENGTH} characters`).optional(),
});

export type BonusCheckInType = z.infer<typeof BonusCheckInSchema>;

// private answers; omitted fields stay as they are, an empty string clears one
export const BonusJournalSchema = z.object({
  reflection: z.string().trim().max(MAX_BONUS_REFLECTION_LENGTH).optional(),
  letter: z.string().trim().max(MAX_BONUS_LETTER_LENGTH).optional(),
  goal: z.string().trim().max(MAX_BONUS_GOAL_LENGTH).optional(),
});

export type BonusJournalType = z.infer<typeof BonusJournalSchema>;
