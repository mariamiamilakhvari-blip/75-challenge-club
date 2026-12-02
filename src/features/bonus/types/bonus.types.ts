import type { BonusIconId } from '@/shared/const/bonus-icons.const';
import type { BonusJournalField, BonusKind } from '@/shared/const/bonus.const';
import type { BonusState } from '@/shared/utils/bonus';

// Only ever built for bonuses the user has unlocked in their current attempt.
export type UnlockedBonus = {
  key: string;
  icon: BonusIconId;
  title: string;
  description: string;
  // shown behind "More": tip, grow, question
  tip: string;
  grow: string;
  // reflection question, answered privately after completion
  question: string;
  // always visible: a short note (5 AM bonus) and a safety note (neuro board)
  note: string | null;
  safety: string | null;
  kind: BonusKind;
  state: BonusState;
  unlockDay: number;
  unlockDate: string;
  lastOpenDate: string;
  requiredCount: number;
  // streak bonuses: one entry per window day, true when checked off
  tracker: boolean[];
  checkedToday: boolean;
  comment: string;
  photoUrl: string | null;
  // private answers (owner only)
  journal: { reflection: string; letter: string; goal: string };
  journalFields: BonusJournalField[];
  // nature day: the letter saved on the Day 15 bonus of this attempt
  savedLetter: string | null;
  logsMinutes: boolean;
  minutes: BonusMinutesEntry[];
  minutesToday: number;
  minutesTotal: number;
  teamPlan: boolean;
};

export type BonusMinutesEntry = { date: string; minutes: number };

export type BonusReflection = { key: string; icon: BonusIconId; title: string; question: string; answer: string };

// Day 75 summary: private by default
export type BonusJournal = {
  letter: string;
  reflections: BonusReflection[];
  goal: string;
};

export type BonusBadge = { key: string; icon: BonusIconId; title: string };

export type TodayBonus = {
  // identifies the current attempt so the client can show the reveal once per attempt
  attemptId: string;
  // open bonuses (active, or completed but still inside their window)
  open: UnlockedBonus[];
  // days until the next surprise; never says which one
  nextInDays: number | null;
  badges: BonusBadge[];
  // only once the challenge is complete (Day 75)
  journal: BonusJournal | null;
};

// TeamBonusMember.status: locked = this member hasn't reached it (no details shown)
export type TeamBonusMember = {
  userId: string;
  status: 'locked' | 'active' | 'completed' | 'missed';
  progress: number;
  comment: string;
  photoUrl: string | null;
};

export type TeamBonus = {
  key: string;
  icon: BonusIconId;
  title: string;
  kind: BonusKind;
  requiredCount: number;
  // plan key for a "team session" on the board; null when the bonus has none
  planKey: string | null;
  members: TeamBonusMember[];
};

export type TeamBonusData = {
  bonuses: TeamBonus[];
  // bonuses every current member has completed
  teamBadges: BonusBadge[];
};
