import 'server-only';

import { BonusIconId } from '@/shared/const/bonus-icons.const';

// Surprise bonus challenges. Edit freely: each unlocks on `day` of the user's
// current attempt and stays secret until then (never sent to the client early).
// Texts live in messages/*.json → bonuses.<key> (a server-only namespace):
// title, description, tip, grow, question (reflection),
// plus `note` / `safety` when the flags below say so. Icons are Lucide ids (bonus-icons.const.ts).

// single: one check-in within `windowDays` · streak: one check-in per day, `requiredCount` in a row
export type BonusKind = 'single' | 'streak';

// extra private journal fields a bonus asks for after completion (the reflection answer is always available)
export type BonusJournalField = 'letter' | 'goal';

export type BonusDefinition = {
  key: string;
  day: number;
  icon: BonusIconId;
  kind: BonusKind;
  // calendar days the bonus stays open, counting the unlock day (2 = 48 hours)
  windowDays: number;
  // streak bonuses: check-ins needed to complete
  requiredCount: number;
  // has a short `note` line in the translations (shown under the description)
  hasNote: boolean;
  // has a `safety` note in the translations, always shown on the card
  hasSafety: boolean;
  // the user logs minutes per day while the bonus is open (total shown on the card)
  logsMinutes: boolean;
  // teammates can post a "team session" plan on the team board
  teamPlan: boolean;
  journalFields: BonusJournalField[];
  // shows the user's saved letter from the `letter` bonus of the same attempt
  showsLetter: boolean;
};

export const SINGLE_BONUS_WINDOW_DAYS = 2;

const SINGLE = {
  kind: 'single' as const,
  windowDays: SINGLE_BONUS_WINDOW_DAYS,
  requiredCount: 1,
  hasNote: false,
  hasSafety: false,
  logsMinutes: false,
  teamPlan: false,
  journalFields: [] as BonusJournalField[],
  showsLetter: false,
};

export const BONUS_CHALLENGES: BonusDefinition[] = [
  { ...SINGLE, key: 'digital-detox', day: 15, icon: 'monitor-off', journalFields: ['letter'] },
  { ...SINGLE, key: 'family-dinner', day: 30, icon: 'utensils-crossed' },
  {
    ...SINGLE,
    key: 'early-riser',
    day: 45,
    icon: 'sunrise',
    kind: 'streak',
    windowDays: 7,
    requiredCount: 7,
    hasNote: true,
    logsMinutes: true,
  },
  { ...SINGLE, key: 'neuro-board', day: 60, icon: 'brain', hasSafety: true, logsMinutes: true, teamPlan: true },
  { ...SINGLE, key: 'nature-day', day: 75, icon: 'trees', journalFields: ['goal'], showsLetter: true },
];
