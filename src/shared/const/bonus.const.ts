import 'server-only';

// Surprise bonus challenges. Edit freely: each unlocks on `day` of the user's
// current attempt and stays secret until then (never sent to the client early).

// single: one check-in within `windowDays` · streak: one check-in per day, `requiredCount` in a row
export type BonusKind = 'single' | 'streak';

export type BonusDefinition = {
  key: string;
  day: number;
  emoji: string;
  title: string;
  description: string;
  kind: BonusKind;
  // calendar days the bonus stays open, counting the unlock day (2 = 48 hours)
  windowDays: number;
  // streak bonuses: check-ins needed to complete
  requiredCount: number;
  tip?: string;
};

export const SINGLE_BONUS_WINDOW_DAYS = 2;

export const BONUS_CHALLENGES: BonusDefinition[] = [
  {
    key: 'digital-detox',
    day: 15,
    emoji: '📵',
    title: '24-hour digital detox',
    description: 'No phone, TV or laptop for 24 hours. Essential calls are allowed.',
    kind: 'single',
    windowDays: SINGLE_BONUS_WINDOW_DAYS,
    requiredCount: 1,
  },
  {
    key: 'family-dinner',
    day: 30,
    emoji: '🍽️',
    title: 'Dinner with family or relatives',
    description: 'Plan a dinner and have it together.',
    kind: 'single',
    windowDays: SINGLE_BONUS_WINDOW_DAYS,
    requiredCount: 1,
  },
  {
    key: 'early-riser',
    day: 45,
    emoji: '🌅',
    title: 'Wake up at 5:00 AM for 7 days in a row',
    description: 'Check off each morning you were up by 5:00 AM.',
    kind: 'streak',
    windowDays: 7,
    requiredCount: 7,
    tip: 'Go to bed by 22:00 so you still get 7 hours of sleep.',
  },
  {
    key: 'deep-work',
    day: 60,
    emoji: '🎯',
    title: '3 hours of deep work',
    description: 'Work with full focus (no phone, no social media) on a task you need to get done.',
    kind: 'single',
    windowDays: SINGLE_BONUS_WINDOW_DAYS,
    requiredCount: 1,
  },
  {
    key: 'nature-day',
    day: 75,
    emoji: '🌲',
    title: 'Spend one full day in nature',
    description: 'A whole day outdoors: a hike, the mountains, the sea, a forest or a big park.',
    kind: 'single',
    windowDays: SINGLE_BONUS_WINDOW_DAYS,
    requiredCount: 1,
  },
];
