import { CHALLENGE_LENGTH_DAYS } from '@/shared/const/challenge.const';

export const JOURNEY_KINDS = ['start', 'finish'] as const;
export type JourneyKind = (typeof JOURNEY_KINDS)[number];

export const JOURNEY_VISIBILITIES = ['private', 'public'] as const;
export type JourneyVisibility = (typeof JOURNEY_VISIBILITIES)[number];

// Cloudinary folder: <root>/<userId>
export const JOURNEY_FOLDER_ROOT = '75-challenge-club/journey';

// the starting photo can be added until this day of the attempt
export const JOURNEY_START_LAST_DAY = 3;
// the finish photo opens on the last day
export const JOURNEY_FINISH_DAY = CHALLENGE_LENGTH_DAYS;

export const JOURNEY_PHOTO_MAX_DIMENSION = 1280;
// after resizing; kept well under Vercel's 4.5 MB request body limit (base64 adds a third)
export const JOURNEY_PHOTO_MAX_BYTES = 3 * 1024 * 1024;
export const JOURNEY_ACCEPTED_TYPES = 'image/jpeg,image/png,image/webp';
