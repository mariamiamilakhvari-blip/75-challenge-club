import { z } from 'zod';

import { JOURNEY_KINDS, JOURNEY_PHOTO_MAX_BYTES, JOURNEY_VISIBILITIES } from '@/shared/const/journey.const';

// base64 is 4/3 of the byte size; the exact byte limit is checked after decoding
const MAX_DATA_URL_LENGTH = Math.ceil((JOURNEY_PHOTO_MAX_BYTES * 4) / 3) + 64;

export const JourneyUploadSchema = z.object({
  kind: z.enum(JOURNEY_KINDS),
  visibility: z.enum(JOURNEY_VISIBILITIES).default('private'),
  photo: z
    .string()
    .max(MAX_DATA_URL_LENGTH, 'PHOTO_TOO_LARGE')
    .regex(/^data:image\/(jpeg|png|webp);base64,/, 'INVALID_IMAGE'),
});
export type JourneyUploadType = z.infer<typeof JourneyUploadSchema>;

export const JourneyVisibilitySchema = z.object({
  visibility: z.enum(JOURNEY_VISIBILITIES),
});
export type JourneyVisibilityType = z.infer<typeof JourneyVisibilitySchema>;

// Day 75 share sheet: photos and journal stay out unless ticked
export const ShareOptionsSchema = z.object({
  photos: z.boolean(),
  journal: z.boolean(),
});

export type ShareOptionsType = z.infer<typeof ShareOptionsSchema>;
