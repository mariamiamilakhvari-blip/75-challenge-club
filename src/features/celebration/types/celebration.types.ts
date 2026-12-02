import { CompleteLineKey, MilestoneDay } from '@/shared/const/celebration.const';

// part of GET /api/today
export type TodayCelebrations = {
  // Profile → Settings → Celebrations
  enabled: boolean;
  // milestone days already shown in the current attempt
  milestonesSeen: number[];
};

export type ActiveCelebration =
  | { kind: 'day'; day: number; line: CompleteLineKey }
  | { kind: 'milestone'; day: MilestoneDay };
