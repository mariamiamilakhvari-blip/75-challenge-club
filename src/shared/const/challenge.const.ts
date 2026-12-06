// Challenge definitions are language-neutral: texts live in messages/*.json under `challenges.<key>`.
export type ChallengeKind = 'daily' | 'scheduled' | 'monthly';

// id of the monthly allowance; worded per language under `allowance.*`
export type ExceptionNoun = 'cheat' | 'drink';

export type PresetChallenge = {
  key: string;
  kind: ChallengeKind;
  // scheduled only: exact number of weekdays the user must pick
  requiredDays?: number;
  // scheduled only: days preselected when the card is selected
  defaultDays?: number[];
  // monthly only: which allowance this challenge has
  exceptionNoun?: ExceptionNoun;
};

export const CHALLENGE_LENGTH_DAYS = 75;

export const MAX_TEAM_SIZE = 6;

export const MAX_COMMENT_LENGTH = 140;

export const MONTHLY_EXCEPTIONS_ALLOWED = 1;

// the only challenges with an optional note / team plan (teammates can join, or it says which book);
// every other challenge is checked off with one tap. Old notes on other challenges stay stored but hidden.
export const NOTE_CHALLENGE_KEYS = ['workout', 'social', 'read'];

export const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

export const CHALLENGES: PresetChallenge[] = [
  { key: 'water', kind: 'daily' },
  { key: 'read', kind: 'daily' },
  { key: 'doomscroll', kind: 'daily' },
  { key: 'meditate', kind: 'daily' },
  { key: 'workout', kind: 'scheduled', requiredDays: 4, defaultDays: [0, 2, 4, 5] },
  { key: 'sleep', kind: 'scheduled', requiredDays: 5, defaultDays: [0, 1, 2, 3, 6] },
  { key: 'skill', kind: 'scheduled', requiredDays: 4, defaultDays: [0, 1, 3, 4] },
  { key: 'social', kind: 'scheduled', requiredDays: 1, defaultDays: [5] },
  { key: 'no-junk', kind: 'monthly', exceptionNoun: 'cheat' },
  { key: 'no-alcohol', kind: 'monthly', exceptionNoun: 'drink' },
];

// every user must have these (cannot be unselected); order = "Required" section order
export const REQUIRED_CHALLENGE_KEYS = ['water', 'workout', 'no-junk', 'read', 'social'];

// icon ids per preset (mapped to Lucide icons in ChallengeIcon)
export type ChallengeIconId =
  | 'droplet'
  | 'book-open'
  | 'smartphone'
  | 'wind'
  | 'dumbbell'
  | 'moon'
  | 'graduation-cap'
  | 'users'
  | 'salad'
  | 'wine-off';

export const CHALLENGE_ICON: Record<string, ChallengeIconId> = {
  water: 'droplet',
  read: 'book-open',
  doomscroll: 'smartphone',
  meditate: 'wind',
  workout: 'dumbbell',
  sleep: 'moon',
  skill: 'graduation-cap',
  social: 'users',
  'no-junk': 'salad',
  'no-alcohol': 'wine-off',
};
