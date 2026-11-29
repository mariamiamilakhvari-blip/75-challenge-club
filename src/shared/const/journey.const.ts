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
export const JOURNEY_PHOTO_MAX_BYTES = 5 * 1024 * 1024;
export const JOURNEY_ACCEPTED_TYPES = 'image/jpeg,image/png,image/webp';

export const JOURNEY_PROMPTS: Record<JourneyKind, { title: string; label: string; day: number }> = {
  start: { title: 'Take a starting photo?', label: 'Day 1', day: 1 },
  finish: { title: 'Take your finish photo?', label: `Day ${CHALLENGE_LENGTH_DAYS}`, day: CHALLENGE_LENGTH_DAYS },
};

export const JOURNEY_VISIBILITY_OPTIONS: Record<JourneyVisibility, { label: string; badge: string; explanation: string }> = {
  private: {
    label: '🔒 Private – only me',
    badge: '🔒 Private',
    explanation: 'Only you can see this photo. You can make it public later.',
  },
  public: {
    label: '🌍 Public – visible on my profile',
    badge: '🌍 Public',
    explanation: 'Visible on your profile to other users (teammates and people who see your profile in Discover).',
  },
};

export const JOURNEY_PUBLIC_CONFIRM = 'Everyone who views your profile will see this photo. Continue?';
