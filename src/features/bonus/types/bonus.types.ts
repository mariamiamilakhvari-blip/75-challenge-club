import type { BonusKind } from '@/shared/const/bonus.const';
import type { BonusState } from '@/shared/utils/bonus';

// Only ever built for bonuses the user has unlocked in their current attempt.
export type UnlockedBonus = {
  key: string;
  emoji: string;
  title: string;
  description: string;
  tip: string | null;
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
};

export type BonusBadge = { key: string; emoji: string; title: string };

export type TodayBonus = {
  // identifies the current attempt so the client can show the reveal once per attempt
  attemptId: string;
  // open bonuses (active, or completed but still inside their window)
  open: UnlockedBonus[];
  // days until the next surprise; never says which one
  nextInDays: number | null;
  badges: BonusBadge[];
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
  emoji: string;
  title: string;
  kind: BonusKind;
  requiredCount: number;
  members: TeamBonusMember[];
};
