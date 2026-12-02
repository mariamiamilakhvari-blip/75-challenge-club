import { z } from 'zod';

import {
  BONUS_PHOTO_MAX_BYTES,
  MAX_BONUS_COMMENT_LENGTH,
  MAX_BONUS_GOAL_LENGTH,
  MAX_BONUS_LETTER_LENGTH,
  MAX_BONUS_MINUTES_PER_DAY,
  MAX_BONUS_REFLECTION_LENGTH,
} from '@/shared/const/bonus-limits.const';

// base64 is ~4/3 of the byte size
const MAX_DATA_URL_LENGTH = Math.ceil((BONUS_PHOTO_MAX_BYTES * 4) / 3) + 64;

export const BonusCheckInSchema = z.object({
  comment: z.string().trim().max(MAX_BONUS_COMMENT_LENGTH, `Max ${MAX_BONUS_COMMENT_LENGTH} characters`).optional(),
  photo: z
    .string()
    .max(MAX_DATA_URL_LENGTH)
    .regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/)
    .optional(),
});

export type BonusCheckInType = z.infer<typeof BonusCheckInSchema>;

// private answers; omitted fields stay as they are, an empty string clears one
export const BonusJournalSchema = z.object({
  reflection: z.string().trim().max(MAX_BONUS_REFLECTION_LENGTH).optional(),
  letter: z.string().trim().max(MAX_BONUS_LETTER_LENGTH).optional(),
  goal: z.string().trim().max(MAX_BONUS_GOAL_LENGTH).optional(),
});

export type BonusJournalType = z.infer<typeof BonusJournalSchema>;

export const BonusMinutesSchema = z.object({
  minutes: z.number().int().min(1).max(MAX_BONUS_MINUTES_PER_DAY),
});

export type BonusMinutesType = z.infer<typeof BonusMinutesSchema>;
