import { z } from 'zod';

import { BONUS_PHOTO_MAX_BYTES, MAX_BONUS_COMMENT_LENGTH } from '@/shared/const/bonus-limits.const';

// base64 is ~4/3 of the byte size
const MAX_DATA_URL_LENGTH = Math.ceil((BONUS_PHOTO_MAX_BYTES * 4) / 3) + 64;

export const BonusCheckInSchema = z.object({
  comment: z.string().trim().max(MAX_BONUS_COMMENT_LENGTH, `Max ${MAX_BONUS_COMMENT_LENGTH} characters`).optional(),
  photo: z
    .string()
    .max(MAX_DATA_URL_LENGTH, 'Photo is too large')
    .regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/, 'Unsupported photo')
    .optional(),
});

export type BonusCheckInType = z.infer<typeof BonusCheckInSchema>;
