import 'server-only';

// Surprise bonus challenges. Edit freely: each unlocks on `day` of the user's
// current attempt and stays secret until then (never sent to the client early).
// Texts live in messages/*.json → bonuses.<key> (a server-only namespace).

// single: one check-in within `windowDays` · streak: one check-in per day, `requiredCount` in a row
export type BonusKind = 'single' | 'streak';

export type BonusDefinition = {
  key: string;
  day: number;
  emoji: string;
  kind: BonusKind;
  // calendar days the bonus stays open, counting the unlock day (2 = 48 hours)
  windowDays: number;
  // streak bonuses: check-ins needed to complete
  requiredCount: number;
  // has a `tip` line in the translations
  hasTip: boolean;
};

export const SINGLE_BONUS_WINDOW_DAYS = 2;

export const BONUS_CHALLENGES: BonusDefinition[] = [
  {
    key: 'digital-detox',
    day: 15,
    emoji: '📵',
    kind: 'single',
    windowDays: SINGLE_BONUS_WINDOW_DAYS,
    requiredCount: 1,
    hasTip: false,
  },
  {
    key: 'family-dinner',
    day: 30,
    emoji: '🍽️',
    kind: 'single',
    windowDays: SINGLE_BONUS_WINDOW_DAYS,
    requiredCount: 1,
    hasTip: false,
  },
  {
    key: 'early-riser',
    day: 45,
    emoji: '🌅',
    kind: 'streak',
    windowDays: 7,
    requiredCount: 7,
    hasTip: true,
  },
  {
    key: 'deep-work',
    day: 60,
    emoji: '🎯',
    kind: 'single',
    windowDays: SINGLE_BONUS_WINDOW_DAYS,
    requiredCount: 1,
    hasTip: false,
  },
  {
    key: 'nature-day',
    day: 75,
    emoji: '🌲',
    kind: 'single',
    windowDays: SINGLE_BONUS_WINDOW_DAYS,
    requiredCount: 1,
    hasTip: false,
  },
];
